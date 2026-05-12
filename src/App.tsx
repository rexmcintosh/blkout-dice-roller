import { useReducer, useEffect } from 'react';
import { DiceTray } from './components/DiceTray';
import { Header } from './components/Header';
import { LogPanel } from './components/LogPanel';
import { PhasePanel } from './components/PhasePanel';
import { SetupScreen } from './components/SetupScreen';
import { UnitRoster } from './components/UnitRoster';
import { UpdatePrompt } from './components/UpdatePrompt';
import { reducer } from './engine/reducer';
import { makeSampleGame } from './engine/sample';
import type { GameState } from './engine/types';

const STORAGE_KEY = 'blkout-companion-state-v6';

function loadInitial(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GameState;
      if (parsed && parsed.players && parsed.players.P1 && parsed.players.P2) {
        return parsed;
      }
    }
  } catch {
    // fall through to fresh state
  }
  return makeSampleGame(true);
}

export function App() {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // quota errors are non-fatal
    }
  }, [state]);

  const handleReset = () => {
    if (confirm('Reset the game? Current progress will be lost.')) {
      dispatch({ type: 'RESET' });
    }
  };

  return (
    <div className="app">
      <Header
        state={state}
        onToggleWalkthrough={() => dispatch({ type: 'TOGGLE_WALKTHROUGH' })}
        onToggleMatchedPlay={() => dispatch({ type: 'TOGGLE_MATCHED_PLAY' })}
        onReset={handleReset}
      />
      {state.phase === 'Setup' ? (
        <SetupScreen
          state={state}
          dispatch={dispatch}
          onStart={() => dispatch({ type: 'START_GAME' })}
        />
      ) : (
        <main className="main">
          <div className="section">
            <PhasePanel state={state} dispatch={dispatch} />
            <LogPanel state={state} />
          </div>
          <UnitRoster state={state} dispatch={dispatch} />
        </main>
      )}
      <DiceTray state={state} />
      <UpdatePrompt />
    </div>
  );
}
