"use client";

import { useEffect, useState } from "react";

/**
 * The current time, updated only at whole steps after `anchor` (e.g. 5s, 10s, 15s after the last
 * fetch). Use it for coarse labels like "10 seconds ago": the component redraws exactly when the
 * label would change, and not in between. A free-running interval can fall just short of each
 * step and leave the label stuck.
 *
 * Nothing is fetched; this only schedules a re-render. Pass an `anchor` of 0 to stop.
 */
export function useSteppedNow(anchor: number, stepMs: number) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (anchor <= 0) return;
    let timer: number;

    const scheduleNext = () => {
      const elapsed = Date.now() - anchor;
      // Next whole step after now, plus a small margin so the label has definitely changed.
      const nextStep = (Math.floor(Math.max(0, elapsed) / stepMs) + 1) * stepMs;
      timer = window.setTimeout(
        () => {
          setNow(Date.now());
          scheduleNext();
        },
        nextStep - elapsed + 50,
      );
    };

    setNow(Date.now());
    scheduleNext();
    return () => window.clearTimeout(timer);
  }, [anchor, stepMs]);

  return Math.max(now, anchor);
}
