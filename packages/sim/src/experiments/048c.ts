/**
 * Decisión #048, tercera parte: con 0.5.0 todo está en rango salvo tres animales al borde
 * (Lobo ~44,5 % con las dos IA; Búho real 44,5 % y Pitón 55,1 % con la Normal). Retoques pequeños
 * de perfil dentro del presupuesto de BALANCE §2 (suma 470–490).
 */
import type { Experiment } from '../experiment.ts';
import { mergeVariants, type Variant } from '../variants.ts';
import { MATCH_BALANCE } from './criteria.ts';

const WOLF_STATS: Variant = {
  name: 'Lobo +10',
  profilePatches: [{ animalId: 'wolf', stats: { attack: 68, speed: 68 } }],
};
const WOLF_FOREST: Variant = {
  name: 'Lobo nativo en Árboles',
  profilePatches: [{ animalId: 'wolf', affinities: { trees: 'native' } }],
};
const OWL: Variant = {
  name: 'Búho +10',
  profilePatches: [{ animalId: 'eagle-owl', stats: { agility: 77, endurance: 65 } }],
};
const PYTHON: Variant = {
  name: 'Pitón −10',
  profilePatches: [{ animalId: 'python', stats: { attack: 65, endurance: 70 } }],
};

export const EXPERIMENT: Experiment = {
  title: 'Decisión #048: retoques de Lobo, Búho real y Pitón en 0.5.0',
  baseVersion: '0.5.0',
  sample: 40_000,
  seed: 13,
  criterion: MATCH_BALANCE,
  variants: [
    { name: '0.5.0 sin cambios' },
    mergeVariants('Lobo +10 · Búho +10 · Pitón −10', [WOLF_STATS, OWL, PYTHON]),
    mergeVariants('Lobo en Árboles · Búho +10 · Pitón −10', [WOLF_FOREST, OWL, PYTHON]),
    mergeVariants('Lobo +10 y en Árboles · Búho +10 · Pitón −10', [
      WOLF_STATS,
      WOLF_FOREST,
      OWL,
      PYTHON,
    ]),
  ],
};
