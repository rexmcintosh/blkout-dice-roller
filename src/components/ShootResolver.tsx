import type { Action } from '../engine/reducer';
import { findModel } from '../engine/reducer';
import type { CoverState, GameState, PlayerId } from '../engine/types';
import { AnimatedDie } from './AnimatedDie';

function shooterCanDeclareB2B(state: GameState): boolean {
  const pid = state.activePlayer;
  if (!pid) return false;
  if (state.players[pid].forceKey !== 'un-3rd') return false;
  const ps = state.pendingShoot;
  if (!ps) return false;
  const shooter = findModel(state, ps.shooterUnitId, ps.shooterModelId);
  if (!shooter || !shooter.isInfantry) return false;
  if ((shooter.notes ?? '').match(/\bAI\b/)) return false;
  return true;
}

interface Props {
  state: GameState;
  dispatch: (a: Action) => void;
}

export function ShootResolver({ state, dispatch }: Props) {
  const ps = state.pendingShoot;
  if (!ps) return null;
  const shooter = findModel(state, ps.shooterUnitId, ps.shooterModelId);
  if (!shooter) return null;

  if (state.phase === 'ActShootPickTarget') {
    return <PickTarget state={state} dispatch={dispatch} />;
  }
  if (state.phase === 'ActShootCover') {
    return <PickCover state={state} dispatch={dispatch} />;
  }
  if (state.phase === 'ActShootReactions') {
    return <ReactionStep state={state} dispatch={dispatch} />;
  }
  if (state.phase === 'ActShootResolve') {
    return (
      <div className="section">
        <div className="muted">
          Cover: <strong>{ps.cover}</strong>. Reactions declared: {ps.reactionsDeclared.length}.
        </div>
        <div className="actions-row">
          <button className="primary" onClick={() => dispatch({ type: 'ROLL_SHOOT' })}>
            Roll Skill Check ({diceCountForCover(ps.cover, state.matchedPlayCover)}D10, Skill {shooter.skill}+)
          </button>
        </div>
      </div>
    );
  }
  if (state.phase === 'ActShootDamage') {
    return <DamageStep state={state} dispatch={dispatch} />;
  }
  return null;
}

function diceCountForCover(cover: CoverState, matched: boolean): number {
  if (!matched) return cover === 'none' ? 3 : 1;
  if (cover === 'none') return 3;
  if (cover === 'partial') return 2;
  return 1;
}

