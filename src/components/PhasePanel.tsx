import { getForce } from '../engine/forces';
import { PHASES } from '../engine/phases';
import type { Action } from '../engine/reducer';
import { activeUnit } from '../engine/reducer';
import type { GameState, Model } from '../engine/types';
import { AnimatedDie } from './AnimatedDie';
import { ShootResolver } from './ShootResolver';

interface Props {
  state: GameState;
  dispatch: (a: Action) => void;
}

export function PhasePanel({ state, dispatch }: Props) {
  const meta = PHASES[state.phase];
  const step = stepNumber(state.phase);

  const activePlayer = state.activePlayer ? state.players[state.activePlayer] : null;
  const force = activePlayer?.forceKey ? getForce(activePlayer.forceKey) : null;
  const showActivationBanner =
    state.phase.startsWith('Act') && state.activeUnitId != null && force;

  return (
    <div className="panel accent phase-card">
      <div className="step-row">
        {step && <span className="step-num">{step}</span>}
        <span>{phaseGroup(state.phase)}</span>
      </div>
      <div className="title">{meta.title}</div>
      <div className="short">{meta.short}</div>

      {showActivationBanner && (
        <ActivationBanner state={state} />
      )}

      {state.walkthrough && (
        <div className="walkthrough">
          {meta.walkthrough}
          {meta.ref && <span className="ref">{meta.ref}</span>}
        </div>
      )}

      <PhaseControls state={state} dispatch={dispatch} />
    </div>
  );
}

function ActivationBanner({ state }: { state: GameState }) {
  const pid = state.activePlayer!;
  const force = getForce(state.players[pid].forceKey!)!;
  return (
    <div className="activation-banner" style={{ ['--force-color' as string]: force.color }}>
      {state.activeBattleDrill && (
        <div className="banner-row">
          <span className="banner-pill banner-pill-drill">DRILL</span>
          <strong>{state.activeBattleDrill}</strong>
          <span className="muted" style={{ fontSize: 11 }}>
            {force.battleDrills.find((d) => d.name === state.activeBattleDrill)?.text}
          </span>
        </div>
      )}
      <div className="banner-row">
        <span className="banner-pill banner-pill-rule">RULE</span>
        <span className="muted" style={{ fontSize: 12 }}>{force.forceRule}</span>
      </div>
    </div>
  );
}

function phaseGroup(phase: GameState['phase']): string {
  if (phase.startsWith('Ops')) return 'Operations';
  if (phase.startsWith('Exec')) return 'Execution';
  if (phase.startsWith('ActShoot')) return 'Action · Shoot';
  if (phase.startsWith('Act')) return 'Activation';
  if (phase === 'RoundEnd') return 'Round Over';
  if (phase === 'GameOver') return 'Game Over';
  return 'Setup';
}

function stepNumber(phase: GameState['phase']): number | null {
  switch (phase) {
    case 'OpsPickup': return 1;
    case 'OpsInitiative': return 2;
    case 'ExecChooseUnit': return 1;
    case 'ActBattleDrill': return 1;
    case 'ActReposition': return 2;
    case 'ActLeanOut': return 3;
    case 'ActActionsChoose': return 4;
    case 'ActComplete': return 5;
    default: return null;
  }
}

