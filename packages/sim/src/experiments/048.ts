/**
 * Decisión #048 (Fase 12): en 0.4.0 quien empieza gana el 52,6 % (objetivo 48–52 %). Se prueban,
 * una a una, dos compensaciones para quien no empieza (docs/BALANCE.md §7.3):
 * - ventaja extra del defensor solo en el primer duelo (`openingDefenderBonus`);
 * - vitalidad extra en las cartas del segundo equipo (`secondTeamHpBonus`).
 */
import { evaluate } from '../report.ts';
import type { Criterion, Experiment } from '../experiment.ts';
import type { Variant } from '../variants.ts';
import { MATCH_BALANCE } from './criteria.ts';

const OPENING: readonly Variant[] = [8, 16, 24].map((bonus) => ({
  name: `primer duelo +${String(bonus)}`,
  ruleset: { openingDefenderBonus: bonus },
}));

const HP: readonly Variant[] = [5, 10, 15].map((bonus) => ({
  name: `vitalidad +${String(bonus)}`,
  ruleset: { secondTeamHpBonus: bonus },
}));

/** Primer jugador dentro del objetivo (no solo sin alerta) y el resto como en #029. */
const FIRST_PLAYER_IN_TARGET: Criterion = {
  label: 'primer jugador dentro del objetivo (48–52 %) y ninguna alerta de #029.',
  test: (s, targets) =>
    evaluate(s.firstPlayerWinRate, targets.firstPlayerWinRate) === 'ok' &&
    MATCH_BALANCE.test(s, targets),
};

export const EXPERIMENT: Experiment = {
  title: 'Decisión #048: compensar a quien no empieza en 0.4.0',
  baseVersion: '0.4.0',
  sample: 30_000,
  seed: 7,
  policy: 'hard',
  criterion: FIRST_PLAYER_IN_TARGET,
  variants: [{ name: '0.4.0 sin cambios' }, ...OPENING, ...HP],
};
