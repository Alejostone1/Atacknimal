import type { Affinity } from './domain.ts';

export interface DamageRules {
  readonly base: number;
  readonly k: number;
  readonly min: number;
  readonly max: number;
  /** Fracción del daño que recibe el atacante cuando pierde (contraataque). */
  readonly counterRatio: number;
}

/**
 * Parámetros numéricos de una partida (docs/GAME_RULES.md §14).
 * Los valores concretos viven en el contenido versionado, nunca en el código.
 * Los temporizadores online no están aquí: los aplica el servidor alrededor del motor.
 */
export interface Ruleset {
  readonly version: string;
  /** Cartas por equipo. */
  readonly teamSize: number;
  readonly baseHp: number;
  readonly habitatModifiers: Readonly<Record<Affinity, number>>;
  readonly damage: DamageRules;
  /** Participaciones durante las que un atributo usado queda bloqueado. */
  readonly lockDuration: number;
  readonly maxDuels: number;
  readonly abilitiesEnabled: boolean;
  /** Ventaja fija que suma el defensor (no en defensa forzada). 0 = desactivada (#025 A). */
  readonly defenderBonus: number;
  /**
   * Ataques propios durante los que el atributo usado al atacar queda bloqueado
   * para todo el equipo atacante. 0 = desactivado (#025 B).
   */
  readonly teamAttributeLock: number;
  /** Ataques propios durante los que el equipo no puede repetir un hábitat. 0 = desactivado (#025 C). */
  readonly habitatCooldown: number;
  /**
   * Las cartas rivales permanecen ocultas hasta que participan en un duelo (#028 A).
   * `false` = equipos públicos desde el inicio de la partida.
   */
  readonly hiddenTeams: boolean;
  /**
   * Ventaja extra del defensor solo en el primer duelo de la partida, para compensar a quien
   * no empieza (docs/BALANCE.md §7.3, Fase 12). 0 = desactivada.
   */
  readonly openingDefenderBonus: number;
  /** Vitalidad extra de cada carta del equipo que ataca en segundo lugar. 0 = desactivada. */
  readonly secondTeamHpBonus: number;
}

/** Ventaja del defensor en un duelo concreto (no se aplica en defensa forzada). */
export function defenderBonusAt(ruleset: Ruleset, duelNumber: number): number {
  return ruleset.defenderBonus + (duelNumber === 1 ? ruleset.openingDefenderBonus : 0);
}
