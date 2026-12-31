import { useEffect, useState } from 'react';
import { Clock, Sparkles } from 'lucide-react';

const NEW_YEAR_2027_MS = new Date('2027-01-01T00:00:00').getTime();

function pad(n) {
  return String(Math.max(0, n)).padStart(2, '0');
}

function getClockState(nowMs) {
  const diff = NEW_YEAR_2027_MS - nowMs;

  if (diff > 0) {
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      mode: 'countdown',
      label: 'Countdown to 2027',
      units: [
        { label: 'Days', value: pad(days) },
        { label: 'Hours', value: pad(hours) },
        { label: 'Minutes', value: pad(minutes) },
        { label: 'Seconds', value: pad(seconds) },
      ],
    };
  }

  const now = new Date(nowMs);
  const startOf2027 = new Date('2027-01-01T00:00:00');
  const dayOfYear = Math.max(
    1,
    Math.floor((nowMs - startOf2027.getTime()) / 86400000) + 1
  );

  return {
    mode: 'celebration',
    label: `2027 Celebration Clock • Day ${dayOfYear} of 365`,
    units: [
      { label: 'Hours', value: pad(now.getHours()) },
      { label: 'Minutes', value: pad(now.getMinutes()) },
      { label: 'Seconds', value: pad(now.getSeconds()) },
    ],
  };
}

/**
 * Animated 2027 countdown before midnight, automatically transitioning into a live 2027 celebration clock.
 */
export default function CelebrationClock() {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const state = getClockState(nowMs);

  return (
    <div
      aria-label={state.label}
      className="mx-auto flex w-full max-w-2xl flex-col items-center"
    >
      <div className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#fde08d]/85 sm:text-sm">
        {state.mode === 'countdown' ? (
          <Clock className="h-3.5 w-3.5 text-[#fde08d]" aria-hidden="true" />
        ) : (
          <Sparkles className="h-3.5 w-3.5 text-[#fde08d]" aria-hidden="true" />
        )}
        <span>{state.label}</span>
      </div>

      <div
        className={`grid w-full gap-3 sm:gap-4 ${
          state.units.length === 4 ? 'grid-cols-4' : 'grid-cols-3 max-w-lg'
        }`}
      >
        {state.units.map((unit) => (
          <div
            key={unit.label}
            className="glass-card flex flex-col items-center justify-center rounded-2xl px-2 py-3.5 sm:px-4 sm:py-5"
          >
            <span className="font-display text-2xl font-bold tabular-nums tracking-wider text-[#fde08d] sm:text-4xl">
              {unit.value}
            </span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#f7e7ce]/70 sm:text-xs">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
