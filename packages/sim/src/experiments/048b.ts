/**
 * Decisión #048, segunda parte: con la compensación elegida (primer duelo +8) las partidas duran
 * unos 25 duelos (objetivo 16–24). Se prueba un poco más de daño por golpe para acortarlas.
 */
import type { Experiment } from '../experiment.ts';
import type { Variant } from '../variants.ts';
import { EXPERIMENT as FIRST } from './048.ts';

const OPENING = { openingDefenderBonus: 8 } as const;

const DAMAGE: readonly Variant[] = [
  { name: 'daño 20–45 (actual)', base: 20, min: 20, max: 45 },
  { name: 'daño 22–45', base: 22, min: 22, max: 45 },
  { name: 'daño 22–50', base: 22, min: 22, max: 50 },
  { name: 'daño 24–50', base: 24, min: 24, max: 50 },
].map(({ name, base, min, max }) => ({
  name: `primer duelo +8 · ${name}`,
  ruleset: { ...OPENING, damage: { base, k: 0.5, min, max, counterRatio: 0.5 } },
}));

export const EXPERIMENT: Experiment = {
  ...FIRST,
  title: 'Decisión #048: compensación del primer duelo y duración de la partida',
  seed: 11,
  variants: DAMAGE,
};
