import { makeArmorCheck, makeSkillCheck, rollD10, rollInitiative } from './dice';
import { getDefaultUnits, getForce } from './forces';
import type {
  ActionChoice,
  CoverState,
  GameState,
  PendingShoot,
  Player,
  PlayerId,
  ReactionType,
  Unit,
  Weapon,
  Model,
} from './types';

let modelCounter = 0;
let unitCounter = 0;
let smokeIdCounter = 0;

const SMOKE_PLACING_DRILLS = new Set<string>([
  'Chaff',
  'Targeting Smoke',
  'Switchback',
]);

export function newModel(partial: Partial<Model> & { name: string; weapon: Weapon }): Model {
  modelCounter += 1;
  return {
    id: `m-${modelCounter}`,
    name: partial.name,
    skill: partial.skill ?? 6,
    armorDice: partial.armorDice ?? 1,
    armorThreshold: partial.armorThreshold ?? 6,
    movement: partial.movement ?? 5,
    damageTrack: partial.damageTrack ?? 0,
    damageTaken: 0,
    weapon: partial.weapon,
    extraWeapons: partial.extraWeapons,
    isInfantry: partial.isInfantry ?? true,
    isSpecialist: partial.isSpecialist ?? false,
    ready: false,
    engaged: false,
    destroyed: false,
    notes: partial.notes,
    isDuster: partial.isDuster,
    mobilityTrack: partial.mobilityTrack,
    mobilityDamage: partial.mobilityTrack ? 0 : undefined,
  };
}

export function newUnit(partial: {
  name: string;
  ownerId: PlayerId;
  models: Model[];
  color?: string;
  combatLoads?: number;
  cardCode?: string;
  notes?: string;
}): Unit {
  unitCounter += 1;
  return {
    id: `u-${unitCounter}`,
    name: partial.name,
    ownerId: partial.ownerId,
    models: partial.models,
    activated: false,
    pinned: false,
    color: partial.color,
    combatLoads: partial.combatLoads,
    combatLoadsUsed: 0,
    cardCode: partial.cardCode,
    notes: partial.notes,
  };
}

export function newPlayer(id: PlayerId, name: string, units: Unit[] = []): Player {
  return {
    id,
    name,
    controlPoints: 3,
    initialControlPoints: 3,
    units,
  };
}

export function newGame(p1: Player, p2: Player, walkthrough = true): GameState {
  return {
    phase: 'Setup',
    round: 0,
    maxRounds: 5,
    players: { P1: p1, P2: p2 },
    initiative: { winner: null },
    activePlayer: null,
    activeUnitId: null,
    activeModelIndex: 0,
    activeBattleDrill: null,
    shotsThisActivation: [],
    dataAttackUsedThisRound: { P1: false, P2: false },
    smokeTokens: [],
    pendingShoot: null,
    pendingDataAttack: null,
    matchedPlayCover: false,
    walkthrough,
    log: [],
    nextLogId: 1,
    scoring: { P1: 0, P2: 0 },
    winner: null,
  };
}

export type Action =
  | { type: 'TOGGLE_WALKTHROUGH' }
  | { type: 'TOGGLE_MATCHED_PLAY' }
  | { type: 'START_GAME' }
  | { type: 'BEGIN_ROUND' }
  | { type: 'PICKUP_DONE' }
  | { type: 'ROLL_INITIATIVE'; p1Extra?: boolean; p2Extra?: boolean }
  | { type: 'CONFIRM_INITIATIVE' }
  | { type: 'CHOOSE_UNIT'; unitId: string }
  | { type: 'BATTLE_DRILL_SKIP' }
  | { type: 'SELECT_BATTLE_DRILL'; drillName: string }
  | { type: 'SET_DUSTER_TARGET'; target: 'chassis' | 'mobility' }
  | { type: 'SET_B2B'; b2b: boolean }
  | { type: 'PLACE_SMOKE_TOKEN'; source: string }
  | { type: 'REMOVE_SMOKE_TOKEN'; id: string }
  | { type: 'START_DATA_ATTACK'; modelId: string }
  | { type: 'CANCEL_DATA_ATTACK' }
  | { type: 'SET_DATA_INTENT'; intent: 'pin' | 'unpin' }
  | { type: 'SET_DATA_TARGET'; unitId: string }
  | { type: 'ROLL_DATA_ATTACK' }
  | { type: 'APPLY_DATA_ATTACK' }
  | { type: 'REPOSITION_DONE' }
  | { type: 'LEAN_OUT_DONE' }
  | { type: 'CHOOSE_ACTION'; modelId: string; choice: ActionChoice }
  | { type: 'PICK_TARGET'; targetUnitId: string; targetModelId: string }
  | { type: 'SET_COVER'; cover: CoverState }
  | { type: 'CONFIRM_COVER' }
  | { type: 'ROLL_SHOOT' }
  | { type: 'DECLARE_REACTION'; reactorUnitId: string; reactorModelId: string; reaction: ReactionType }
  | { type: 'SKIP_REACTIONS' }
  | { type: 'ROLL_ARMOR' }
  | { type: 'APPLY_DAMAGE' }
  | { type: 'NEXT_MODEL' }
  | { type: 'FINISH_ACTIVATION' }
  | { type: 'CHAIN_ACTIVATION' }
  | { type: 'INCREMENT_SCORE'; player: PlayerId; delta: number }
  | { type: 'TOGGLE_PINNED'; unitId: string }
  | { type: 'TOGGLE_READY'; unitId: string; modelId: string }
  | { type: 'TOGGLE_ENGAGED'; unitId: string; modelId: string }
  | { type: 'ADJUST_CP'; player: PlayerId; delta: number }
  | { type: 'MANUAL_DAMAGE'; unitId: string; modelId: string; delta: number }
  | { type: 'RENAME_PLAYER'; player: PlayerId; name: string }
  | { type: 'SELECT_FORCE'; player: PlayerId; forceKey: string }
  | { type: 'TOGGLE_UNIT_IN_ROSTER'; player: PlayerId; unitName: string }
  | { type: 'END_GAME' }
  | { type: 'RESET' };

