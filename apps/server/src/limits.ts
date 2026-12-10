/**
 * Límites contra abusos (Fase 13, hallazgos S2–S3 de DECISIONES). Todo en memoria: el servidor
 * es una sola instancia. Ninguno afecta a una persona que juega con normalidad.
 */

/** Cubo de fichas: `capacity` de golpe y `refillPerSecond` fichas nuevas por segundo. */
export class TokenBucket {
  private readonly capacity: number;
  private readonly refillPerSecond: number;
  private tokens: number;
  private updatedAt: number;

  constructor(capacity: number, refillPerSecond: number, now: number) {
    this.capacity = capacity;
    this.refillPerSecond = refillPerSecond;
    this.tokens = capacity;
    this.updatedAt = now;
  }

  /** Gasta una ficha si hay; `false` si el cliente va demasiado rápido. */
  take(now: number): boolean {
    this.refill(now);
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }

  /** Lleno de nuevo: se puede olvidar sin perder información. */
  isFull(now: number): boolean {
    this.refill(now);
    return this.tokens >= this.capacity;
  }

  private refill(now: number): void {
    const elapsed = Math.max(0, now - this.updatedAt) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.updatedAt = now;
  }
}

export interface BucketRule {
  readonly capacity: number;
  readonly refillPerSecond: number;
}

/** Un cubo por clave (una IP, una sesión…). Los cubos llenos se borran al barrer. */
export class KeyedLimiter {
  private readonly buckets = new Map<string, TokenBucket>();
  private readonly rule: BucketRule;

  constructor(rule: BucketRule) {
    this.rule = rule;
  }

  take(key: string, now: number): boolean {
    let bucket = this.buckets.get(key);
    if (bucket === undefined) {
      bucket = new TokenBucket(this.rule.capacity, this.rule.refillPerSecond, now);
      this.buckets.set(key, bucket);
    }
    return bucket.take(now);
  }

  sweep(now: number): void {
    for (const [key, bucket] of this.buckets) if (bucket.isFull(now)) this.buckets.delete(key);
  }

  get size(): number {
    return this.buckets.size;
  }
}

export interface LimitConfig {
  /**
   * Cabecera con la IP real del cliente cuando hay un proxy delante (Render usa Cloudflare:
   * `cf-connecting-ip`). Si una petición no la trae, no se aplican los límites por IP (no se puede
   * distinguir a nadie) y protegen los límites globales.
   */
  readonly clientIpHeader: string | undefined;
  /** Sesiones de invitado en memoria a la vez. */
  readonly maxSessions: number;
  /** Salas abiertas a la vez. */
  readonly maxRooms: number;
  /** Conexiones simultáneas desde una misma IP. */
  readonly maxConnectionsPerIp: number;
  /** Conexiones nuevas por IP. */
  readonly connectRate: BucketRule;
  /** Mensajes por conexión (crear sala, unirse, jugar…). */
  readonly messageRate: BucketRule;
  /** Salas creadas por IP. */
  readonly createRoomRate: BucketRule;
  /** Intentos de unirse o consultar una sala por IP (evita buscar códigos a ciegas). */
  readonly lookupRate: BucketRule;
  /** Mensajes rechazados por límite antes de cortar la conexión. */
  readonly maxRejectedMessages: number;
  /** Cada cuánto se borran las sesiones abandonadas y los límites caducados. */
  readonly sweepIntervalMs: number;
}

export const DEFAULT_LIMITS: LimitConfig = {
  clientIpHeader: 'cf-connecting-ip',
  maxSessions: 5000,
  maxRooms: 1000,
  maxConnectionsPerIp: 20,
  connectRate: { capacity: 20, refillPerSecond: 0.5 },
  messageRate: { capacity: 30, refillPerSecond: 10 },
  createRoomRate: { capacity: 5, refillPerSecond: 1 / 30 },
  lookupRate: { capacity: 20, refillPerSecond: 0.5 },
  maxRejectedMessages: 50,
  sweepIntervalMs: 30_000,
};

/** IP del cliente según la cabecera configurada, o `null` si no se puede saber. */
export function clientIp(
  headers: Readonly<Record<string, string | string[] | undefined>>,
  header: string | undefined,
): string | null {
  if (header === undefined) return null;
  const value = headers[header.toLowerCase()];
  const first = Array.isArray(value) ? value[0] : value;
  const ip = first?.split(',')[0]?.trim() ?? '';
  return ip === '' ? null : ip;
}
