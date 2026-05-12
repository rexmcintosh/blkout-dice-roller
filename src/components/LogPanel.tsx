import type { GameState } from '../engine/types';

interface Props {
  state: GameState;
}

export function LogPanel({ state }: Props) {
  return (
    <div className="panel">
      <h2>Activity Log</h2>
      <div className="log">
        {state.log.length === 0 && <div className="muted">No activity yet.</div>}
        {state.log.map((e) => (
          <div key={e.id} className="entry">
            {e.text}
            {e.detail && <div className="detail">{e.detail}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
