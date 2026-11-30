"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `refresh` every `intervalMs`, timed from the last fetch rather than from when the page
 * opened. So if you come back after the interval has already passed (for example, navigating back
 * to a cached page), it refreshes straight away; otherwise it waits only the time that's left.
 *
 * It doesn't refresh while the tab is hidden, and catches up as soon as the tab is visible again.
 * Pass `intervalMs` of 0 to turn auto-refresh off.
 *
 * @returns when the next automatic refresh is due (ms since epoch), or null when it's off.
 */
export function useAutoRefresh({
  intervalMs,
  lastFetchedAt,
  isFetching,
  refresh,
}: {
  intervalMs: number;
  /** When data was last fetched or last failed to fetch (ms since epoch; 0 = never). */
  lastFetchedAt: number;
  isFetching: boolean;
  refresh: () => void;
}): number | null {
  // Keep the latest callback without re-running the scheduling effect on every render.
  const refreshRef = useRef(refresh);
  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  const enabled = intervalMs > 0 && lastFetchedAt > 0;
  const dueAt = enabled ? lastFetchedAt + intervalMs : null;

  useEffect(() => {
    if (dueAt === null || isFetching) return;

    const refreshIfDue = () => {
      if (document.visibilityState === "visible" && Date.now() >= dueAt) refreshRef.current();
    };

    // Timers can't wait longer than ~24.8 days, and a long wait can drift; re-check at most hourly.
    const timer = window.setTimeout(
      refreshIfDue,
      Math.min(Math.max(0, dueAt - Date.now()), 3_600_000),
    );
    document.addEventListener("visibilitychange", refreshIfDue);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshIfDue);
    };
  }, [dueAt, isFetching]);

  return dueAt;
}