// --- Battle Drill & Force Rule effects ---

function isUtgUnit(unitName: string): boolean {
  // UN Raid Force Alpha rule: UTG Assaulter and Specialist Units get +1D10 Skill Check
  return /UTG/i.test(unitName);
}

function isMantBratvaUnit(unitName: string): boolean {
  return /Bratva/i.test(unitName);
}

export function skillCheckBonusDice(state: GameState, shooter: Model): number {
  let bonus = 0;
  const pid = state.activePlayer;
  if (!pid) return 0;
  const player = state.players[pid];
  const unit = findUnit(state, state.activeUnitId);
  // UN Raid Force Alpha force rule: +1D10 on UTG units
  if (player.forceKey === 'un-raid-alpha' && unit && isUtgUnit(unit.name)) {
    bonus += 1;
  }
  return bonus;
}

export function shooterCanRerollFailures(state: GameState, shooter: Model): boolean {
  const ps = state.pendingShoot;
  if (!ps?.shooterB2B) return false;
  const pid = state.activePlayer;
  if (!pid) return false;
  const player = state.players[pid];
  // UN 3rd Battalion Force Rule: non-AI Infantry B2B with another Infantry may re-roll failed shots
  if (player.forceKey !== 'un-3rd') return false;
  if (!shooter.isInfantry) return false;
  const isAi = (shooter.notes ?? '').match(/\bAI\b/);
  if (isAi) return false;
  return true;
}

// Compute reaction skill check options based on active drill targeting the reactor
function reactionSkillOpts(
  state: GameState,
  reactor: Model,
  reactionType: ReactionType,
  baseCover: CoverState,
): { extraDice: number; hard: boolean; notes: string[] } {
  let extra = 0;
  let hard = false;
  const notes: string[] = [];
  // Boone Tactical Positioning: Overwatch targeting active unit suffers -1D10
  if (state.activeBattleDrill === 'Tactical Positioning' && reactionType === 'overwatch') {
    extra -= 1;
    notes.push('Tactical Positioning −1D10');
  }
  // Boone Overwhelming Fire: Return Fire targeting active unit's Cyclic models capped at 1D10
  if (
    state.activeBattleDrill === 'Overwhelming Fire' &&
    reactionType === 'returnFire' &&
    reactor.weapon.keywords.some((k) => /Cyclic/i.test(k))
  ) {
    hard = true;
    notes.push('Overwhelming Fire: capped at 1D10');
  }
  void baseCover;
  return { extraDice: extra, hard, notes };
}

export function armorCheckBonusDice(
  state: GameState,
  targetPlayerId: PlayerId,
  targetUnit: Unit | null,
): number {
  let bonus = 0;
  // Thorax Shields battle drill applies +1D10 Armor for the active unit
  if (
    state.activeBattleDrill === 'Thorax Shields' &&
    state.activePlayer === targetPlayerId &&
    targetUnit &&
    targetUnit.id === state.activeUnitId
  ) {
    bonus += 1;
  }
  return bonus;
}

