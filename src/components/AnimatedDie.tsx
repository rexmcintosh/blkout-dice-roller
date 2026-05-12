import { useEffect, useState } from 'react';
import type { Die } from '../engine/types';

interface Props {
  die: Die;
  delayMs?: number;
  size?: 'sm' | 'md';
  forceVariant?: 'hit' | 'miss' | 'ace';
}

const TUMBLE_CYCLES = 8;
const TUMBLE_INTERVAL = 55;

export function AnimatedDie({ die, delayMs = 0, size = 'md', forceVariant }: Props) {
  const [displayValue, setDisplayValue] = useState(
    () => Math.floor(Math.random() * 10) + 1,
  );
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    setSettled(false);
    let cycles = 0;
    let interval: ReturnType<typeof setInterval> | null = null;
    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        cycles++;
        if (cycles >= TUMBLE_CYCLES) {
          if (interval) clearInterval(interval);
          setDisplayValue(die.value);
          setSettled(true);
        } else {
          setDisplayValue(Math.floor(Math.random() * 10) + 1);
        }
      }, TUMBLE_INTERVAL);
    }, delayMs);
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [die.value, delayMs]);

  const variant =
    forceVariant ??
    (die.isAce ? 'ace' : die.isSuccess ? 'hit' : 'miss');

  const klass = [
    'die',
    size === 'sm' ? 'die-sm' : '',
    settled ? `settle ${variant}` : 'rolling',
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={klass}>{displayValue}</div>;
}

interface StaticProps {
  value: number;
  variant: 'hit' | 'miss' | 'ace';
  size?: 'sm' | 'md';
}

export function StaticDie({ value, variant, size = 'md' }: StaticProps) {
  const klass = ['die', size === 'sm' ? 'die-sm' : '', variant].filter(Boolean).join(' ');
  return <div className={klass}>{value}</div>;
}
