import { getForce } from '../engine/forces';
import type { Action } from '../engine/reducer';
import type { GameState, Model, PlayerId, Unit } from '../engine/types';
import { ArmorIcon, CombatLoadIcon, ForceInsignia, MovementIcon, SkillIcon } from './icons';

interface Props {
  state: GameState;
  dispatch: (a: Action) => void;
}

export function UnitRoster({ state, dispatch }: Props) {
  return (
    <div className="panel">
      <h2>Roster</h2>
      {(['P1', 'P2'] as PlayerId[]).map((pid) => (
        <PlayerRoster key={pid} state={state} dispatch={dispatch} pid={pid} />
      ))}
    </div>
  );
}

function PlayerRoster({ state, dispatch, pid }: Props & { pid: PlayerId }) {
  const p = state.players[pid];
  const isActive = state.activePlayer === pid;
  const force = p.forceKey ? getForce(p.forceKey) : undefined;
  const forceColor = force?.color ?? 'var(--accent)';

  return (
    <div className="section" style={{ '--force-color': forceColor } as React.CSSProperties}>
      <div className="row">
        {force && <ForceInsignia insignia={force.insignia} size={22} color={forceColor} />}
        <span className={`tag ${pid === 'P1' ? 'p1' : 'p2'}`}>{p.name}</span>
        {force && <span className="muted" style={{ fontSize: 11 }}>{force.name}</span>}
        {isActive && <span className="tag act">Active</span>}
        <span className="spacer" />
        <span className="muted" style={{ fontSize: 12 }}>CP</span>
        <button className="ghost" onClick={() => dispatch({ type: 'ADJUST_CP', player: pid, delta: -1 })}>−</button>
        <strong>{p.controlPoints}</strong>
        <button className="ghost" onClick={() => dispatch({ type: 'ADJUST_CP', player: pid, delta: +1 })}>+</button>
        <span className="muted" style={{ fontSize: 12, marginLeft: 8 }}>Pts</span>
        <button className="ghost" onClick={() => dispatch({ type: 'INCREMENT_SCORE', player: pid, delta: -1 })}>−</button>
        <strong>{state.scoring[pid]}</strong>
        <button className="ghost" onClick={() => dispatch({ type: 'INCREMENT_SCORE', player: pid, delta: +1 })}>+</button>
      </div>
      <div className="unit-list">
        {p.units.map((u) => (
          <UnitTile key={u.id} state={state} dispatch={dispatch} unit={u} forceColor={forceColor} />
        ))}
      </div>
    </div>
  );
}

function UnitTile({
  state,
  dispatch,
  unit,
  forceColor,
}: Props & { unit: Unit; forceColor: string }) {
  const isActive = unit.id === state.activeUnitId;
  const allDead = unit.models.every((m) => m.destroyed);
  const color = unit.color ?? forceColor;
  return (
    <div
      className={`unit ${isActive ? 'active' : ''} ${allDead ? 'dim' : ''}`}
      style={{ '--unit-color': color } as React.CSSProperties}
    >
      <div className="unit-head">
        <span className="unit-color-dot" style={{ background: color }} aria-hidden />
        <span className="name">{unit.name}</span>
        {unit.cardCode && <span className="muted" style={{ fontSize: 10 }}>{unit.cardCode}</span>}
        {unit.combatLoads && unit.combatLoads > 0 && (
          <span className="row" style={{ gap: 2, marginLeft: 4 }}>
            {Array.from({ length: unit.combatLoads }).map((_, i) => (
              <CombatLoadIcon key={i} size={9} color={color} />
            ))}
          </span>
        )}
        {unit.activated && <span className="tag act">Activated</span>}
        {unit.pinned && <span className="tag pin">Pinned</span>}
        <span className="spacer" />
        <button className="ghost" onClick={() => dispatch({ type: 'TOGGLE_PINNED', unitId: unit.id })}>
          {unit.pinned ? 'Unpin' : 'Pin'}
        </button>
      </div>
      {unit.notes && <div className="unit-notes">{unit.notes}</div>}
      <div className="model-grid">
        {unit.models.map((m, i) => (
          <ModelTile
            key={m.id}
            state={state}
            dispatch={dispatch}
            model={m}
            unitId={unit.id}
            color={color}
            current={isActive && i === state.activeModelIndex && state.phase.startsWith('Act')}
          />
        ))}
      </div>
    </div>
  );
}