function PhaseControls({ state, dispatch }: Props) {
  switch (state.phase) {
    case 'OpsPickup':
      return (
        <div className="actions-row">
          <button className="primary" onClick={() => dispatch({ type: 'PICKUP_DONE' })}>
            Markers cleared →
          </button>
        </div>
      );

    case 'OpsInitiative':
      return <InitiativeControls state={state} dispatch={dispatch} />;

    case 'ExecChooseUnit':
      return <ChooseUnitControls state={state} dispatch={dispatch} />;

    case 'ActBattleDrill':
      return <BattleDrillPicker state={state} dispatch={dispatch} />;

    case 'ActReposition':
      return (
        <div className="actions-row">
          <button className="primary" onClick={() => dispatch({ type: 'REPOSITION_DONE' })}>
            Repositioning done →
          </button>
        </div>
      );

    case 'ActLeanOut':
      return (
        <div className="actions-row">
          <button className="primary" onClick={() => dispatch({ type: 'LEAN_OUT_DONE' })}>
            Lean Out resolved →
          </button>
        </div>
      );

    case 'ActActionsChoose':
      return <ActionsChooseControls state={state} dispatch={dispatch} />;

    case 'ActShootPickTarget':
    case 'ActShootCover':
    case 'ActShootResolve':
    case 'ActShootReactions':
    case 'ActShootDamage':
      return <ShootResolver state={state} dispatch={dispatch} />;

    case 'ActDataAttack':
      return <DataAttackResolver state={state} dispatch={dispatch} />;

    case 'ActComplete':
      return (
        <div className="actions-row">
          <button className="primary" onClick={() => dispatch({ type: 'FINISH_ACTIVATION' })}>
            End Activation →
          </button>
          <button
            onClick={() => dispatch({ type: 'CHAIN_ACTIVATION' })}
            disabled={state.players[state.activePlayer!].controlPoints < 1}
          >
            Chain (spend 1 CP)
          </button>
        </div>
      );

    case 'RoundEnd':
      return (
        <div className="actions-row">
          {state.round < state.maxRounds ? (
            <button className="primary" onClick={() => dispatch({ type: 'BEGIN_ROUND' })}>
              Begin Round {state.round + 1} →
            </button>
          ) : (
            <button className="primary" onClick={() => dispatch({ type: 'END_GAME' })}>
              End Game · Tally
            </button>
          )}
          <button onClick={() => dispatch({ type: 'END_GAME' })}>End Game Early</button>
        </div>
      );

    case 'GameOver':
      return (
        <div className="section">
          <h3>
            {state.winner === 'draw'
              ? 'Draw.'
              : `${state.players[state.winner as 'P1' | 'P2'].name} wins!`}
          </h3>
          <div className="muted">
            Final score — {state.players.P1.name}: {state.scoring.P1} · {state.players.P2.name}: {state.scoring.P2}
          </div>
          <div className="actions-row">
            <button className="primary" onClick={() => dispatch({ type: 'RESET' })}>
              New Game
            </button>
          </div>
        </div>
      );

    default:
      return null;
  }
}