function PickTarget({ state, dispatch }: Props) {
  const ps = state.pendingShoot!;
  const shooter = findModel(state, ps.shooterUnitId, ps.shooterModelId)!;
  const enemyId: PlayerId = shooter.weapon ? otherPlayer(state, shooter.id) : 'P2';
  const enemyUnits = state.players[enemyId].units.filter((u) =>
    u.models.some((m) => !m.destroyed),
  );
  return (
    <div className="section">
      <div className="muted">
        {shooter.name} ({shooter.weapon.name}, R{shooter.weapon.range}", Dmg {shooter.weapon.damage})
        targets:
      </div>
      <div className="modelpicker">
        {enemyUnits.flatMap((u) =>
          u.models
            .filter((m) => !m.destroyed)
            .map((m) => (
              <div
                key={m.id}
                className="candidate"
                onClick={() =>
                  dispatch({ type: 'PICK_TARGET', targetUnitId: u.id, targetModelId: m.id })
                }
              >
                <div>
                  <strong>{m.name}</strong>{' '}
                  <span className="meta">in {u.name}</span>
                </div>
                <div className="meta">
                  Sk {m.skill}+ · Armor {m.armorDice}/{m.armorThreshold}+
                  {m.damageTrack > 0 && ` · DT ${m.damageTaken}/${m.damageTrack}`}
                </div>
              </div>
            )),
        )}
      </div>
    </div>
  );
}

function otherPlayer(state: GameState, _modelId: string): PlayerId {
  return state.activePlayer === 'P1' ? 'P2' : 'P1';
}

function PickCover({ state, dispatch }: Props) {
  const ps = state.pendingShoot!;
  const target = findModel(state, ps.targetUnitId ?? null, ps.targetModelId ?? null);
  const options: { c: CoverState; label: string }[] = state.matchedPlayCover
    ? [
        { c: 'none', label: 'No Cover (+1D10)' },
        { c: 'partial', label: 'Partial Cover (0)' },
        { c: 'full', label: 'Full Cover (-1D10)' },
      ]
    : [
        { c: 'none', label: 'Not in Cover (+1D10)' },
        { c: 'full', label: 'In Cover (-1D10)' },
      ];
  return (
    <div className="section">
      <div className="muted">Determine Cover:</div>
      <div className="cover-toggle">
        {options.map((o) => (
          <button
            key={o.c}
            className={ps.cover === o.c ? 'active' : ''}
            onClick={() => dispatch({ type: 'SET_COVER', cover: o.c })}
          >
            {o.label}
          </button>
        ))}
      </div>
      {target?.isDuster && (
        <>
          <div className="muted">Target Mobility or Chassis?</div>
          <div className="cover-toggle">
            <button
              className={ps.dusterTarget !== 'mobility' ? 'active' : ''}
              onClick={() => dispatch({ type: 'SET_DUSTER_TARGET', target: 'chassis' })}
            >
              Chassis (default)
            </button>
            <button
              className={ps.dusterTarget === 'mobility' ? 'active' : ''}
              onClick={() => dispatch({ type: 'SET_DUSTER_TARGET', target: 'mobility' })}
              title="Mobility is always Hard to Shoot — only 1D10 allowed"
            >
              Mobility (Hard, max 1D10)
            </button>
          </div>
        </>
      )}
      {shooterCanDeclareB2B(state) && (
        <label className="row" style={{ gap: 8, cursor: 'pointer', fontSize: 13 }}>
          <input
            type="checkbox"
            checked={ps.shooterB2B ?? false}
            onChange={(e) => dispatch({ type: 'SET_B2B', b2b: e.target.checked })}
          />
          Shooter is Base-to-Base with another Infantry (UN 3rd Force Rule: reroll failed shots)
        </label>
      )}
      <div className="actions-row">
        <button
          className="primary"
          onClick={() => dispatch({ type: 'CONFIRM_COVER' })}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}

function ReactionStep({ state, dispatch }: Props) {
  const ps = state.pendingShoot!;
  const defenderPid: PlayerId = state.activePlayer === 'P1' ? 'P2' : 'P1';
  const targetUnitId = ps.targetUnitId!;

  const eligible = state.players[defenderPid].units
    .filter((u) => !u.activated || u.models.some((m) => m.ready))
    .flatMap((u) =>
      u.models
        .filter((m) => !m.destroyed && !m.engaged && (!u.activated || m.ready))
        .map((m) => ({ u, m })),
    );

  return (
    <div className="section">
      <div className="muted">
        Before the shooter rolls, defender may declare Reactions. Reacting Models gain an Engaged Token.
        Juke modifies the cover modifier; Return Fire is rolled now (simultaneous with the shooter).
      </div>
      {eligible.length === 0 ? (
        <div className="muted">No eligible defenders for Reactions.</div>
      ) : (
        <div className="modelpicker">
          {eligible.map(({ u, m }) => {
            const targetModelHere = ps.targetModelId && u.id === targetUnitId;
            return (
              <div key={m.id} className="candidate" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <div className="row">
                  <strong>{m.name}</strong>
                  <span className="meta">in {u.name}</span>
                  {m.ready && <span className="chev ready">READY</span>}
                  {!u.activated && <span className="tag">Unactivated unit</span>}
                </div>
                <div className="actions-row">
                  <button
                    onClick={() =>
                      dispatch({
                        type: 'DECLARE_REACTION',
                        reactorUnitId: u.id,
                        reactorModelId: m.id,
                        reaction: 'overwatch',
                      })
                    }
                  >
                    Overwatch
                  </button>
                  <button
                    onClick={() =>
                      dispatch({
                        type: 'DECLARE_REACTION',
                        reactorUnitId: u.id,
                        reactorModelId: m.id,
                        reaction: 'returnFire',
                      })
                    }
                  >
                    Return Fire
                  </button>
                  {targetModelHere && m.isInfantry && (
                    <button
                      onClick={() =>
                        dispatch({
                          type: 'DECLARE_REACTION',
                          reactorUnitId: u.id,
                          reactorModelId: m.id,
                          reaction: 'juke',
                        })
                      }
                    >
                      Juke
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="actions-row">
        <button className="primary" onClick={() => dispatch({ type: 'SKIP_REACTIONS' })}>
          Done with Reactions → Roll
        </button>
      </div>
      {ps.reactionsDeclared.length > 0 && (
        <div className="section" style={{ marginTop: 6 }}>
          <div className="muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
            Reactions declared
          </div>
          {ps.reactionsDeclared.map((r, i) => (
            <div key={i} className="reaction-result">
              <div className="row" style={{ gap: 8 }}>
                <span className="reaction-type">{r.type === 'returnFire' ? 'Return Fire' : r.type === 'overwatch' ? 'Overwatch' : 'Juke'}</span>
                <span className="muted" style={{ fontSize: 11 }}>
                  {state.players.P1.units.flatMap(u => u.models).concat(state.players.P2.units.flatMap(u => u.models)).find(m => m.id === r.reactorModelId)?.name ?? '?'}
                </span>
                {r.result && (
                  <>
                    <div className="dice-row">
                      {r.result.dice.map((d, j) => (
                        <div
                          key={j}
                          className={`die die-sm ${d.isAce ? 'ace' : d.isSuccess ? 'hit' : 'miss'}`}
                        >
                          {d.value}
                        </div>
                      ))}
                    </div>
                    <span className={r.result.passed ? 'success' : 'fail'}>
                      {r.result.successes} hit{r.result.successes === 1 ? '' : 's'}
                    </span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DamageStep({ state, dispatch }: Props) {
  const ps = state.pendingShoot!;
  const shooter = findModel(state, ps.shooterUnitId, ps.shooterModelId)!;
  const target = findModel(state, ps.targetUnitId!, ps.targetModelId!);
  const sc = ps.skillCheck!;
  const damageIncoming = sc.successes * shooter.weapon.damage;
  return (
    <div className="section">
      <div className="row">
        <span className="muted">Shot:</span>
        <div className="dice-row">
          {sc.dice.map((d, i) => (
            <AnimatedDie
              key={`sc-${sc.rolledAt}-${i}`}
              die={d}
              delayMs={i * 70}
            />
          ))}
        </div>
        <span className={sc.passed ? 'success' : 'fail'}>
          {sc.successes} success{sc.successes === 1 ? '' : 'es'}
        </span>
      </div>
      <div className="muted">
        Damage incoming: <strong>{sc.successes}</strong> success × <strong>{shooter.weapon.damage}</strong> damage = <strong>{damageIncoming}</strong>.
      </div>
      {target && (
        <>
          <div className="muted">
            {target.name} rolls Armor: {target.armorDice}D10, blocking on {target.armorThreshold}+
          </div>
          {!ps.armorCheck ? (
            <div className="actions-row">
              <button className="primary" onClick={() => dispatch({ type: 'ROLL_ARMOR' })}>
                Roll Armor
              </button>
              <button onClick={() => dispatch({ type: 'APPLY_DAMAGE' })}>Apply Unblocked (skip)</button>
            </div>
          ) : (
            <div className="section">
              <div className="row">
                <span className="muted">Armor:</span>
                <div className="dice-row">
                  {ps.armorCheck.dice.map((d, i) => (
                    <AnimatedDie
                      key={`armor-${ps.armorCheck!.rolledAt}-${i}`}
                      die={d}
                      delayMs={i * 70}
                      forceVariant={d.isSuccess ? 'hit' : 'miss'}
                    />
                  ))}
                </div>
                <span className={ps.armorCheck.damageThrough > 0 ? 'fail' : 'success'}>
                  Blocked {ps.armorCheck.blocked}, {ps.armorCheck.damageThrough} through
                </span>
              </div>
              <div className="actions-row">
                <button className="primary" onClick={() => dispatch({ type: 'APPLY_DAMAGE' })}>
                  Apply damage & continue →
                </button>
              </div>
            </div>
          )}
        </>
      )}
      <div className="muted" style={{ fontSize: 12 }}>
        After damage, this Model will continue with the next Model in the Unit. Resolve CQC at the
        table if any Infantry are in base-to-base.
      </div>
    </div>
  );
}
