import { describe, expect, it, vi } from 'vitest';
import { reducer, newGame, newPlayer } from './reducer';
import { getDefaultUnits } from './forces';
import { makeSampleGame } from './sample';
import type { Action } from './reducer';

function step(state = makeSampleGame(false), actions: Action[]) {
  return actions.reduce((s, a) => reducer(s, a), state);
}

describe('reducer end-to-end', () => {
  it('starts a game and advances through Operations into ExecChooseUnit', () => {
    // mock Math.random so P1 wins initiative
    let i = 0;
    const vals = [9, 1];
    vi.spyOn(Math, 'random').mockImplementation(() => (vals[i++ % vals.length] - 1) / 10 + 0.0001);

    const s = step(undefined, [
      { type: 'START_GAME' },
      { type: 'PICKUP_DONE' },
      { type: 'ROLL_INITIATIVE' },
      { type: 'CONFIRM_INITIATIVE' },
    ]);
    expect(s.phase).toBe('ExecChooseUnit');
    expect(s.activePlayer).toBe('P1');
    vi.restoreAllMocks();
  });

  it('walks an activation: choose unit → battle drill skip → reposition → lean out → actions', () => {
    let i = 0;
    const vals = [9, 1];
    vi.spyOn(Math, 'random').mockImplementation(() => (vals[i++ % vals.length] - 1) / 10 + 0.0001);

    const s0 = step(undefined, [
      { type: 'START_GAME' },
      { type: 'PICKUP_DONE' },
      { type: 'ROLL_INITIATIVE' },
      { type: 'CONFIRM_INITIATIVE' },
    ]);
    const unitId = s0.players.P1.units[0].id;
    const s1 = step(s0, [
      { type: 'CHOOSE_UNIT', unitId },
      { type: 'BATTLE_DRILL_SKIP' },
      { type: 'REPOSITION_DONE' },
      { type: 'LEAN_OUT_DONE' },
    ]);
    expect(s1.phase).toBe('ActActionsChoose');
    expect(s1.activeUnitId).toBe(unitId);
    expect(s1.activeModelIndex).toBe(0);
    vi.restoreAllMocks();
  });

  it('shoots and applies damage end-to-end', () => {
    let i = 0;
    // sequence used by tests below:
    //  - initiative: [9, 1] (P1 wins)
    //  - shoot skill check 3D10 (no cover, base 2 + 1): [10, 8, 2]  -> ace + hit + miss = 3 successes
    //  - armor check 1D10 vs 6+: [1] -> 0 blocks -> 3 damage through
    const vals = [9, 1, 10, 8, 2, 1];
    vi.spyOn(Math, 'random').mockImplementation(() => (vals[i++ % vals.length] - 1) / 10 + 0.0001);

    const s0 = step(undefined, [
      { type: 'START_GAME' },
      { type: 'PICKUP_DONE' },
      { type: 'ROLL_INITIATIVE' },
      { type: 'CONFIRM_INITIATIVE' },
    ]);
    const shooterUnit = s0.players.P1.units[0];
    const shooter = shooterUnit.models[0];
    const targetUnit = s0.players.P2.units[0];
    const target = targetUnit.models[0];

    const s = step(s0, [
      { type: 'CHOOSE_UNIT', unitId: shooterUnit.id },
      { type: 'BATTLE_DRILL_SKIP' },
      { type: 'REPOSITION_DONE' },
      { type: 'LEAN_OUT_DONE' },
      { type: 'CHOOSE_ACTION', modelId: shooter.id, choice: 'shoot' },
      { type: 'PICK_TARGET', targetUnitId: targetUnit.id, targetModelId: target.id },
      { type: 'SET_COVER', cover: 'none' },
      { type: 'CONFIRM_COVER' },
      { type: 'SKIP_REACTIONS' },
      { type: 'ROLL_SHOOT' },
      { type: 'ROLL_ARMOR' },
      { type: 'APPLY_DAMAGE' },
    ]);
    // target should be destroyed (no damage track)
    const updatedTarget = s.players.P2.units[0].models.find((m) => m.id === target.id)!;
    expect(updatedTarget.destroyed).toBe(true);
    expect(s.phase).toBe('ActActionsChoose');
    expect(s.activeModelIndex).toBe(1);
    vi.restoreAllMocks();
  });

  it('Thorax Shields gives the active Manticor unit +1D10 armor when shot at (e.g. Return Fire)', () => {
    // Build a synthetic state where the active Manticor unit is the *target* of an incoming shot.
    // This is the situation during a Return Fire reaction against the active shooter.
    let i = 0;
    const vals = [4, 4]; // armor dice rolls (any values)
    vi.spyOn(Math, 'random').mockImplementation(() => (vals[i++ % vals.length] - 1) / 10 + 0.0001);

    const p1 = newPlayer('P1', 'P1', getDefaultUnits('manticor-borz', 'P1'));
    p1.forceKey = 'manticor-borz';
    const p2 = newPlayer('P2', 'P2', getDefaultUnits('un-3rd', 'P2'));
    p2.forceKey = 'un-3rd';
    const fresh = newGame(p1, p2, false);

    // Pre-position: P1 is the active player with their Bratva unit selected, drill = Thorax Shields.
    // We construct the pendingShoot to model: P1 (active) is being shot by a P2 unit (Return Fire-style).
    const activeUnit = p1.units.find((u) => u.name === 'Manticor Bratva Team')!;
    const enemyShooterUnit = p2.units[0];
    const synthState = {
      ...fresh,
      phase: 'ActShootDamage' as const,
      activePlayer: 'P1' as const,
      activeUnitId: activeUnit.id,
      activeBattleDrill: 'Thorax Shields',
      pendingShoot: {
        shooterUnitId: enemyShooterUnit.id,
        shooterModelId: enemyShooterUnit.models[0].id,
        targetUnitId: activeUnit.id,
        targetModelId: activeUnit.models[0].id,
        cover: 'none' as const,
        damageDealt: 0,
        reactionsDeclared: [],
        skillCheck: {
          diceRolled: 3,
          skill: 6,
          dice: [
            { value: 6, isAce: false, isSuccess: true },
            { value: 6, isAce: false, isSuccess: true },
            { value: 1, isAce: false, isSuccess: false },
          ],
          successes: 2,
          passed: true,
          rolledAt: 1,
        },
      },
    };

    const armorState = reducer(synthState, { type: 'ROLL_ARMOR' });
    // Bratva has armorDice 1, Thorax adds +1 → 2D10.
    expect(armorState.pendingShoot?.armorCheck?.diceRolled).toBe(2);
    vi.restoreAllMocks();
  });

  it('Smoke-placing battle drill adds a Smoke Token; dissipation rolls remove or convert it', () => {
    // values: init 9,1; one smoke dissipation roll = 2 (becomes light)
    let i = 0;
    const vals = [9, 1, 2];
    vi.spyOn(Math, 'random').mockImplementation(() => (vals[i++ % vals.length] - 1) / 10 + 0.0001);

    const p1 = newPlayer('P1', 'P1', getDefaultUnits('manticor-borz', 'P1'));
    p1.forceKey = 'manticor-borz';
    const p2 = newPlayer('P2', 'P2', getDefaultUnits('manticor-borz', 'P2'));
    p2.forceKey = 'manticor-borz';
    const fresh = newGame(p1, p2, false);
    let s = step(fresh, [
      { type: 'START_GAME' },
      { type: 'PICKUP_DONE' },
      { type: 'ROLL_INITIATIVE' },
      { type: 'CONFIRM_INITIATIVE' },
    ]);
    const unitId = s.players[s.activePlayer!].units[0].id;
    s = step(s, [
      { type: 'CHOOSE_UNIT', unitId },
      { type: 'SELECT_BATTLE_DRILL', drillName: 'Targeting Smoke' },
    ]);
    expect(s.smokeTokens.length).toBe(1);
    expect(s.smokeTokens[0].light).toBe(false);
    expect(s.smokeTokens[0].source).toBe('Targeting Smoke');

    // Force a round end → PICKUP_DONE runs dissipation
    s = { ...s, phase: 'OpsPickup' };
    s = reducer(s, { type: 'PICKUP_DONE' });
    // roll was 2 (< 6) → token becomes light
    expect(s.smokeTokens.length).toBe(1);
    expect(s.smokeTokens[0].light).toBe(true);

    // Next pickup → light tokens auto-removed
    s = { ...s, phase: 'OpsPickup' };
    s = reducer(s, { type: 'PICKUP_DONE' });
    expect(s.smokeTokens.length).toBe(0);
    vi.restoreAllMocks();
  });

  it('UN 3rd Force Rule rerolls failed shots when shooter declares Base-to-Base', () => {
    // Initial roll has failures we expect to be rerolled
    let i = 0;
    // init 9,1; skill check 3D10 (no cover, +1): all initial rolls miss (4,4,4) → rerolled
    //   reroll values: 9,9,9 → 3 hits
    const vals = [9, 1, 4, 4, 4, 9, 9, 9];
    vi.spyOn(Math, 'random').mockImplementation(() => (vals[i++ % vals.length] - 1) / 10 + 0.0001);

    const p1 = newPlayer('P1', 'P1', getDefaultUnits('un-3rd', 'P1'));
    p1.forceKey = 'un-3rd';
    const p2 = newPlayer('P2', 'P2', getDefaultUnits('un-3rd', 'P2'));
    p2.forceKey = 'un-3rd';
    const fresh = newGame(p1, p2, false);
    const s0 = step(fresh, [
      { type: 'START_GAME' },
      { type: 'PICKUP_DONE' },
      { type: 'ROLL_INITIATIVE' },
      { type: 'CONFIRM_INITIATIVE' },
    ]);
    const shooterUnit = s0.players[s0.activePlayer!].units.find((u) => u.name === 'UN Reserve Fireteam')!;
    const targetUnit = s0.players[s0.activePlayer === 'P1' ? 'P2' : 'P1'].units[0];

    const s = step(s0, [
      { type: 'CHOOSE_UNIT', unitId: shooterUnit.id },
      { type: 'BATTLE_DRILL_SKIP' },
      { type: 'REPOSITION_DONE' },
      { type: 'LEAN_OUT_DONE' },
      { type: 'CHOOSE_ACTION', modelId: shooterUnit.models[0].id, choice: 'shoot' },
      { type: 'PICK_TARGET', targetUnitId: targetUnit.id, targetModelId: targetUnit.models[0].id },
      { type: 'SET_COVER', cover: 'none' },
      { type: 'SET_B2B', b2b: true },
      { type: 'CONFIRM_COVER' },
      { type: 'SKIP_REACTIONS' },
      { type: 'ROLL_SHOOT' },
    ]);
    // Shooter skill is 7+ (Reserve Trooper); initial 4s all fail; rerolls 9s all succeed → 3 successes
    expect(s.pendingShoot?.skillCheck?.successes).toBe(3);
    vi.restoreAllMocks();
  });

  it('Boone Data Attack force rule allows once-per-round Pin', () => {
    let i = 0;
    // init 9,1; data attack skill check: 9,9 → 2 successes
    const vals = [9, 1, 9, 9];
    vi.spyOn(Math, 'random').mockImplementation(() => (vals[i++ % vals.length] - 1) / 10 + 0.0001);

    const p1 = newPlayer('P1', 'P1', getDefaultUnits('tf-boone', 'P1'));
    p1.forceKey = 'tf-boone';
    const p2 = newPlayer('P2', 'P2', getDefaultUnits('tf-boone', 'P2'));
    p2.forceKey = 'tf-boone';
    const fresh = newGame(p1, p2, false);
    const s0 = step(fresh, [
      { type: 'START_GAME' },
      { type: 'PICKUP_DONE' },
      { type: 'ROLL_INITIATIVE' },
      { type: 'CONFIRM_INITIATIVE' },
    ]);
    const activePid = s0.activePlayer!;
    const enemyPid = activePid === 'P1' ? 'P2' : 'P1';
    const shooterUnit = s0.players[activePid].units.find((u) => u.name === 'Boone Recon Team')!;
    const pathfinder = shooterUnit.models.find((m) => m.name === 'Pathfinder')!;
    const enemyUnit = s0.players[enemyPid].units[0];

    const s = step(s0, [
      { type: 'CHOOSE_UNIT', unitId: shooterUnit.id },
      { type: 'BATTLE_DRILL_SKIP' },
      { type: 'REPOSITION_DONE' },
      { type: 'LEAN_OUT_DONE' },
      { type: 'START_DATA_ATTACK', modelId: pathfinder.id },
      { type: 'SET_DATA_INTENT', intent: 'pin' },
      { type: 'SET_DATA_TARGET', unitId: enemyUnit.id },
      { type: 'ROLL_DATA_ATTACK' },
      { type: 'APPLY_DATA_ATTACK' },
    ]);
    const pinnedTarget = s.players[enemyPid].units.find((u) => u.id === enemyUnit.id)!;
    expect(pinnedTarget.pinned).toBe(true);
    expect(s.dataAttackUsedThisRound[activePid]).toBe(true);
    vi.restoreAllMocks();
  });

  it('Overwhelming Fire caps Return Fire by Cyclic models at 1D10', () => {
    let i = 0;
    // init 9,1; reaction skill check 1D10 (capped from 3D10): 6 → 1 success
    const vals = [9, 1, 6];
    vi.spyOn(Math, 'random').mockImplementation(() => (vals[i++ % vals.length] - 1) / 10 + 0.0001);

    const p1 = newPlayer('P1', 'P1', getDefaultUnits('tf-boone', 'P1'));
    p1.forceKey = 'tf-boone';
    const p2 = newPlayer('P2', 'P2', getDefaultUnits('tf-boone', 'P2'));
    p2.forceKey = 'tf-boone';
    const fresh = newGame(p1, p2, false);
    const s0 = step(fresh, [
      { type: 'START_GAME' },
      { type: 'PICKUP_DONE' },
      { type: 'ROLL_INITIATIVE' },
      { type: 'CONFIRM_INITIATIVE' },
    ]);
    const activeUnitId = s0.players[s0.activePlayer!].units.find((u) => u.name === 'Boone Recon Team')!.id;
    const enemyPid = s0.activePlayer === 'P1' ? 'P2' : 'P1';
    const enemyUnit = s0.players[enemyPid].units.find((u) => u.name === 'Boone Recon Team')!;
    // Find a cyclic reactor — SAW Gunner has LMG with Cyclic
    const cyclicReactor = enemyUnit.models.find((m) => m.weapon.keywords.includes('Cyclic'))!;

    let s = step(s0, [
      { type: 'CHOOSE_UNIT', unitId: activeUnitId },
      { type: 'SELECT_BATTLE_DRILL', drillName: 'Overwhelming Fire' },
      { type: 'REPOSITION_DONE' },
      { type: 'LEAN_OUT_DONE' },
    ]);
    // Construct a pending shoot to set up the return-fire scenario
    s = {
      ...s,
      phase: 'ActShootReactions',
      pendingShoot: {
        shooterUnitId: activeUnitId,
        shooterModelId: s.players[s.activePlayer!].units.find((u) => u.id === activeUnitId)!.models[0].id,
        targetUnitId: enemyUnit.id,
        targetModelId: enemyUnit.models[0].id,
        cover: 'none',
        damageDealt: 0,
        reactionsDeclared: [],
      },
    };
    s = reducer(s, {
      type: 'DECLARE_REACTION',
      reactorUnitId: enemyUnit.id,
      reactorModelId: cyclicReactor.id,
      reaction: 'returnFire',
    });
    const reaction = s.pendingShoot!.reactionsDeclared[0];
    expect(reaction.result?.diceRolled).toBe(1); // Overwhelming Fire cap
    vi.restoreAllMocks();
  });

  it('UN Raid Force Alpha rule gives UTG units +1D10 on Skill Check', () => {
    let i = 0;
    const vals = [9, 1, 6, 6, 6, 6]; // skill check rolls
    vi.spyOn(Math, 'random').mockImplementation(() => (vals[i++ % vals.length] - 1) / 10 + 0.0001);

    const p1 = newPlayer('P1', 'P1', getDefaultUnits('un-raid-alpha', 'P1'));
    p1.forceKey = 'un-raid-alpha';
    const p2 = newPlayer('P2', 'P2', getDefaultUnits('un-raid-alpha', 'P2'));
    p2.forceKey = 'un-raid-alpha';
    const fresh = newGame(p1, p2, false);
    const s0 = step(fresh, [
      { type: 'START_GAME' },
      { type: 'PICKUP_DONE' },
      { type: 'ROLL_INITIATIVE' },
      { type: 'CONFIRM_INITIATIVE' },
    ]);
    const shooterUnit = s0.players[s0.activePlayer!].units.find((u) => u.name === 'UN UTG Assaulters')!;
    const targetUnit = s0.players[s0.activePlayer === 'P1' ? 'P2' : 'P1'].units.find((u) => u.name === 'UN UTG Assaulters')!;

    const s = step(s0, [
      { type: 'CHOOSE_UNIT', unitId: shooterUnit.id },
      { type: 'BATTLE_DRILL_SKIP' },
      { type: 'REPOSITION_DONE' },
      { type: 'LEAN_OUT_DONE' },
      { type: 'CHOOSE_ACTION', modelId: shooterUnit.models[0].id, choice: 'shoot' },
      { type: 'PICK_TARGET', targetUnitId: targetUnit.id, targetModelId: targetUnit.models[0].id },
      { type: 'SET_COVER', cover: 'none' },
      { type: 'CONFIRM_COVER' },
      { type: 'SKIP_REACTIONS' },
      { type: 'ROLL_SHOOT' },
    ]);
    // No cover → 3D10 base. UN Raid Force Alpha rule adds +1D10 for UTG → 4D10.
    expect(s.pendingShoot?.skillCheck?.diceRolled).toBe(4);
    vi.restoreAllMocks();
  });
});
