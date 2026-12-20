import { useEffect, useRef, useState } from 'react';

export const CARD_TIME_LIMIT_SECONDS = 15;
const CARD_TIME_LIMIT_MS = CARD_TIME_LIMIT_SECONDS * 1000;
const WARNING_THRESHOLD_SECONDS = 5;

export interface UseCardTimerResult {
  remainingSeconds: number;
  isWarning: boolean;
}

/**
 * Tab-safe 15-second countdown timer for a single study card.
 * Uses wall-clock timestamps and visibilitychange so background tabs stay accurate.
 */
export function useCardTimer(
  enabled: boolean,
  cardKey: string,
  onTimeout: () => void,
): UseCardTimerResult {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    CARD_TIME_LIMIT_SECONDS,
  );
  const onTimeoutRef = useRef(onTimeout);
  const firedRef = useRef(false);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    if (!enabled) {
      setRemainingSeconds(CARD_TIME_LIMIT_SECONDS);
      return;
    }

    firedRef.current = false;
    const startedAt = Date.now();
    setRemainingSeconds(CARD_TIME_LIMIT_SECONDS);

    function tick() {
      const elapsed = Date.now() - startedAt;
      const leftMs = Math.max(0, CARD_TIME_LIMIT_MS - elapsed);
      const leftSeconds = Math.ceil(leftMs / 1000);
      setRemainingSeconds(leftSeconds);

      if (leftMs === 0 && !firedRef.current) {
        firedRef.current = true;
        onTimeoutRef.current();
      }
    }

    const intervalId = window.setInterval(tick, 200);
    document.addEventListener('visibilitychange', tick);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [enabled, cardKey]);

  return {
    remainingSeconds,
    isWarning: enabled && remainingSeconds <= WARNING_THRESHOLD_SECONDS,
  };
}