function InitiativeControls({ state, dispatch }: Props) {
  const { p1Roll, p2Roll, winner, extraDie, rolledAt } = state.initiative;
  if (winner == null) {
    return (
      <div className="section">
        <div className="row">
          <button className="primary" onClick={() => dispatch({ type: 'ROLL_INITIATIVE' })}>
            Roll Initiative
          </button>
          <button
            onClick={() => dispatch({ type: 'ROLL_INITIATIVE', p1Extra: true })}
            disabled={state.players.P1.controlPoints < 1}
          >
            +1D10 for {state.players.P1.name} (1 CP)
          </button>
          <button
            onClick={() => dispatch({ type: 'ROLL_INITIATIVE', p2Extra: true })}
            disabled={state.players.P2.controlPoints < 1}
          >
            +1D10 for {state.players.P2.name} (1 CP)
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="section">
      <div className="row" style={{ fontSize: 18 }}>
        <AnimatedDie
          key={`init-p1-${rolledAt}`}
          die={{ value: p1Roll!, isAce: false, isSuccess: winner === 'P1' }}
          forceVariant={winner === 'P1' ? 'hit' : 'miss'}
        />
        <span className="muted">vs</span>
        <AnimatedDie
          key={`init-p2-${rolledAt}`}
          die={{ value: p2Roll!, isAce: false, isSuccess: winner === 'P2' }}
          delayMs={80}
          forceVariant={winner === 'P2' ? 'hit' : 'miss'}
        />
        {extraDie && <span className="muted">(+D10 for {state.players[extraDie.player].name}: {extraDie.value})</span>}
      </div>
      <div className="success">{state.players[winner].name} has Initiative.</div>
      <div className="actions-row">
        <button onClick={() => dispatch({ type: 'ROLL_INITIATIVE' })}>Reroll</button>
        <button className="primary" onClick={() => dispatch({ type: 'CONFIRM_INITIATIVE' })}>
          Continue →
        </button>
      </div>
    </div>
  );
}

function BattleDrillPicker({ state, dispatch }: Props) {
  const pid = state.activePlayer;
  if (!pid) return null;
  const player = state.players[pid];
  const force = player.forceKey ? getForce(player.forceKey) : undefined;
  const drills = force?.battleDrills ?? [];

  if (drills.length === 0) {
    return (
      <div className="actions-row">
        <span className="muted">{force ? `${force.name} has no Battle Drills.` : 'No force selected.'}</span>
        <button className="primary" onClick={() => dispatch({ type: 'BATTLE_DRILL_SKIP' })}>
          Continue →
        </button>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="muted" style={{ fontSize: 12 }}>
        Spend 1 CP to activate one Battle Drill for this Unit's Activation (or skip).
      </div>
      <div className="drill-list">
        {drills.map((d) => (
          <button
            key={d.name}
            className="drill-pick"
            disabled={player.controlPoints < 1}
            onClick={() => dispatch({ type: 'SELECT_BATTLE_DRILL', drillName: d.name })}
          >
            <div className="drill-pick-head">
              <strong>{d.name}</strong>
              <span className="muted" style={{ fontSize: 11 }}>1 CP</span>
            </div>
            <div className="muted" style={{ fontSize: 12, lineHeight: 1.4 }}>{d.text}</div>
            <DrillEffectChip name={d.name} />
          </button>
        ))}
      </div>
      <div className="actions-row">
        <button className="primary" onClick={() => dispatch({ type: 'BATTLE_DRILL_SKIP' })}>
          Skip — no Drill
        </button>
      </div>
    </div>
  );
}

function DrillEffectChip({ name }: { name: string }) {
  const auto = AUTO_APPLIED_DRILLS[name];
  if (!auto) {
    return <span className="drill-effect drill-effect-manual">Apply at table</span>;
  }
  return <span className="drill-effect drill-effect-auto">{auto}</span>;
}

const AUTO_APPLIED_DRILLS: Record<string, string> = {
  'Thorax Shields': 'Engine: +1D10 Armor for this Unit\'s Activation',
  'Cross Fire': 'Engine: +1 Damage when 2+ Models target same Enemy',
};

function ChooseUnitControls({ state, dispatch }: Props) {
  const pid = state.activePlayer;
  if (!pid) return null;
  const units = state.players[pid].units.filter(
    (u) => !u.activated && u.models.some((m) => !m.destroyed),
  );
  if (units.length === 0) {
    return <div className="muted">No Units left — finishing round.</div>;
  }
  return (
    <div className="section">
      <div className="muted">{state.players[pid].name}, pick a Unit to Activate:</div>
      <div className="modelpicker">
        {units.map((u) => (
          <div
            key={u.id}
            className="candidate"
            onClick={() => dispatch({ type: 'CHOOSE_UNIT', unitId: u.id })}
          >
            <div>
              <strong>{u.name}</strong>{' '}
              {u.pinned && <span className="tag pin">Pinned</span>}
            </div>
            <div className="meta">
              {u.models.filter((m) => !m.destroyed).length} live · {u.models[0]?.weapon.name ?? '—'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActionsChooseControls({ state, dispatch }: Props) {
  const u = activeUnit(state);
  if (!u) return null;
  const model = u.models[state.activeModelIndex];
  if (!model) {
    return (
      <div className="actions-row">
        <button className="primary" onClick={() => dispatch({ type: 'FINISH_ACTIVATION' })}>
          All Models done →
        </button>
      </div>
    );
  }
  if (model.destroyed) {
    return (
      <div className="section">
        <div className="muted">{model.name} is destroyed. Skipping.</div>
        <button className="primary" onClick={() => dispatch({ type: 'NEXT_MODEL' })}>
          Next Model →
        </button>
      </div>
    );
  }
  if (model.engaged) {
    return (
      <div className="section">
        <div className="muted">{model.name} is Engaged — can't make an Action this turn.</div>
        <button className="primary" onClick={() => dispatch({ type: 'NEXT_MODEL' })}>
          Next Model →
        </button>
      </div>
    );
  }
  const canDataAttack = modelCanDataAttack(state, model);
  return (
    <div className="section">
      <div className="muted">
        Resolve <strong>{model.name}</strong> · {state.activeModelIndex + 1} of {u.models.length}
      </div>
      <div className="actions-row">
        <button
          className="primary"
          onClick={() => dispatch({ type: 'CHOOSE_ACTION', modelId: model.id, choice: 'shoot' })}
        >
          Shoot ({model.weapon.name})
        </button>
        <button onClick={() => {
          dispatch({ type: 'CHOOSE_ACTION', modelId: model.id, choice: 'ready' });
          dispatch({ type: 'NEXT_MODEL' });
        }}>
          Ready
        </button>
        <button onClick={() => {
          dispatch({ type: 'CHOOSE_ACTION', modelId: model.id, choice: 'sprint' });
          dispatch({ type: 'NEXT_MODEL' });
        }}>
          Sprint
        </button>
        {canDataAttack && (
          <button
            onClick={() => dispatch({ type: 'START_DATA_ATTACK', modelId: model.id })}
          >
            Data Attack
          </button>
        )}
        <button className="ghost" onClick={() => dispatch({ type: 'NEXT_MODEL' })}>
          Skip
        </button>
      </div>
    </div>
  );
}

function modelCanDataAttack(state: GameState, model: Model): boolean {
  // A model with a Data Spike or Data Knife always can.
  if (model.weapon.keywords.some((k) => /Data Knife/i.test(k))) return true;
  // Boone Force Rule: once per round, one non-AI/Powered Infantry Model in TF Boone may.
  const pid = state.activePlayer;
  if (!pid) return false;
  if (state.players[pid].forceKey !== 'tf-boone') return false;
  if (state.dataAttackUsedThisRound[pid]) return false;
  if (!model.isInfantry) return false;
  if ((model.notes ?? '').match(/\bAI\b/i)) return false;
  if ((model.notes ?? '').match(/Powered/i)) return false;
  return true;
}

function DataAttackResolver({ state, dispatch }: Props) {
  const pda = state.pendingDataAttack;
  if (!pda) return null;
  const allUnits = [...state.players.P1.units, ...state.players.P2.units];
  const enemyPid = state.activePlayer === 'P1' ? 'P2' : 'P1';
  if (!pda.skillCheck) {
    return (
      <div className="section">
        <div className="muted">Pick the Data Attack effect:</div>
        <div className="actions-row">
          <button
            className={pda.intent === 'pin' ? 'primary' : ''}
            onClick={() => dispatch({ type: 'SET_DATA_INTENT', intent: 'pin' })}
          >
            Pin an Enemy Unit
          </button>
          <button
            className={pda.intent === 'unpin' ? 'primary' : ''}
            onClick={() => dispatch({ type: 'SET_DATA_INTENT', intent: 'unpin' })}
          >
            Unpin a Friendly Unit
          </button>
        </div>
        {pda.intent && (
          <>
            <div className="muted">Pick target Unit:</div>
            <div className="modelpicker">
              {allUnits
                .filter((u) => {
                  if (pda.intent === 'pin') return u.ownerId === enemyPid;
                  return u.ownerId === state.activePlayer && u.pinned;
                })
                .map((u) => (
                  <div
                    key={u.id}
                    className={`candidate ${pda.targetUnitId === u.id ? 'selected' : ''}`}
                    onClick={() => dispatch({ type: 'SET_DATA_TARGET', unitId: u.id })}
                    style={pda.targetUnitId === u.id ? { borderColor: 'var(--accent)' } : {}}
                  >
                    <strong>{u.name}</strong>
                    <span className="meta">
                      {u.pinned ? 'Pinned' : ''}
                    </span>
                  </div>
                ))}
            </div>
          </>
        )}
        <div className="actions-row">
          <button
            className="primary"
            disabled={!pda.intent || !pda.targetUnitId}
            onClick={() => dispatch({ type: 'ROLL_DATA_ATTACK' })}
          >
            Roll Skill Check
          </button>
          <button className="ghost" onClick={() => dispatch({ type: 'CANCEL_DATA_ATTACK' })}>
            Cancel
          </button>
        </div>
      </div>
    );
  }
  const sc = pda.skillCheck;
  return (
    <div className="section">
      <div className="row">
        <span className="muted">Result:</span>
        <div className="dice-row">
          {sc.dice.map((d, i) => (
            <div key={i} className={`die ${d.isAce ? 'ace' : d.isSuccess ? 'hit' : 'miss'}`}>
              {d.value}
            </div>
          ))}
        </div>
        <span className={sc.passed ? 'success' : 'fail'}>
          {sc.successes} success{sc.successes === 1 ? '' : 'es'}
        </span>
      </div>
      <div className="muted" style={{ fontSize: 12 }}>
        {sc.passed
          ? pda.intent === 'pin'
            ? 'PASSED — target Enemy Unit gains a Pinned Marker.'
            : 'PASSED — Pinned Marker removed from target friendly Unit.'
          : 'FAILED — no effect.'}
      </div>
      <div className="actions-row">
        <button className="primary" onClick={() => dispatch({ type: 'APPLY_DATA_ATTACK' })}>
          Continue →
        </button>
      </div>
    </div>
  );
}
