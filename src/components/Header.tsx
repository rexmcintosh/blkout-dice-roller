import type { GameState } from '../engine/types';

interface Props {
  state: GameState;
  onToggleWalkthrough: () => void;
  onToggleMatchedPlay: () => void;
  onReset: () => void;
}

export function Header({ state, onToggleWalkthrough, onToggleMatchedPlay, onReset }: Props) {
  const activeName = state.activePlayer ? state.players[state.activePlayer].name : '—';
  const inGame = state.phase !== 'Setup';
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-mark">B/</div>
        BLKOUT COMPANION
        <span className="version-pill" title={`Build ${__APP_BUILD__}`}>
          v{__APP_VERSION__}
        </span>
      </div>
      {inGame && (
        <div className="meta">
          <span className="pill">Round {state.round}/{state.maxRounds}</span>
          <span className="pill">Active: <strong>{activeName}</strong></span>
          <span className="pill">
            P1 CP <CPDisplay current={state.players.P1.controlPoints} initial={state.players.P1.initialControlPoints} />
          </span>
          <span className="pill">
            P2 CP <CPDisplay current={state.players.P2.controlPoints} initial={state.players.P2.initialControlPoints} />
          </span>
          {state.smokeTokens.length > 0 && (
            <span className="pill" title="Smoke Tokens on the table (light = fading)">
              Smoke {state.smokeTokens.length} ({state.smokeTokens.filter((t) => t.light).length} light)
            </span>
          )}
        </div>
      )}
      <div className="row">
        <label className="toggle">
          <input type="checkbox" checked={state.walkthrough} onChange={onToggleWalkthrough} />
          Walkthrough
        </label>
        <label className="toggle">
          <input type="checkbox" checked={state.matchedPlayCover} onChange={onToggleMatchedPlay} />
          Matched-play cover
        </label>
        {inGame && (
          <button className="ghost danger" onClick={onReset} title="Reset game">
            Reset
          </button>
        )}
      </div>
    </header>
  );
}

function CPDisplay({ current, initial }: { current: number; initial: number }) {
  const dots = [];
  for (let i = 0; i < Math.max(initial, current); i++) {
    dots.push(<span key={i} className={`cp-dot ${i >= current ? 'spent' : ''}`} />);
  }
  return (
    <span className="cp-display">
      <strong>{current}</strong> {dots}
    </span>
  );
}
