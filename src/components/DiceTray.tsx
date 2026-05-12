import type { GameState } from '../engine/types';
import { AnimatedDie } from './AnimatedDie';

interface Props {
  state: GameState;
}

export function DiceTray({ state }: Props) {
  const ps = state.pendingShoot;
  const sc = ps?.skillCheck;
  const ac = ps?.armorCheck;
  const init = state.initiative;

  if (!sc && !ac && init.winner == null) {
    return (
      <div className="dice-tray">
        <span className="label">Dice</span>
        <span className="muted">Rolls appear here as you play.</span>
      </div>
    );
  }

  return (
    <div className="dice-tray">
      {init.winner != null && init.p1Roll != null && (
        <>
          <span className="label">Init</span>
          <div className="dice-row">
            <AnimatedDie
              key={`tray-init-p1-${init.rolledAt}`}
              die={{ value: init.p1Roll, isAce: false, isSuccess: init.winner === 'P1' }}
              forceVariant={init.winner === 'P1' ? 'hit' : 'miss'}
              size="sm"
            />
            <AnimatedDie
              key={`tray-init-p2-${init.rolledAt}`}
              die={{ value: init.p2Roll!, isAce: false, isSuccess: init.winner === 'P2' }}
              forceVariant={init.winner === 'P2' ? 'hit' : 'miss'}
              size="sm"
              delayMs={70}
            />
          </div>
        </>
      )}
      {sc && (
        <>
          <span className="label">Skill</span>
          <div className="dice-row">
            {sc.dice.map((d, i) => (
              <AnimatedDie
                key={`tray-sc-${sc.rolledAt}-${i}`}
                die={d}
                delayMs={i * 60}
                size="sm"
              />
            ))}
          </div>
          <span className={sc.passed ? 'success' : 'fail'}>
            {sc.successes} hit{sc.successes === 1 ? '' : 's'}
          </span>
        </>
      )}
      {ac && (
        <>
          <span className="label">Armor</span>
          <div className="dice-row">
            {ac.dice.map((d, i) => (
              <AnimatedDie
                key={`tray-ac-${ac.rolledAt}-${i}`}
                die={d}
                delayMs={i * 60}
                forceVariant={d.isSuccess ? 'hit' : 'miss'}
                size="sm"
              />
            ))}
          </div>
          <span className={ac.damageThrough > 0 ? 'fail' : 'success'}>
            {ac.blocked} blocked
          </span>
        </>
      )}
    </div>
  );
}
