import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '@atacknimal/protocol';
import { randomInt } from 'node:crypto';

/**
 * Código corto de sala (por ejemplo, 7F3K2J), con un alfabeto sin caracteres ambiguos.
 * Con 31⁶ ≈ 887 millones de combinaciones y los intentos de unión limitados por IP
 * (ARCHITECTURE §10), buscar salas a ciegas no es práctico.
 */
export function generateRoomCode(isTaken: (code: string) => boolean): string {
  for (let attempt = 0; attempt < 100; attempt++) {
    const code = Array.from(
      { length: ROOM_CODE_LENGTH },
      () => ROOM_CODE_ALPHABET[randomInt(ROOM_CODE_ALPHABET.length)],
    ).join('');
    if (!isTaken(code)) return code;
  }
  throw new Error('No se pudo generar un código de sala libre');
}