export function damageModifier(
  state: GameState,
  shooter: Model,
  target: Model,
  targetPlayerId: PlayerId,
): { addedDamage: number; reducedDamage: number; notes: string[] } {
  const notes: string[] = [];
  let added = 0;
  let reduced = 0;

  // Cross Fire: if 2+ models from this unit target same enemy, weapons gain +1 Damage
  if (state.activeBattleDrill === 'Cross Fire') {
    const priorShotsOnSame = state.shotsThisActivation.some(
      (s) =>
        s.shooterUnitId === state.activeUnitId &&
        s.targetModelId === target.id &&
        s.shooterModelId !== shooter.id,
    );
    if (priorShotsOnSame) {
      added += 1;
      notes.push('Cross Fire +1 damage');
    }
  }

  // Manticor Borz Group force rule: ignore first point of damage from Blast Weapon
  const targetPlayer = state.players[targetPlayerId];
  if (
    targetPlayer.forceKey === 'manticor-borz' &&
    shooter.weapon.keywords.some((k) => /Blast/i.test(k))
  ) {
    reduced += 1;
    notes.push('Manticor: -1 Blast damage');
  }

  return { addedDamage: added, reducedDamage: reduced, notes };
}

function log(state: GameState, text: string, detail?: string): GameState {
  return {
    ...state,
    log: [
      { id: state.nextLogId, timestamp: Date.now(), text, detail },
      ...state.log,
    ].slice(0, 200),
    nextLogId: state.nextLogId + 1,
  };
}

function updateUnit(state: GameState, unitId: string, fn: (u: Unit) => Unit): GameState {
  const players = { ...state.players };
  for (const pid of ['P1', 'P2'] as PlayerId[]) {
    const idx = players[pid].units.findIndex((u) => u.id === unitId);
    if (idx >= 0) {
      const next = [...players[pid].units];
      next[idx] = fn(next[idx]);
      players[pid] = { ...players[pid], units: next };
      return { ...state, players };
    }
  }
  return state;
}

function updateModel(
  state: GameState,
  unitId: string,
  modelId: string,
  fn: (m: Model) => Model,
): GameState {
  return updateUnit(state, unitId, (u) => ({
    ...u,
    models: u.models.map((m) => (m.id === modelId ? fn(m) : m)),
  }));
}

export function findUnit(state: GameState, unitId: string | null): Unit | null {
  if (!unitId) return null;
  for (const pid of ['P1', 'P2'] as PlayerId[]) {
    const u = state.players[pid].units.find((x) => x.id === unitId);
    if (u) return u;
  }
  return null;
}

export function findModel(state: GameState, unitId: string | null, modelId: string | null): Model | null {
  const u = findUnit(state, unitId);
  if (!u || !modelId) return null;
  return u.models.find((m) => m.id === modelId) ?? null;
}

export function activeUnit(state: GameState): Unit | null {
  return findUnit(state, state.activeUnitId);
}

function unitDestroyed(u: Unit): boolean {
  return u.models.every((m) => m.destroyed);
}

function allUnitsActivated(state: GameState): boolean {
  return (['P1', 'P2'] as PlayerId[]).every((pid) =>
    state.players[pid].units.every((u) => u.activated || unitDestroyed(u)),
  );
}

