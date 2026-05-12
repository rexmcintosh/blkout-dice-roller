import { useState } from 'react';
import { FORCES, getForce } from '../engine/forces';
import type { Action } from '../engine/reducer';
import type { GameState, PlayerId, Unit } from '../engine/types';
import { CombatLoadIcon, ForceInsignia } from './icons';

interface Props {
  state: GameState;
  dispatch: (a: Action) => void;
  onStart: () => void;
}

export function SetupScreen({ state, dispatch, onStart }: Props) {
  const canStart =
    state.players.P1.units.length > 0 && state.players.P2.units.length > 0;

  return (
    <div className="setup-screen">
      <h1>BLKOUT Companion</h1>
      <p>
        Step-by-step coach + dice engine for BLKOUT. Pick a Force per player, then choose which Units
        to bring. The app handles dice, tokens, and Control Points; you handle the table.
      </p>

      <div className="force-row">
        <PlayerSetup state={state} dispatch={dispatch} player="P1" />
        <PlayerSetup state={state} dispatch={dispatch} player="P2" />
      </div>

      <div className="panel">
        <h2>How to use</h2>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6, color: 'var(--muted)' }}>
          <li><strong>Walkthrough</strong> (header toggle): every phase shows what to do + the rule reference.</li>
          <li><strong>Walkthrough off</strong>: streamlined buttons-only flow for veterans.</li>
          <li>The app rolls all dice — Skill Checks, Armor Checks, Initiative.</li>
          <li>Tokens are tracked automatically as you advance phases.</li>
          <li>Tap any model in the roster to manually toggle damage / Ready / Engaged.</li>
        </ul>
      </div>

      <button
        className="primary"
        onClick={onStart}
        disabled={!canStart}
        style={{ fontSize: 16, padding: 14 }}
      >
        {canStart ? 'Begin Round 1 →' : 'Both players need at least 1 Unit'}
      </button>
    </div>
  );
}

function PlayerSetup({
  state,
  dispatch,
  player,
}: {
  state: GameState;
  dispatch: (a: Action) => void;
  player: PlayerId;
}) {
  const p = state.players[player];
  const [name, setName] = useState(p.name);
  const force = p.forceKey ? getForce(p.forceKey) : undefined;
  const pool = force ? force.buildPool(player) : [];
  const selectedNames = new Set(p.units.map((u) => u.name));
  const forceColor = force?.color ?? 'var(--accent)';

  return (
    <div
      className="panel section"
      style={{
        '--force-color': forceColor,
        borderColor: force ? forceColor + '66' : undefined,
      } as React.CSSProperties}
    >
      <div className="row">
        <span className={`tag ${player === 'P1' ? 'p1' : 'p2'}`}>
          Player {player === 'P1' ? '1' : '2'}
        </span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => dispatch({ type: 'RENAME_PLAYER', player, name: name || `Player ${player.slice(1)}` })}
          maxLength={24}
          style={{ flex: 1 }}
        />
      </div>

      <div className="section">
        <span className="muted" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
          Force
        </span>
        <div className="force-options">
          {FORCES.map((f) => (
            <button
              key={f.key}
              className={`force-option ${p.forceKey === f.key ? 'selected' : ''}`}
              style={
                p.forceKey === f.key
                  ? { ['--force-color' as string]: f.color, background: f.color, color: '#0b0b0d', borderColor: f.color }
                  : { ['--force-color' as string]: f.color, borderColor: f.color + '55' }
              }
              onClick={() => dispatch({ type: 'SELECT_FORCE', player, forceKey: f.key })}
            >
              <ForceInsignia insignia={f.insignia} size={28} color={p.forceKey === f.key ? '#0b0b0d' : f.color} />
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{f.name}</div>
                <div style={{ fontSize: 11, opacity: 0.85, marginTop: 3, lineHeight: 1.35 }}>{f.blurb}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {force && (
        <>
          <div className="force-detail">
            <div className="force-rule">
              <span className="label" style={{ color: forceColor }}>FORCE RULE</span>
              <div>{force.forceRule}</div>
            </div>
            {force.battleDrills.length > 0 && (
              <div className="force-rule">
                <span className="label" style={{ color: forceColor }}>BATTLE DRILLS</span>
                {force.battleDrills.map((d) => (
                  <div key={d.name} style={{ marginTop: 4 }}>
                    <strong style={{ color: forceColor }}>{d.name}:</strong> {d.text}
                  </div>
                ))}
              </div>
            )}
            {force.armory.length > 0 && (
              <div className="force-rule">
                <span className="label" style={{ color: forceColor }}>ARMORY</span>
                {force.armory.map((a) => (
                  <div key={a.name} style={{ marginTop: 4 }}>
                    <strong style={{ color: forceColor }}>{a.name}:</strong> {a.detail}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="section">
            <div className="row">
              <span className="muted" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                Units ({p.units.length}/{pool.length})
              </span>
              <span className="spacer" />
              <button
                className="ghost"
                style={{ fontSize: 11, padding: '4px 8px' }}
                onClick={() => dispatch({ type: 'SELECT_FORCE', player, forceKey: force.key })}
              >
                Reset to defaults
              </button>
            </div>
            <div className="unit-pick-list">
              {pool.map((u) => (
                <UnitPickRow
                  key={u.name}
                  unit={u}
                  selected={selectedNames.has(u.name)}
                  forceColor={forceColor}
                  onToggle={() =>
                    dispatch({ type: 'TOGGLE_UNIT_IN_ROSTER', player, unitName: u.name })
                  }
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function UnitPickRow({
  unit,
  selected,
  forceColor,
  onToggle,
}: {
  unit: Unit;
  selected: boolean;
  forceColor: string;
  onToggle: () => void;
}) {
  const color = unit.color ?? forceColor;
  return (
    <button
      className={`unit-pick ${selected ? 'on' : ''}`}
      onClick={onToggle}
      type="button"
      style={{ ['--unit-color' as string]: color, borderColor: selected ? color : undefined }}
    >
      <div className="row" style={{ width: '100%' }}>
        <span className="unit-color-dot" style={{ background: color }} aria-hidden />
        <strong>{unit.name}</strong>
        {unit.cardCode && <span className="muted" style={{ fontSize: 10 }}>{unit.cardCode}</span>}
        {unit.combatLoads && unit.combatLoads > 0 && (
          <span className="row" style={{ gap: 2, marginLeft: 6 }}>
            {Array.from({ length: unit.combatLoads }).map((_, i) => (
              <CombatLoadIcon key={i} size={9} color={color} />
            ))}
          </span>
        )}
        <span className="spacer" />
        <span className="muted" style={{ fontSize: 11 }}>
          {unit.models.length} model{unit.models.length === 1 ? '' : 's'}
        </span>
        <span className={`tick ${selected ? 'on' : ''}`} style={selected ? { background: color, borderColor: color } : {}}>
          {selected ? '✓' : '+'}
        </span>
      </div>
      <div className="muted" style={{ fontSize: 11 }}>
        {unit.models.map((m) => m.name).join(' · ')}
      </div>
      {unit.notes && (
        <div className="muted" style={{ fontSize: 10, lineHeight: 1.35, marginTop: 2 }}>
          {unit.notes}
        </div>
      )}
    </button>
  );
}
