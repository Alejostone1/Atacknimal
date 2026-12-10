/**
 * Compensaciones del jugador que no empieza (docs/BALANCE.md §7.3, Fase 12).
 * Desactivadas (0) en las versiones publicadas hasta que la simulación diga cuál usar.
 */
import { describe, expect, it } from 'vitest';
import { defenderBonusAt, type Ruleset } from './ruleset.ts';
import { RULESET_V0_1 } from './testing/fixtures.ts';
import { TEAMS_1V1, play, startedWith } from './testing/helpers.ts';

describe('ventaja extra del defensor en el primer duelo', () => {
  const rules: Ruleset = { ...RULESET_V0_1, defenderBonus: 5, openingDefenderBonus: 10 };

  it('solo suma en el duelo 1', () => {
    expect(defenderBonusAt(rules, 1)).toBe(15);
    expect(defenderBonusAt(rules, 2)).toBe(5);
    expect(defenderBonusAt(RULESET_V0_1, 1)).toBe(0);
  });

  it('el motor la aplica al resolver el primer duelo', () => {
    const { state } = play(startedWith('p1', TEAMS_1V1, rules), [
      {
        type: 'declare',
        playerId: 'p1',
        habitat: 'land',
        cardId: 'p1/cheetah',
        attribute: 'speed',
      },
      { type: 'defend', playerId: 'p2', cardId: 'p2/wolf' },
    ]);
    expect(state.lastResolution?.defender.breakdown?.roleModifier).toBe(15);
  });
});

describe('vitalidad extra del equipo que no empieza', () => {
  it('solo la reciben las cartas del segundo equipo', () => {
    const state = startedWith('p1', TEAMS_1V1, { ...RULESET_V0_1, secondTeamHpBonus: 10 });
    const cards = Object.values(state.cards);
    const base = RULESET_V0_1.baseHp;
    expect(cards.filter((c) => c.ownerId === 'p1').every((c) => c.maxHp === base)).toBe(true);
    expect(
      cards
        .filter((c) => c.ownerId === 'p2')
        .every((c) => c.maxHp === base + 10 && c.hp === c.maxHp),
    ).toBe(true);
  });

  it('desactivada no cambia nada', () => {
    const state = startedWith('p2', TEAMS_1V1, RULESET_V0_1);
    expect(Object.values(state.cards).every((c) => c.maxHp === RULESET_V0_1.baseHp)).toBe(true);
  });
});