function nextActivePlayer(state: GameState): PlayerId | null {
  const other: PlayerId = state.activePlayer === 'P1' ? 'P2' : 'P1';
  const otherHasUnits = state.players[other].units.some(
    (u) => !u.activated && !unitDestroyed(u),
  );
  const selfHasUnits = state.activePlayer
    ? state.players[state.activePlayer].units.some(
        (u) => !u.activated && !unitDestroyed(u),
      )
    : false;
  if (otherHasUnits) return other;
  if (selfHasUnits) return state.activePlayer;
  return null;
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'TOGGLE_WALKTHROUGH':
      return { ...state, walkthrough: !state.walkthrough };
    case 'TOGGLE_MATCHED_PLAY':
      return { ...state, matchedPlayCover: !state.matchedPlayCover };

    case 'START_GAME': {
      const s = { ...state, phase: 'OpsPickup' as const, round: 1 };
      return log(s, 'Game started. Beginning Round 1.');
    }

    case 'BEGIN_ROUND': {
      const players: Record<PlayerId, Player> = { P1: state.players.P1, P2: state.players.P2 };
      for (const pid of ['P1', 'P2'] as PlayerId[]) {
        players[pid] = {
          ...players[pid],
          units: players[pid].units.map((u) => ({
            ...u,
            activated: false,
            models: u.models.map((m) => ({ ...m, ready: false, engaged: false })),
          })),
        };
      }
      return log(
        {
          ...state,
          phase: 'OpsPickup',
          round: state.round + 1,
          players,
          initiative: { winner: null },
          activePlayer: null,
          activeUnitId: null,
          activeModelIndex: 0,
          activeBattleDrill: null,
          shotsThisActivation: [],
          dataAttackUsedThisRound: { P1: false, P2: false },
          pendingShoot: null,
          pendingDataAttack: null,
        },
        `Round ${state.round + 1} begins.`,
      );
    }

    case 'PICKUP_DONE': {
      // Light Smoke Tokens removed automatically; non-light tokens roll dissipation.
      let next: GameState = { ...state, phase: 'OpsInitiative' };
      const remainingTokens: typeof state.smokeTokens = [];
      const dissipated: string[] = [];
      for (const t of state.smokeTokens) {
        if (t.light) {
          dissipated.push(`${t.source} (Light) removed`);
          continue;
        }
        const roll = rollD10();
        if (roll >= 6) {
          dissipated.push(`${t.source} dissipated (rolled ${roll})`);
        } else {
          remainingTokens.push({ ...t, light: true });
          dissipated.push(`${t.source} → Light Smoke (rolled ${roll})`);
        }
      }
      next = { ...next, smokeTokens: remainingTokens };
      if (state.smokeTokens.length > 0) {
        next = log(next, `Smoke dissipation: ${dissipated.join('; ')}.`);
      }
      return next;
    }

    case 'ROLL_INITIATIVE': {
      const players: Record<PlayerId, Player> = { ...state.players };
      if (action.p1Extra && players.P1.controlPoints > 0) {
        players.P1 = { ...players.P1, controlPoints: players.P1.controlPoints - 1 };
      }
      if (action.p2Extra && players.P2.controlPoints > 0) {
        players.P2 = { ...players.P2, controlPoints: players.P2.controlPoints - 1 };
      }
      const r = rollInitiative(action.p1Extra ? 1 : 0, action.p2Extra ? 1 : 0);
      const winner: PlayerId = r.p1 > r.p2 ? 'P1' : 'P2';
      const next: GameState = {
        ...state,
        players,
        initiative: {
          p1Roll: r.p1,
          p2Roll: r.p2,
          winner,
          rolledAt: Date.now(),
          extraDie:
            action.p1Extra && r.p1Extra !== undefined
              ? { player: 'P1', value: r.p1Extra }
              : action.p2Extra && r.p2Extra !== undefined
                ? { player: 'P2', value: r.p2Extra }
                : undefined,
        },
      };
      return log(
        next,
        `Initiative: ${state.players.P1.name} ${r.p1} vs ${state.players.P2.name} ${r.p2} → ${state.players[winner].name}`,
      );
    }

    case 'CONFIRM_INITIATIVE': {
      const winner = state.initiative.winner!;
      return {
        ...state,
        phase: 'ExecChooseUnit',
        activePlayer: winner,
      };
    }

    case 'CHOOSE_UNIT': {
      const u = findUnit(state, action.unitId);
      if (!u || u.activated || unitDestroyed(u)) return state;
      return log(
        {
          ...state,
          phase: 'ActBattleDrill',
          activeUnitId: action.unitId,
          activeModelIndex: 0,
        },
        `${state.players[u.ownerId].name} activates ${u.name}.`,
      );
    }

    case 'BATTLE_DRILL_SKIP':
      return { ...state, phase: 'ActReposition', activeBattleDrill: null };

    case 'SELECT_BATTLE_DRILL': {
      const pid = state.activePlayer;
      if (!pid) return state;
      const p = state.players[pid];
      if (p.controlPoints < 1) return state;
      const players = {
        ...state.players,
        [pid]: { ...p, controlPoints: p.controlPoints - 1 },
      };
      let next: GameState = {
        ...state,
        players,
        phase: 'ActReposition',
        activeBattleDrill: action.drillName,
      };
      // Auto-place a Smoke Token for drills that include "place a Smoke Token"
      if (SMOKE_PLACING_DRILLS.has(action.drillName)) {
        smokeIdCounter += 1;
        next = {
          ...next,
          smokeTokens: [
            ...next.smokeTokens,
            {
              id: `smoke-${smokeIdCounter}`,
              ownerId: pid,
              light: false,
              source: action.drillName,
            },
          ],
        };
        next = log(next, `Smoke Token placed (${action.drillName}).`);
      }
      return log(
        next,
        `${p.name} activates Battle Drill: ${action.drillName} (-1 CP).`,
      );
    }

    case 'PLACE_SMOKE_TOKEN': {
      const pid = state.activePlayer;
      if (!pid) return state;
      smokeIdCounter += 1;
      return log(
        {
          ...state,
          smokeTokens: [
            ...state.smokeTokens,
            {
              id: `smoke-${smokeIdCounter}`,
              ownerId: pid,
              light: false,
              source: action.source,
            },
          ],
        },
        `Smoke Token placed (${action.source}).`,
      );
    }

    case 'REMOVE_SMOKE_TOKEN':
      return {
        ...state,
        smokeTokens: state.smokeTokens.filter((t) => t.id !== action.id),
      };

    case 'SET_B2B': {
      if (!state.pendingShoot) return state;
      return {
        ...state,
        pendingShoot: { ...state.pendingShoot, shooterB2B: action.b2b },
      };
    }

    case 'START_DATA_ATTACK': {
      const u = activeUnit(state);
      if (!u) return state;
      const model = u.models.find((m) => m.id === action.modelId);
      if (!model || model.destroyed || model.engaged) return state;
      return {
        ...state,
        phase: 'ActDataAttack',
        pendingDataAttack: {
          shooterUnitId: u.id,
          shooterModelId: model.id,
          intent: null,
          targetUnitId: null,
          applied: false,
        },
      };
    }

    case 'CANCEL_DATA_ATTACK':
      return { ...state, phase: 'ActActionsChoose', pendingDataAttack: null };

    case 'SET_DATA_INTENT': {
      if (!state.pendingDataAttack) return state;
      return {
        ...state,
        pendingDataAttack: { ...state.pendingDataAttack, intent: action.intent, targetUnitId: null },
      };
    }

    case 'SET_DATA_TARGET': {
      if (!state.pendingDataAttack) return state;
      return {
        ...state,
        pendingDataAttack: { ...state.pendingDataAttack, targetUnitId: action.unitId },
      };
    }

    case 'ROLL_DATA_ATTACK': {
      const pda = state.pendingDataAttack;
      if (!pda) return state;
      const shooter = findModel(state, pda.shooterUnitId, pda.shooterModelId);
      if (!shooter) return state;
      const sc = makeSkillCheck({
        skill: shooter.skill,
        cover: 'none',
        matchedPlay: state.matchedPlayCover,
      });
      return log(
        { ...state, pendingDataAttack: { ...pda, skillCheck: sc } },
        `${shooter.name} Data Attack: ${sc.dice.map((d) => d.value).join(', ')} → ${sc.successes} success${sc.successes === 1 ? '' : 'es'}.`,
      );
    }

    case 'APPLY_DATA_ATTACK': {
      const pda = state.pendingDataAttack;
      const pid = state.activePlayer;
      if (!pda || !pda.skillCheck || !pid) return state;
      let next: GameState = state;
      const shooter = findModel(state, pda.shooterUnitId, pda.shooterModelId);
      // Mark Boone once-per-round usage if shooter is not equipped with a Data Spike weapon
      // (i.e., using the force-rule grant rather than a regular Data Spike action)
      const isSpike = shooter?.weapon.keywords.some((k) => /Data Knife/i.test(k));
      if (!isSpike && state.players[pid].forceKey === 'tf-boone') {
        next = {
          ...next,
          dataAttackUsedThisRound: { ...next.dataAttackUsedThisRound, [pid]: true },
        };
      }
      if (pda.skillCheck.passed && pda.intent && pda.targetUnitId) {
        if (pda.intent === 'pin') {
          next = updateUnit(next, pda.targetUnitId, (u) => ({ ...u, pinned: true }));
          next = log(next, `Data Attack PASSED → Pinned the target unit.`);
        } else {
          next = updateUnit(next, pda.targetUnitId, (u) => ({ ...u, pinned: false }));
          next = log(next, `Data Attack PASSED → Removed Pinned from friendly unit.`);
        }
      } else {
        next = log(next, 'Data Attack failed — no effect.');
      }
      // Advance to next model
      const u = activeUnit(next);
      const nextIdx = next.activeModelIndex + 1;
      if (!u || nextIdx >= u.models.length) {
        return { ...next, phase: 'ActComplete', pendingDataAttack: null };
      }
      return {
        ...next,
        phase: 'ActActionsChoose',
        pendingDataAttack: null,
        activeModelIndex: nextIdx,
      };
    }

    case 'SET_DUSTER_TARGET': {
      if (!state.pendingShoot) return state;
      return {
        ...state,
        pendingShoot: { ...state.pendingShoot, dusterTarget: action.target },
      };
    }

    case 'REPOSITION_DONE': {
      const u = activeUnit(state);
      const anyInfantry = u?.models.some((m) => m.isInfantry && !m.destroyed);
      return {
        ...state,
        phase: anyInfantry ? 'ActLeanOut' : 'ActActionsChoose',
      };
    }

    case 'LEAN_OUT_DONE':
      return { ...state, phase: 'ActActionsChoose' };

    case 'CHOOSE_ACTION': {
      const u = activeUnit(state);
      if (!u) return state;
      const m = u.models.find((mm) => mm.id === action.modelId);
      if (!m || m.destroyed || m.engaged) return state;
      if (action.choice === 'ready') {
        const s = updateModel(state, u.id, m.id, (mm) => ({ ...mm, ready: true }));
        return log(s, `${m.name} gains Ready token.`);
      }
      if (action.choice === 'sprint') {
        return log(
          state,
          `${m.name} Sprints (move up to total movement distance).`,
        );
      }
      // shoot
      const pending: PendingShoot = {
        shooterUnitId: u.id,
        shooterModelId: m.id,
        cover: 'none',
        damageDealt: 0,
        reactionsDeclared: [],
      };
      return {
        ...state,
        phase: 'ActShootPickTarget',
        pendingShoot: pending,
      };
    }

    case 'PICK_TARGET': {
      if (!state.pendingShoot) return state;
      const t = findModel(state, action.targetUnitId, action.targetModelId);
      if (!t) return state;
      return {
        ...state,
        phase: 'ActShootCover',
        pendingShoot: {
          ...state.pendingShoot,
          targetUnitId: action.targetUnitId,
          targetModelId: action.targetModelId,
        },
      };
    }

    case 'SET_COVER':
      if (!state.pendingShoot) return state;
      return {
        ...state,
        pendingShoot: { ...state.pendingShoot, cover: action.cover },
      };

    case 'CONFIRM_COVER':
      if (!state.pendingShoot) return state;
      return { ...state, phase: 'ActShootReactions' };

    case 'ROLL_SHOOT': {
      const ps = state.pendingShoot;
      if (!ps) return state;
      const shooter = findModel(state, ps.shooterUnitId, ps.shooterModelId);
      if (!shooter) return state;
      const extraDice = skillCheckBonusDice(state, shooter);
      const isHard = ps.dusterTarget === 'mobility';
      const reroll = shooterCanRerollFailures(state, shooter);
      const sc = makeSkillCheck({
        skill: shooter.skill,
        cover: ps.cover,
        matchedPlay: state.matchedPlayCover,
        extraDice,
        hard: isHard,
        rerollFailures: reroll,
      });
      const next: GameState = {
        ...state,
        phase: 'ActShootDamage',
        pendingShoot: { ...ps, skillCheck: sc },
      };
      const notes: string[] = [];
      if (extraDice > 0) notes.push(`+${extraDice}D10 from UN Raid Alpha force rule`);
      if (reroll) notes.push('UN 3rd reroll-failures rule applied');
      if (isHard) notes.push('Hard target (Mobility): max 1D10');
      const detail = notes.length > 0 ? notes.join('; ') : undefined;
      return log(
        next,
        `${shooter.name} shoots: ${sc.dice.map((d) => d.value).join(', ')} (Skill ${shooter.skill}+) → ${sc.successes} success${sc.successes === 1 ? '' : 'es'}.`,
        detail,
      );
    }

    case 'DECLARE_REACTION': {
      const ps = state.pendingShoot;
      if (!ps) return state;
      const reactor = findModel(state, action.reactorUnitId, action.reactorModelId);
      if (!reactor || reactor.destroyed || reactor.engaged) return state;
      // mark reactor engaged
      let s = updateModel(state, action.reactorUnitId, action.reactorModelId, (m) => ({
        ...m,
        ready: false,
        engaged: true,
      }));
      let detail: string | undefined;
      let reactionCheck;
      if (action.reaction === 'returnFire' || action.reaction === 'overwatch') {
        const opts = reactionSkillOpts(state, reactor, action.reaction, ps.cover);
        reactionCheck = makeSkillCheck({
          skill: reactor.skill,
          cover: ps.cover,
          matchedPlay: s.matchedPlayCover,
          extraDice: opts.extraDice,
          hard: opts.hard,
        });
        const label = action.reaction === 'overwatch' ? 'Overwatch' : 'Return Fire';
        detail = `${label} roll: ${reactionCheck.dice.map((d) => d.value).join(', ')} → ${reactionCheck.successes} success${reactionCheck.successes === 1 ? '' : 'es'}${opts.notes.length ? ' · ' + opts.notes.join('; ') : ''}.`;
      } else if (action.reaction === 'juke') {
        s = {
          ...s,
          pendingShoot: {
            ...ps,
            cover: ps.cover === 'none' ? 'partial' : ps.cover,
          },
        };
        detail = `Juke: ${reactor.name} now counts as in Cover for this Shooting.`;
      }
      const decls = [
        ...(s.pendingShoot?.reactionsDeclared ?? []),
        {
          reactorUnitId: action.reactorUnitId,
          reactorModelId: action.reactorModelId,
          type: action.reaction,
          resolved: true,
          result: reactionCheck,
        },
      ];
      s = {
        ...s,
        pendingShoot: { ...s.pendingShoot!, reactionsDeclared: decls },
      };
      return log(s, `${reactor.name} declares ${action.reaction}.`, detail);
    }

    case 'SKIP_REACTIONS': {
      if (!state.pendingShoot) return state;
      return { ...state, phase: 'ActShootResolve' };
    }

    case 'ROLL_ARMOR': {
      const ps = state.pendingShoot;
      if (!ps || !ps.skillCheck || !ps.targetUnitId || !ps.targetModelId) return state;
      const shooter = findModel(state, ps.shooterUnitId, ps.shooterModelId);
      const target = findModel(state, ps.targetUnitId, ps.targetModelId);
      if (!shooter || !target) return state;
      const targetUnit = findUnit(state, ps.targetUnitId);
      const targetPlayerId: PlayerId = targetUnit?.ownerId ?? (state.activePlayer === 'P1' ? 'P2' : 'P1');
      const { addedDamage, reducedDamage, notes } = damageModifier(state, shooter, target, targetPlayerId);
      const rawDamage = ps.skillCheck.successes * shooter.weapon.damage + addedDamage;
      const damageIncoming = Math.max(0, rawDamage - reducedDamage);
      const armorBonusDice = armorCheckBonusDice(state, targetPlayerId, targetUnit);
      const ac = makeArmorCheck({
        armorDice: target.armorDice + armorBonusDice,
        threshold: target.armorThreshold,
        damageIncoming,
      });
      const annotations = [
        ...notes,
        ...(armorBonusDice > 0 ? [`Thorax Shields +${armorBonusDice}D10 Armor`] : []),
      ];
      const detail = annotations.length ? annotations.join('; ') : undefined;
      return log(
        {
          ...state,
          pendingShoot: { ...ps, armorCheck: ac, damageDealt: ac.damageThrough },
        },
        `${target.name} rolls Armor (${target.armorDice + armorBonusDice}/${target.armorThreshold}+): ${ac.dice.map((d) => d.value).join(', ')} blocks ${ac.blocked}; ${ac.damageThrough} damage through.`,
        detail,
      );
    }

    case 'APPLY_DAMAGE': {
      const ps = state.pendingShoot;
      if (!ps || !ps.targetUnitId || !ps.targetModelId) return state;
      let next = state;
      // Record this shot for Cross Fire tracking
      next = {
        ...next,
        shotsThisActivation: [
          ...next.shotsThisActivation,
          {
            shooterUnitId: ps.shooterUnitId,
            shooterModelId: ps.shooterModelId,
            targetUnitId: ps.targetUnitId,
            targetModelId: ps.targetModelId,
          },
        ],
      };
      if (ps.damageDealt > 0) {
        const targetingMobility = ps.dusterTarget === 'mobility';
        next = updateModel(next, ps.targetUnitId, ps.targetModelId, (m) => {
          // Duster targeting Mobility track
          if (m.isDuster && targetingMobility && m.mobilityTrack) {
            const mobTaken = (m.mobilityDamage ?? 0) + ps.damageDealt;
            return {
              ...m,
              mobilityDamage: Math.min(mobTaken, m.mobilityTrack),
              // Mobility filling does not destroy the duster, only immobilizes
            };
          }
          if (m.damageTrack === 0) {
            return { ...m, destroyed: true, damageTaken: ps.damageDealt };
          }
          const taken = m.damageTaken + ps.damageDealt;
          const dead = taken >= m.damageTrack;
          return {
            ...m,
            damageTaken: Math.min(taken, m.damageTrack),
            destroyed: dead,
          };
        });
        const target = findModel(next, ps.targetUnitId, ps.targetModelId)!;
        const where = ps.dusterTarget === 'mobility' ? ' to Mobility' : '';
        next = log(
          next,
          target.destroyed
            ? `${target.name} destroyed.`
            : `${target.name} takes ${ps.damageDealt} damage${where}.`,
        );
      } else {
        next = log(next, 'No damage applied.');
      }
      const u = activeUnit(next);
      const nextIdx = next.activeModelIndex + 1;
      if (!u || nextIdx >= u.models.length) {
        return { ...next, phase: 'ActComplete', pendingShoot: null };
      }
      return {
        ...next,
        phase: 'ActActionsChoose',
        pendingShoot: null,
        activeModelIndex: nextIdx,
      };
    }

    case 'NEXT_MODEL': {
      const u = activeUnit(state);
      if (!u) return state;
      const next = state.activeModelIndex + 1;
      if (next >= u.models.length) {
        return { ...state, phase: 'ActComplete' };
      }
      return { ...state, activeModelIndex: next };
    }

    case 'FINISH_ACTIVATION': {
      const u = activeUnit(state);
      if (!u) return state;
      let s = updateUnit(state, u.id, (uu) => ({ ...uu, activated: true }));
      s = log(s, `${u.name} activation complete.`);
      s = { ...s, activeBattleDrill: null, shotsThisActivation: [] };
      const np = nextActivePlayer(s);
      if (!np || allUnitsActivated(s)) {
        return { ...s, phase: 'RoundEnd', activeUnitId: null, activeModelIndex: 0 };
      }
      return {
        ...s,
        phase: 'ExecChooseUnit',
        activePlayer: np,
        activeUnitId: null,
        activeModelIndex: 0,
      };
    }

    case 'CHAIN_ACTIVATION': {
      const u = activeUnit(state);
      if (!u || !state.activePlayer) return state;
      const p = state.players[state.activePlayer];
      if (p.controlPoints < 1) return state;
      let s = updateUnit(state, u.id, (uu) => ({ ...uu, activated: true }));
      s = {
        ...s,
        players: {
          ...s.players,
          [p.id]: { ...p, controlPoints: p.controlPoints - 1 },
        },
        activeBattleDrill: null,
        shotsThisActivation: [],
      };
      s = log(s, `${p.name} chains: spends 1 CP to keep activating.`);
      const anyLeft = s.players[p.id].units.some((uu) => !uu.activated && !unitDestroyed(uu));
      if (!anyLeft) {
        const np = nextActivePlayer(s);
        if (!np) return { ...s, phase: 'RoundEnd', activeUnitId: null };
        return { ...s, phase: 'ExecChooseUnit', activePlayer: np, activeUnitId: null };
      }
      return { ...s, phase: 'ExecChooseUnit', activeUnitId: null, activeModelIndex: 0 };
    }

    case 'INCREMENT_SCORE':
      return {
        ...state,
        scoring: {
          ...state.scoring,
          [action.player]: Math.max(0, state.scoring[action.player] + action.delta),
        },
      };

    case 'TOGGLE_PINNED':
      return updateUnit(state, action.unitId, (u) => ({ ...u, pinned: !u.pinned }));

    case 'TOGGLE_READY':
      return updateModel(state, action.unitId, action.modelId, (m) => ({
        ...m,
        ready: !m.ready,
      }));

    case 'TOGGLE_ENGAGED':
      return updateModel(state, action.unitId, action.modelId, (m) => ({
        ...m,
        engaged: !m.engaged,
      }));

    case 'MANUAL_DAMAGE': {
      return updateModel(state, action.unitId, action.modelId, (m) => {
        if (m.damageTrack === 0) {
          if (action.delta > 0) return { ...m, destroyed: true };
          return { ...m, destroyed: false, damageTaken: 0 };
        }
        const taken = Math.max(0, Math.min(m.damageTrack, m.damageTaken + action.delta));
        return { ...m, damageTaken: taken, destroyed: taken >= m.damageTrack };
      });
    }

    case 'ADJUST_CP': {
      const p = state.players[action.player];
      return {
        ...state,
        players: {
          ...state.players,
          [action.player]: {
            ...p,
            controlPoints: Math.max(0, Math.min(99, p.controlPoints + action.delta)),
          },
        },
      };
    }

    case 'RENAME_PLAYER':
      return {
        ...state,
        players: {
          ...state.players,
          [action.player]: { ...state.players[action.player], name: action.name },
        },
      };

    case 'SELECT_FORCE': {
      const force = getForce(action.forceKey);
      if (!force) return state;
      const units = getDefaultUnits(action.forceKey, action.player);
      return {
        ...state,
        players: {
          ...state.players,
          [action.player]: {
            ...state.players[action.player],
            forceKey: action.forceKey,
            units,
          },
        },
      };
    }

    case 'TOGGLE_UNIT_IN_ROSTER': {
      const p = state.players[action.player];
      if (!p.forceKey) return state;
      const force = getForce(p.forceKey);
      if (!force) return state;
      const existing = p.units.find((u) => u.name === action.unitName);
      let units: Unit[];
      if (existing) {
        units = p.units.filter((u) => u.name !== action.unitName);
      } else {
        const pool = force.buildPool(action.player);
        const template = pool.find((u) => u.name === action.unitName);
        if (!template) return state;
        units = [...p.units, template];
      }
      return {
        ...state,
        players: {
          ...state.players,
          [action.player]: { ...p, units },
        },
      };
    }

    case 'END_GAME': {
      const p1 = state.scoring.P1;
      const p2 = state.scoring.P2;
      const winner: GameState['winner'] = p1 === p2 ? 'draw' : p1 > p2 ? 'P1' : 'P2';
      return { ...state, phase: 'GameOver', winner };
    }

    case 'RESET':
      return newGame(state.players.P1, state.players.P2, state.walkthrough);

    default:
      return state;
  }
}
