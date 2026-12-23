"use client";

import { useEffect, useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { cn } from "~/lib/utils";

const DAY_MS = 24 * 60 * 60 * 1000;

export type FormState = "open" | "closing" | "closed";

export type FormStatus = {
  state: FormState;
  /** Short status word for the pill. */
  label: string;
  /** When the form closes or closed, in words. */
  detail: string;
};

/** Current time, refreshed every minute so open/closed status doesn't go stale. */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function getFormStatus(expiryTime: string, now: number): FormStatus {
  const closesAt = new Date(expiryTime);
  const remaining = closesAt.getTime() - now;

  if (remaining <= 0) {
    return {
      state: "closed",
      label: "Closed",
      detail: `Closed ${format(closesAt, "d MMM yyyy, h:mm a")}`,
    };
  }

  if (remaining < DAY_MS) {
    return {
      state: "closing",
      label: "Closing soon",
      detail: `Closes in ${formatDistanceToNowStrict(closesAt)}`,
    };
  }

  return {
    state: "open",
    label: "Open",
    detail: `Closes ${format(closesAt, "d MMM yyyy, h:mm a")}`,
  };
}

const dotColor: Record<FormState, string> = {
  open: "bg-[#238553]",
  closing: "bg-amber-500",
  closed: "bg-muted-foreground/60",
};

const textColor: Record<FormState, string> = {
  open: "bg-[#def7e9] text-[#16633f]",
  closing: "bg-accent text-[#835600]",
  closed: "bg-muted text-muted-foreground",
};

export function FormStatusPill({ status, className }: { status: FormStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        textColor[status.state],
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", dotColor[status.state])} />
      {status.label}
    </span>
  );
}
