import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  coverModifier,
  damageFromShots,
  makeArmorCheck,
  makeSkillCheck,
} from './dice';

describe('coverModifier', () => {
  it('core rules: none -> +1, partial/full -> -1', () => {
    expect(coverModifier('none', false)).toBe(1);
    expect(coverModifier('partial', false)).toBe(-1);
    expect(coverModifier('full', false)).toBe(-1);
  });

  it('matched play: none +1, partial 0, full -1', () => {
    expect(coverModifier('none', true)).toBe(1);
    expect(coverModifier('partial', true)).toBe(0);
    expect(coverModifier('full', true)).toBe(-1);
  });
});

describe('makeSkillCheck', () => {
  const sequence = (vals: number[]) => {
    let i = 0;
    return vi.spyOn(Math, 'random').mockImplementation(() => {
      const v = vals[i % vals.length];
      i++;
      return (v - 1) / 10 + 0.0001;
    });
  };
  afterEach(() => vi.restoreAllMocks());

  it('rolls 2 dice base + 1 for no cover, counts ace as 2', () => {
    sequence([10, 3, 8]);
    const r = makeSkillCheck({
      skill: 6,
      cover: 'none',
      matchedPlay: false,
    });
    expect(r.diceRolled).toBe(3);
    expect(r.dice[0].isAce).toBe(true);
    expect(r.dice[0].isSuccess).toBe(true);
    expect(r.dice[1].isSuccess).toBe(false);
    expect(r.dice[2].isSuccess).toBe(true);
    expect(r.successes).toBe(3);
    expect(r.passed).toBe(true);
  });

  it('clamps below to 1 D10 minimum when subtracting cover', () => {
    sequence([2]);
    const r = makeSkillCheck({
      skill: 6,
      cover: 'full',
      matchedPlay: false,
      baseDice: 1,
    });
    expect(r.diceRolled).toBe(1);
    expect(r.successes).toBe(0);
    expect(r.passed).toBe(false);
  });

  it('hard skill check limited to 1 D10', () => {
    sequence([7, 7, 7]);
    const r = makeSkillCheck({
      skill: 6,
      cover: 'none',
      matchedPlay: false,
      hard: true,
    });
    expect(r.diceRolled).toBe(1);
  });
});

describe('makeArmorCheck', () => {
  const sequence = (vals: number[]) => {
    let i = 0;
    return vi.spyOn(Math, 'random').mockImplementation(() => {
      const v = vals[i % vals.length];
      i++;
      return (v - 1) / 10 + 0.0001;
    });
  };
  afterEach(() => vi.restoreAllMocks());

  it('blocks one damage per die >= threshold', () => {
    sequence([2, 6, 7]);
    const r = makeArmorCheck({ armorDice: 3, threshold: 6, damageIncoming: 2 });
    expect(r.blocked).toBe(2);
    expect(r.damageThrough).toBe(0);
    expect(r.marked).toBe(false);
  });

  it('marks damage when incoming exceeds blocks', () => {
    sequence([1, 1, 8]);
    const r = makeArmorCheck({ armorDice: 3, threshold: 6, damageIncoming: 3 });
    expect(r.blocked).toBe(1);
    expect(r.damageThrough).toBe(2);
    expect(r.marked).toBe(true);
  });
});

describe('damageFromShots', () => {
  it('successes (with aces already counted as 2) times weapon damage', () => {
    expect(damageFromShots(4, 1)).toBe(4);
    expect(damageFromShots(3, 2)).toBe(6);
    expect(damageFromShots(0, 1)).toBe(0);
  });
});
