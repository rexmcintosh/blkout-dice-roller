import { getDefaultUnits } from './forces';
import { newGame, newPlayer } from './reducer';
import type { GameState } from './types';

export function makeSampleGame(walkthrough = true): GameState {
  const harlow = newPlayer('P1', 'Player 1', getDefaultUnits('harlow-1st', 'P1'));
  harlow.forceKey = 'harlow-1st';
  const boone = newPlayer('P2', 'Player 2', getDefaultUnits('tf-boone', 'P2'));
  boone.forceKey = 'tf-boone';
  return newGame(harlow, boone, walkthrough);
}