function ModelTile({
  dispatch,
  model,
  unitId,
  current,
  color,
}: Props & { model: Model; unitId: string; current: boolean; color: string }) {
  return (
    <div
      className={`model ${model.destroyed ? 'destroyed' : ''} ${current ? 'current' : ''}`}
      style={{ '--unit-color': color } as React.CSSProperties}
    >
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="nm">{model.name}</span>
        <span className="tokens">
          {model.isSpecialist && <span className="chev specialist">SP</span>}
          {model.ready && <span className="chev ready">R</span>}
          {model.engaged && <span className="chev engaged">E</span>}
        </span>
      </div>
      <div className="stat-row stat-icons">
        <span className="stat" title="Skill">
          <SkillIcon size={11} color={color} /> {model.skill}+
        </span>
        <span className="stat" title="Movement">
          <MovementIcon size={11} color={color} /> {model.movement}"
        </span>
        <span className="stat" title="Armor">
          <ArmorIcon size={11} color={color} /> {model.armorDice}/{model.armorThreshold}+
        </span>
      </div>
      <div className="weapon">
        <strong>{model.weapon.name}</strong> · R{model.weapon.range}" · D{model.weapon.damage}
        {model.weapon.keywords.length > 0 && (
          <span className="muted" style={{ fontSize: 10 }}> · {model.weapon.keywords.join(', ')}</span>
        )}
      </div>
      {model.extraWeapons && model.extraWeapons.length > 0 && (
        <div className="weapon" style={{ opacity: 0.7 }}>
          {model.extraWeapons.map((w) => `+ ${w.name} (R${w.range}")`).join(', ')}
        </div>
      )}
      {model.notes && <div className="model-notes">{model.notes}</div>}
      {model.damageTrack > 0 && (
        <div className="stat-row">
          <span>{model.isDuster ? 'Chassis' : 'HP'}</span>
          <span>{model.damageTaken}/{model.damageTrack}</span>
        </div>
      )}
      {model.isDuster && model.mobilityTrack && (
        <div className="stat-row">
          <span>Mobility</span>
          <span>{model.mobilityDamage ?? 0}/{model.mobilityTrack}</span>
        </div>
      )}
      <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
        <button
          className="ghost"
          style={{ padding: '2px 6px', fontSize: 10 }}
          onClick={() => dispatch({ type: 'TOGGLE_READY', unitId, modelId: model.id })}
          title="Toggle Ready"
        >
          ±R
        </button>
        <button
          className="ghost"
          style={{ padding: '2px 6px', fontSize: 10 }}
          onClick={() => dispatch({ type: 'TOGGLE_ENGAGED', unitId, modelId: model.id })}
          title="Toggle Engaged"
        >
          ±E
        </button>
        <button
          className="ghost danger"
          style={{ padding: '2px 6px', fontSize: 10 }}
          onClick={() => dispatch({ type: 'MANUAL_DAMAGE', unitId, modelId: model.id, delta: -1 })}
          disabled={model.destroyed && model.damageTaken === 0}
          title="Heal / undo damage"
        >
          −
        </button>
        <button
          className="ghost danger"
          style={{ padding: '2px 6px', fontSize: 10 }}
          onClick={() => dispatch({ type: 'MANUAL_DAMAGE', unitId, modelId: model.id, delta: +1 })}
          disabled={model.destroyed}
          title="Apply 1 damage"
        >
          +
        </button>
      </div>
    </div>
  );
}
