import type {
  ArmorCheck,
  CoverState,
  Die,
  SkillCheck,
} from './types';

export function rollD10(): number {
  return Math.floor(Math.random() * 10) + 1;
}

export function rollD10s(n: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(rollD10());
  return out;
}

export function coverModifier(cover: CoverState, matchedPlay: boolean): number {
  if (!matchedPlay) {
    return cover === 'none' ? +1 : -1;
  }
  switch (cover) {
    case 'none':
      return +1;
    case 'partial':
      return 0;
    case 'full':
      return -1;
  }
}

export interface SkillCheckOpts {
  skill: number;
  cover: CoverState;
  matchedPlay: boolean;
  baseDice?: number;
  extraDice?: number;
  hard?: boolean;
  rerollFailures?: boolean;
}

export function makeSkillCheck(opts: SkillCheckOpts): SkillCheck {
  const base = opts.baseDice ?? 2;
  const mod = coverModifier(opts.cover, opts.matchedPlay);
  let count = base + mod + (opts.extraDice ?? 0);
  if (count < 1) count = 1;
  if (opts.hard && count > 1) count = 1;

  let dice = rollD10s(count).map<Die>((value) => ({
    value,
    isAce: value === 10,
    isSuccess: value >= opts.skill,
  }));

  if (opts.rerollFailures) {
    dice = dice.map((d) => {
      if (d.isSuccess) return d;
      const value = rollD10();
      return { value, isAce: value === 10, isSuccess: value >= opts.skill };
    });
  }

  const successes = dice.reduce(
    (n, d) => n + (d.isSuccess ? (d.isAce ? 2 : 1) : 0),
    0,
  );

  return {
    diceRolled: count,
    skill: opts.skill,
    dice,
    successes,
    passed: successes >= 1,
    rolledAt: Date.now(),
  };
}

export interface ArmorCheckOpts {
  armorDice: number;
  threshold: number;
  damageIncoming: number;
}

export function makeArmorCheck(opts: ArmorCheckOpts): ArmorCheck {
  const dice = rollD10s(opts.armorDice).map<Die>((value) => ({
    value,
    isAce: false,
    isSuccess: value >= opts.threshold,
  }));
  const blocked = dice.filter((d) => d.isSuccess).length;
  const damageThrough = Math.max(0, opts.damageIncoming - blocked);
  return {
    diceRolled: opts.armorDice,
    threshold: opts.threshold,
    dice,
    blocked,
    damageThrough,
    marked: damageThrough > 0,
    rolledAt: Date.now(),
  };
}

export function damageFromShots(successes: number, weaponDamage: number): number {
  return successes * weaponDamage;
}

export function rollInitiative(extraDieP1 = 0, extraDieP2 = 0): {
  p1: number;
  p2: number;
  p1Extra?: number;
  p2Extra?: number;
} {
  let p1 = rollD10();
  let p2 = rollD10();
  let p1Extra: number | undefined;
  let p2Extra: number | undefined;
  if (extraDieP1) {
    p1Extra = rollD10();
    if (p1Extra > p1) p1 = p1Extra;
  }
  if (extraDieP2) {
    p2Extra = rollD10();
    if (p2Extra > p2) p2 = p2Extra;
  }
  while (p1 === p2) {
    p1 = rollD10();
    p2 = rollD10();
  }
  return { p1, p2, p1Extra, p2Extra };
}
