import { z } from 'zod';
import { LOCAL_DRIVERS, type LocalDriver } from './db/repository.ts';
import { DEFAULT_LIMITS, type LimitConfig } from './limits.ts';

/** Una variable definida pero vacía (habitual en paneles de despliegue) cuenta como ausente. */
const emptyAsMissing = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

/**
 * Configuración por variables de entorno, validada al arrancar (ver .env.example).
 * Los límites contra abusos están en limits.ts (Fase 13); aquí solo los que conviene ajustar.
 */
const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  HOST: z.string().default('0.0.0.0'),
  /** PostgreSQL de producción. Sin valor, se usa PGlite (PostgreSQL embebido). */
  DATABASE_URL: z.preprocess(emptyAsMissing, z.url().optional()),
  /**
   * Almacenamiento sin DATABASE_URL: `pglite` (PostgreSQL embebido, ~530 MB) o `memory`
   * (ligero, para servidores pequeños). Con DATABASE_URL se ignora.
   */
  DB_DRIVER: z.preprocess(emptyAsMissing, z.enum(LOCAL_DRIVERS).default('pglite')),
  /** Carpeta de datos de PGlite. Sin valor, PGlite trabaja en memoria. */
  PGLITE_DIR: z.preprocess(emptyAsMissing, z.string().optional()),
  /**
   * Orígenes permitidos para Socket.IO, separados por comas (por ejemplo, el dominio de Vercel).
   * En desarrollo no hace falta: el cliente pasa por el proxy de Vite.
   */
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  /** Tiempos de turno online (docs/GAME_RULES.md §16). */
  DECLARE_SECONDS: z.coerce.number().positive().default(30),
  DEFEND_SECONDS: z.coerce.number().positive().default(20),
  RECONNECT_GRACE_SECONDS: z.coerce.number().positive().default(60),
  /** Una sala que no se llena en este tiempo caduca (docs/API.md §6). */
  ROOM_WAIT_MINUTES: z.coerce.number().positive().default(30),
  /** Tiempo para que todos confirmen su equipo; si no, la sala se cierra. */
  TEAM_SELECT_SECONDS: z.coerce.number().positive().default(180),
  /**
   * Cabecera con la IP real del cliente detrás del proxy (Render pasa por Cloudflare).
   * "none" desactiva los límites por IP (quedan los globales).
   */
  CLIENT_IP_HEADER: z.preprocess(emptyAsMissing, z.string().default('cf-connecting-ip')),
  /** Sesiones de invitado y salas a la vez (protegen la memoria del servidor). */
  MAX_SESSIONS: z.coerce.number().int().positive().default(DEFAULT_LIMITS.maxSessions),
  MAX_ROOMS: z.coerce.number().int().positive().default(DEFAULT_LIMITS.maxRooms),
});

export interface ServerConfig {
  readonly port: number;
  readonly host: string;
  readonly databaseUrl: string | undefined;
  readonly pgliteDir: string | undefined;
  readonly localDriver: LocalDriver;
  readonly corsOrigins: readonly string[];
  readonly timers: TimerConfig;
  readonly limits: LimitConfig;
}

export interface TimerConfig {
  readonly declareMs: number;
  readonly defendMs: number;
  readonly reconnectGraceMs: number;
  readonly roomWaitMs: number;
  readonly teamSelectMs: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const parsed = envSchema.parse(env);
  return {
    port: parsed.PORT,
    host: parsed.HOST,
    databaseUrl: parsed.DATABASE_URL,
    pgliteDir: parsed.PGLITE_DIR,
    localDriver: parsed.DB_DRIVER,
    corsOrigins: parsed.CORS_ORIGIN.split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
    timers: {
      declareMs: parsed.DECLARE_SECONDS * 1000,
      defendMs: parsed.DEFEND_SECONDS * 1000,
      reconnectGraceMs: parsed.RECONNECT_GRACE_SECONDS * 1000,
      roomWaitMs: parsed.ROOM_WAIT_MINUTES * 60_000,
      teamSelectMs: parsed.TEAM_SELECT_SECONDS * 1000,
    },
    limits: {
      ...DEFAULT_LIMITS,
      clientIpHeader:
        parsed.CLIENT_IP_HEADER.toLowerCase() === 'none'
          ? undefined
          : parsed.CLIENT_IP_HEADER.toLowerCase(),
      maxSessions: parsed.MAX_SESSIONS,
      maxRooms: parsed.MAX_ROOMS,
    },
  };
}
