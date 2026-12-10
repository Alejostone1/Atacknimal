/**
 * Servidor HTTP (Fastify) + tiempo real (Socket.IO). Valida la forma de cada mensaje con
 * @atacknimal/protocol y delega las reglas en la sala, que a su vez delega en el motor.
 */
import { getBalanceSet, type BalanceSet } from '@atacknimal/content';
import {
  actSchema,
  createRoomSchema,
  joinRoomSchema,
  roomCodeSchema,
  selectTeamSchema,
  teamSignalSchema,
  type Ack,
  type ClientToServerEvents,
  type ProtocolErrorCode,
  type RoomMode,
  type ServerToClientEvents,
} from '@atacknimal/protocol';
import Fastify, { type FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { Server, type Socket } from 'socket.io';
import type { z } from 'zod';
import { generateRoomCode } from './codes.ts';
import type { ServerConfig } from './config.ts';
import type { MatchRepository } from './db/repository.ts';
import { clientIp, KeyedLimiter, TokenBucket } from './limits.ts';
import { Room, type RoomResult } from './room.ts';

interface SocketData {
  token: string;
  /** IP real del cliente, o `null` si no se puede saber (ver limits.ts). */
  ip: string | null;
}

type GameServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  SocketData
>;
type GameSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  SocketData
>;

/**
 * Sesión de invitado: un token aleatorio (122 bits) que el cliente guarda y presenta al
 * reconectar. Sin cuentas por decisión (#049). Se olvida cuando lleva el margen de reconexión
 * sin conexiones ni sala (hallazgo S2 de la Fase 13).
 */
interface Session {
  readonly token: string;
  roomCode: string | null;
  sockets: number;
  /** Desde cuándo no tiene ninguna conexión abierta (`null` si tiene alguna). */
  idleSince: number | null;
}

export interface GameServerHandle {
  readonly http: FastifyInstance;
  readonly io: GameServer;
  /** Salas activas por código (expuesto para tests). */
  readonly rooms: ReadonlyMap<string, Room>;
  /** Sesiones de invitado en memoria (expuesto para tests). */
  readonly sessions: ReadonlyMap<string, unknown>;
  close(): Promise<void>;
}

export interface BuildOptions {
  readonly config: ServerConfig;
  readonly repository: MatchRepository;
  readonly balance?: BalanceSet;
  readonly logger?: boolean;
}

const sessionChannel = (token: string): string => `session:${token}`;

export function buildServer(options: BuildOptions): GameServerHandle {
  const { config, repository } = options;
  const balance = options.balance ?? getBalanceSet();
  const http = Fastify({ logger: options.logger ?? false });
  const { limits } = config;
  const io: GameServer = new Server(http.server, {
    cors: { origin: [...config.corsOrigins] },
    maxHttpBufferSize: 16 * 1024,
    // El CORS de Socket.IO solo cubre el sondeo HTTP: el WebSocket también comprueba el origen.
    // Sin cabecera Origin (clientes que no son navegadores) se acepta, como en cualquier API.
    allowRequest: (request, callback) => {
      const origin = request.headers.origin;
      callback(null, origin === undefined || config.corsOrigins.includes(origin));
    },
  });
  const connectsByIp = new KeyedLimiter(limits.connectRate);
  const createsByIp = new KeyedLimiter(limits.createRoomRate);
  const lookupsByIp = new KeyedLimiter(limits.lookupRate);
  const openByIp = new Map<string, number>();
  const rooms = new Map<string, Room>();
  const sessions = new Map<string, Session>();
  const logError = (error: unknown): void => {
    http.log.error(error);
  };

  const createRoom = (mode: RoomMode): Room => {
    const code = generateRoomCode((candidate) => rooms.has(candidate));
    const room = new Room(code, mode, {
      balance,
      repository,
      timers: config.timers,
      onError: logError,
      onDisposed: (disposed) => {
        if (rooms.get(disposed.code) === disposed) rooms.delete(disposed.code);
        for (const session of sessions.values()) {
          if (session.roomCode === disposed.code) session.roomCode = null;
        }
      },
      transport: {
        roomState: (token, state) => io.to(sessionChannel(token)).emit('room:state', state),
        matchUpdate: (token, update) => io.to(sessionChannel(token)).emit('match:update', update),
        teamSignal: (token, notice) => io.to(sessionChannel(token)).emit('team:signal', notice),
      },
    });
    rooms.set(code, room);
    return room;
  };

  /* ---------- HTTP ---------- */

  // Qué almacenamiento usa (nunca la cadena de conexión). Con `postgres`, las migraciones ya
  // se aplicaron al arrancar: si la base de datos no respondiera, el servidor no habría arrancado.
  const storage = config.databaseUrl === undefined ? config.localDriver : 'postgres';
  // La web (Vercel) consulta salas desde otro dominio: solo los orígenes de CORS_ORIGIN.
  http.addHook('onRequest', async (request, reply) => {
    const origin = request.headers.origin;
    if (origin !== undefined && config.corsOrigins.includes(origin)) {
      void reply.header('Access-Control-Allow-Origin', origin).header('Vary', 'Origin');
    }
  });

  http.get('/health', () => ({ status: 'ok', rooms: rooms.size, storage }));

  http.get<{ Params: { code: string } }>('/api/rooms/:code', async (request, reply) => {
    const ip = clientIp(request.headers, limits.clientIpHeader);
    if (ip !== null && !lookupsByIp.take(ip, Date.now())) {
      return reply.code(429).send({ error: 'RATE_LIMITED' });
    }
    const code = roomCodeSchema.safeParse(request.params.code);
    if (!code.success) return reply.code(400).send({ error: 'INVALID_MESSAGE' });
    const room = rooms.get(code.data);
    if (room === undefined) return reply.code(404).send({ error: 'ROOM_NOT_FOUND' });
    return room.summary();
  });

  /* ---------- Tiempo real ---------- */

  // Antes de aceptar una conexión: límites por IP y tope global de sesiones.
  io.use((socket, next) => {
    const ip = clientIp(socket.handshake.headers, limits.clientIpHeader);
    socket.data.ip = ip;
    if (ip !== null) {
      if (
        (openByIp.get(ip) ?? 0) >= limits.maxConnectionsPerIp ||
        !connectsByIp.take(ip, Date.now())
      ) {
        next(new Error('RATE_LIMITED'));
        return;
      }
    }
    if (
      findSession(sessions, socket.handshake.auth) === undefined &&
      sessions.size >= limits.maxSessions
    ) {
      next(new Error('RATE_LIMITED'));
      return;
    }
    next();
  });

  io.on('connection', (socket: GameSocket) => {
    const { ip } = socket.data;
    if (ip !== null) openByIp.set(ip, (openByIp.get(ip) ?? 0) + 1);
    const session = resolveSession(sessions, socket.handshake.auth);
    session.sockets++;
    session.idleSince = null;
    socket.data.token = session.token;
    void socket.join(sessionChannel(session.token));

    const current = (): Room | undefined =>
      session.roomCode === null ? undefined : rooms.get(session.roomCode);

    // Reconexión: vuelve a la sala y recibe el estado actual completo (su vista).
    const rejoined = current();
    if (rejoined === undefined) session.roomCode = null;
    socket.emit('session', { token: session.token, roomCode: session.roomCode });
    rejoined?.reconnected(session.token);

    // Cada manejador devuelve su respuesta; `handle` la entrega y contiene cualquier fallo.
    // Mensajes por conexión: quien insiste por encima del límite queda desconectado (S3, S10).
    const messages = new TokenBucket(
      limits.messageRate.capacity,
      limits.messageRate.refillPerSecond,
      Date.now(),
    );
    let rejected = 0;
    const handle = <T>(ack: unknown, run: () => Ack<T>): void => {
      let response: Ack<T>;
      try {
        if (!messages.take(Date.now())) {
          rejected++;
          if (rejected > limits.maxRejectedMessages) socket.disconnect(true);
          response = error('RATE_LIMITED', 'Vas demasiado rápido. Espera un momento.');
        } else {
          response = run();
        }
      } catch (thrown) {
        logError(thrown);
        response = error('INTERNAL_ERROR', 'Error interno del servidor.');
      }
      if (typeof ack === 'function') (ack as (r: Ack<T>) => void)(response);
    };

    const enter = (room: Room, nickname: string): Ack<{ code: string }> => {
      if (room.hasMember(session.token)) {
        room.reconnected(session.token);
      } else {
        if (current() !== undefined) return error('ALREADY_IN_ROOM', 'Ya estás en una sala.');
        const joined = room.join(session.token, nickname);
        if (!joined.ok) return failure(joined);
      }
      session.roomCode = room.code;
      return { ok: true, code: room.code };
    };

    socket.on('room:create', (request: unknown, ack: unknown) => {
      handle(ack, () => {
        const parsed = createRoomSchema.safeParse(request);
        if (!parsed.success) return invalid(parsed.error);
        if (current() !== undefined) return error('ALREADY_IN_ROOM', 'Ya estás en una sala.');
        if (rooms.size >= limits.maxRooms) {
          return error('RATE_LIMITED', 'El servidor está lleno. Prueba dentro de un rato.');
        }
        if (ip !== null && !createsByIp.take(ip, Date.now())) {
          return error('RATE_LIMITED', 'Has creado muchas salas seguidas. Espera un poco.');
        }
        return enter(createRoom(parsed.data.mode), parsed.data.nickname);
      });
    });

    socket.on('room:join', (request: unknown, ack: unknown) => {
      handle(ack, () => {
        const parsed = joinRoomSchema.safeParse(request);
        if (!parsed.success) return invalid(parsed.error);
        if (ip !== null && !lookupsByIp.take(ip, Date.now())) {
          return error('RATE_LIMITED', 'Demasiados intentos. Espera un poco.');
        }
        const room = rooms.get(parsed.data.code);
        if (room === undefined) return error('ROOM_NOT_FOUND', 'No existe esa sala.');
        return enter(room, parsed.data.nickname);
      });
    });

    socket.on('room:leave', (ack: unknown) => {
      handle(ack, () => {
        const room = current();
        if (room === undefined) return error('NOT_IN_ROOM', 'No estás en una sala.');
        const left = room.leave(session.token);
        session.roomCode = null;
        return left.ok ? { ok: true } : failure(left);
      });
    });

    socket.on('room:switch-team', (ack: unknown) => {
      handle(ack, () => {
        const room = current();
        if (room === undefined) return error('NOT_IN_ROOM', 'No estás en una sala.');
        const result = room.switchTeam(session.token);
        return result.ok ? { ok: true } : failure(result);
      });
    });

    socket.on('team:signal', (request: unknown, ack: unknown) => {
      handle(ack, () => {
        const parsed = teamSignalSchema.safeParse(request);
        if (!parsed.success) return invalid(parsed.error);
        const room = current();
        if (room === undefined) return error('NOT_IN_ROOM', 'No estás en una sala.');
        const result = room.signal(session.token, parsed.data);
        return result.ok ? { ok: true } : failure(result);
      });
    });

    socket.on('team:select', (request: unknown, ack: unknown) => {
      handle(ack, () => {
        const parsed = selectTeamSchema.safeParse(request);
        if (!parsed.success) return invalid(parsed.error);
        const room = current();
        if (room === undefined) return error('NOT_IN_ROOM', 'No estás en una sala.');
        const result = room.selectTeam(session.token, parsed.data.animalIds);
        return result.ok ? { ok: true } : failure(result);
      });
    });

    socket.on('match:act', (request: unknown, ack: unknown) => {
      handle(ack, () => {
        const parsed = actSchema.safeParse(request);
        if (!parsed.success) return invalid(parsed.error);
        const room = current();
        if (room === undefined) return error('NOT_IN_ROOM', 'No estás en una sala.');
        const result = room.act(session.token, parsed.data.actionId, parsed.data.action);
        return result.ok ? { ok: true, duplicate: result.value.duplicate } : failure(result);
      });
    });

    socket.on('disconnect', () => {
      if (ip !== null) {
        const open = (openByIp.get(ip) ?? 1) - 1;
        if (open > 0) openByIp.set(ip, open);
        else openByIp.delete(ip);
      }
      session.sockets--;
      if (session.sockets > 0) return;
      session.idleSince = Date.now();
      current()?.disconnected(session.token);
    });
  });

  // Limpieza periódica: sesiones abandonadas y cubos de límites ya llenos (S2).
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [token, session] of sessions) {
      const inRoom = session.roomCode !== null && rooms.has(session.roomCode);
      if (
        session.sockets === 0 &&
        !inRoom &&
        session.idleSince !== null &&
        now - session.idleSince >= config.timers.reconnectGraceMs
      ) {
        sessions.delete(token);
      }
    }
    connectsByIp.sweep(now);
    createsByIp.sweep(now);
    lookupsByIp.sweep(now);
  }, limits.sweepIntervalMs);
  sweep.unref();

  return {
    http,
    io,
    rooms,
    sessions,
    async close() {
      clearInterval(sweep);
      for (const room of rooms.values()) room.dispose();
      await Promise.all([...rooms.values()].map((room) => room.flush()));
      await io.close();
      await http.close();
    },
  };
}

function findSession(sessions: Map<string, Session>, auth: unknown): Session | undefined {
  const token =
    typeof auth === 'object' && auth !== null && 'token' in auth && typeof auth.token === 'string'
      ? auth.token
      : null;
  return token === null ? undefined : sessions.get(token);
}

function resolveSession(sessions: Map<string, Session>, auth: unknown): Session {
  const existing = findSession(sessions, auth);
  if (existing !== undefined) return existing;
  const session: Session = { token: randomUUID(), roomCode: null, sockets: 0, idleSince: null };
  sessions.set(session.token, session);
  return session;
}

function error(code: ProtocolErrorCode, message: string): Ack<never> {
  return { ok: false, error: { code, message } };
}

function invalid(zodError: z.ZodError): Ack<never> {
  return error('INVALID_MESSAGE', zodError.issues[0]?.message ?? 'Mensaje inválido.');
}

function failure(result: Extract<RoomResult<unknown>, { ok: false }>): Ack<never> {
  return error(result.code, result.message);
}
