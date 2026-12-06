import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Prevents accidental rapid double-taps (e.g., children mashing buttons)
 * while ensuring newly mounted screens are immediately interactive.
 */
export function useTapGuard(cooldownMs = 450) {
  const lastTapRef = useRef<number>(0);

  return useCallback(
    <T extends (...args: never[]) => void>(handler: T) => {
      return (...args: Parameters<T>) => {
        const now = Date.now();
        if (now - lastTapRef.current < cooldownMs) {
          return;
        }
        lastTapRef.current = now;
        handler(...args);
      };
    },
    [cooldownMs]
  );
}

/**
 * Tracks 20 seconds of passenger inactivity during active steps,
 * shows a gentle 5-second warning banner, then resets to Idle.
 */
export function useInactivityReset({
  active,
  timeoutMs = 20000,
  warningDurationSec = 5,
  onReset,
}: {
  active: boolean;
  timeoutMs?: number;
  warningDurationSec?: number;
  onReset: () => void;
}) {
  const [warningSeconds, setWarningSeconds] = useState<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const onResetRef = useRef(onReset);
  onResetRef.current = onReset;

  const bumpActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    setWarningSeconds(null);
  }, []);

  useEffect(() => {
    if (!active) {
      setWarningSeconds(null);
      return;
    }

    lastActivityRef.current = Date.now();

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      const warningStartMs = timeoutMs - warningDurationSec * 1000;

      if (elapsed >= timeoutMs) {
        setWarningSeconds(null);
        onResetRef.current();
      } else if (elapsed >= warningStartMs) {
        const remaining = Math.ceil((timeoutMs - elapsed) / 1000);
        setWarningSeconds(Math.max(1, remaining));
      } else {
        setWarningSeconds(null);
      }
    }, 300);

    return () => window.clearInterval(interval);
  }, [active, timeoutMs, warningDurationSec]);

  return {
    warningSeconds,
    bumpActivity,
  };
}
