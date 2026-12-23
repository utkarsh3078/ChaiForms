"use client";

import { Timer } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { useUpdateResponsesRefreshInterval, useUser } from "~/hooks/api/auth";
const REFRESH_OPTIONS = [
  { seconds: 0, label: "Off" },
  { seconds: 10, label: "Every 10 seconds" },
  { seconds: 30, label: "Every 30 seconds" },
  { seconds: 60, label: "Every minute" },
  { seconds: 1800, label: "Every 30 minutes" },
  { seconds: 3600, label: "Every hour" },
] as const;

type RefreshSeconds = (typeof REFRESH_OPTIONS)[number]["seconds"];

const isRefreshSeconds = (value: number): value is RefreshSeconds =>
  REFRESH_OPTIONS.some((option) => option.seconds === value);

export function RefreshInterval() {
  const { user } = useUser();
  const { updateResponsesRefreshInterval, status: saveStatus } =
    useUpdateResponsesRefreshInterval();

  // The choice is saved on the account, so it follows you across browsers and devices.
  // Auto-refresh is off until the user turns it on themselves.
  const savedSeconds = user?.responsesRefreshSeconds ?? 0;
  const seconds: RefreshSeconds = isRefreshSeconds(savedSeconds) ? savedSeconds : 0;
  const changeInterval = (value: string) => {
    const next = Number(value);
    if (!isRefreshSeconds(next) || next === seconds) return;
    updateResponsesRefreshInterval(
      { seconds: next },
      {
        onError: () =>
          toast.error("Couldn't save your auto-refresh setting", {
            description: "Your previous setting is still in use. Try again in a moment.",
          }),
      },
    );
  };

  return (
    <>
      <label htmlFor="inbox-refresh-interval" className="sr-only">
        Auto-refresh
      </label>
      <Select
        value={String(seconds)}
        onValueChange={changeInterval}
        disabled={saveStatus === "pending" || !user}
      >
        <SelectTrigger
          id="inbox-refresh-interval"
          size="sm"
          className="h-8 min-w-40 text-xs"
          title="How often to check for new responses"
        >
          <Timer aria-hidden className="size-3.5" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {REFRESH_OPTIONS.map((option) => (
            <SelectItem key={option.seconds} value={String(option.seconds)} className="text-xs">
              {option.seconds === 0 ? "Auto-refresh off" : option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
