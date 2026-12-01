"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import { Inbox, RotateCw, Search, Timer } from "lucide-react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { useUpdateResponsesRefreshInterval, useUser } from "~/hooks/api/auth";
import { useAutoRefresh } from "~/hooks/use-auto-refresh";
import { useSteppedNow } from "~/hooks/use-stepped-now";
import { cn } from "~/lib/utils";

import { Input } from "~/components/ui/input";
import { Skeleton } from "~/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

type Field = {
  id: string;
  fieldLabel: string;
  index: string;
  isRequired: boolean | null;
};

type Submission = {
  id: string;
  createdAt: string | null;
  respondentName?: string | null;
  respondentEmail?: string | null;
  values: { formFieldId: string; value: string }[];
};

/** Fetch state for the inbox, from useGetSubmissionsByFormId. */
export type InboxRefreshState = {
  isFetching: boolean;
  dataUpdatedAt: number;
  errorUpdatedAt: number;
  onRefresh: () => void;
};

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

/** The status line redraws this often. Times are shown in 5-second steps, so finer is wasted. */
const STATUS_TICK_MS = 5_000;

/** "in 15s", "in 3 min" or "at 4:05 PM", rounded to 5-second steps. */
function describeWait(ms: number, dueAt: number) {
  if (ms <= STATUS_TICK_MS) return "in a few seconds";
  if (ms < 60_000) return `in ${Math.ceil(ms / STATUS_TICK_MS) * 5}s`;
  if (ms < 60 * 60_000) return `in ${Math.ceil(ms / 60_000)} min`;
  return `at ${format(dueAt, "h:mm a")}`;
}

/** "just now", "5 seconds ago", "10 seconds ago" … then minutes and hours. */
function describeAgo(ms: number, at: number) {
  if (ms < STATUS_TICK_MS) return "just now";
  if (ms < 60_000) return `${Math.floor(ms / STATUS_TICK_MS) * 5} seconds ago`;
  return `${formatDistanceToNowStrict(at)} ago`;
}

function RefreshBar({ refresh }: { refresh: InboxRefreshState }) {
  const { user } = useUser();
  const { updateResponsesRefreshInterval, status: saveStatus } =
    useUpdateResponsesRefreshInterval();

  // The choice is saved on the account, so it follows you across browsers and devices.
  // Auto-refresh is off until the user turns it on themselves.
  const savedSeconds = user?.responsesRefreshSeconds ?? 0;
  const seconds: RefreshSeconds = isRefreshSeconds(savedSeconds) ? savedSeconds : 0;
  const lastFetchedAt = Math.max(refresh.dataUpdatedAt, refresh.errorUpdatedAt);

  const dueAt = useAutoRefresh({
    intervalMs: seconds * 1000,
    lastFetchedAt,
    isFetching: refresh.isFetching,
    refresh: refresh.onRefresh,
  });

  // Only this status line redraws, at 5s steps after the last fetch (when its text changes).
  // The table doesn't redraw, and nothing is fetched.
  const now = useSteppedNow(lastFetchedAt, STATUS_TICK_MS);
  const updated =
    refresh.dataUpdatedAt > 0
      ? describeAgo(now - refresh.dataUpdatedAt, refresh.dataUpdatedAt)
      : "not yet";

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

  const isOn = seconds > 0;

  return (
    <div className="flex flex-col gap-3 border-b border-border bg-secondary/30 px-4 py-3 text-xs text-muted-foreground @min-[36rem]:flex-row @min-[36rem]:items-center @min-[36rem]:justify-between sm:px-5">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span aria-hidden className="relative flex size-2">
          {isOn ? (
            <span className="absolute inline-flex size-full rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
          ) : null}
          <span
            className={cn(
              "relative inline-flex size-2 rounded-full",
              isOn ? "bg-primary" : "bg-muted-foreground/50",
            )}
          />
        </span>
        <span className="text-foreground">
          {isOn
            ? refresh.isFetching
              ? "Checking for new responses…"
              : `Next check ${dueAt ? describeWait(dueAt - now, dueAt) : "soon"}`
            : "Auto-refresh is off."}
        </span>
        <span className="tabular-nums">Updated {updated}.</span>
        {isOn ? null : (
          <span className="basis-full">
            To check for new responses automatically, choose how often in the auto-refresh menu.
          </span>
        )}
      </p>

      <div className="flex items-center gap-2">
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
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={refresh.onRefresh}
          disabled={refresh.isFetching}
          className="h-8 text-xs"
        >
          <RotateCw
            aria-hidden
            className={cn("size-3.5", refresh.isFetching && "motion-safe:animate-spin")}
          />
          {refresh.isFetching ? "Refreshing…" : "Refresh now"}
        </Button>
      </div>
    </div>
  );
}

function Respondent({ name, email }: { name?: string | null; email?: string | null }) {
  if (!name && !email) {
    return <span className="text-muted-foreground">Not recorded</span>;
  }
  return (
    <span className="block min-w-0">
      <span className="block font-medium [overflow-wrap:anywhere]">{name || "No name"}</span>
      {email ? (
        <a
          href={`mailto:${email}`}
          className="block text-xs text-muted-foreground underline-offset-2 [overflow-wrap:anywhere] hover:text-foreground hover:underline"
        >
          {email}
        </a>
      ) : null}
    </span>
  );
}

function formatValue(value: string | undefined) {
  if (value === undefined || value === "") return null;
  if (value === "true") return "Yes";
  if (value === "false") return "No";
  return value;
}

export function ResponsesTable({
  fields,
  submissions,
  isLoading,
  error,
  refresh,
}: {
  fields: Field[] | undefined;
  submissions: Submission[] | undefined;
  isLoading: boolean;
  error: { message: string } | null | undefined;
  refresh?: InboxRefreshState;
}) {
  const [search, setSearch] = useState("");

  // Highlight responses that arrive while the page is open. The first load just records what's
  // already there; anything new after that gets a brief highlight. Callers key this component by
  // form ID, so switching forms starts fresh.
  const seenIds = useRef<Set<string> | null>(null);
  const [freshIds, setFreshIds] = useState<Set<string>>(() => new Set());
  const [arrivalMessage, setArrivalMessage] = useState("");
  useEffect(() => {
    if (!submissions) return;
    if (!seenIds.current) {
      seenIds.current = new Set(submissions.map((item) => item.id));
      return;
    }
    const seen = seenIds.current;
    const arrived = submissions.filter((item) => !seen.has(item.id)).map((item) => item.id);
    if (arrived.length === 0) return;
    arrived.forEach((id) => seen.add(id));
    setFreshIds(new Set(arrived));
    setArrivalMessage(
      arrived.length === 1 ? "1 new response arrived." : `${arrived.length} new responses arrived.`,
    );
  }, [submissions]);

  // The glow is temporary: drop the highlight once its animation has finished.
  useEffect(() => {
    if (freshIds.size === 0) return;
    const timer = window.setTimeout(() => setFreshIds(new Set()), 3_000);
    return () => window.clearTimeout(timer);
  }, [freshIds]);

  const columns = useMemo(
    () => (fields ?? []).slice().sort((a, b) => Number(a.index) - Number(b.index)),
    [fields],
  );

  const rows = useMemo(() => {
    const list = submissions ?? [];
    return list.map((submission, position) => ({
      id: submission.id,
      // Submissions arrive newest first; number them so the first answer ever received is #1.
      number: list.length - position,
      submittedAt: submission.createdAt,
      name: submission.respondentName ?? null,
      email: submission.respondentEmail ?? null,
      values: new Map(submission.values.map((item) => [item.formFieldId, item.value])),
    }));
  }, [submissions]);

  const query = search.trim().toLowerCase();
  const visible = query
    ? rows.filter(
        (row) =>
          (row.name ?? "").toLowerCase().includes(query) ||
          (row.email ?? "").toLowerCase().includes(query) ||
          columns.some((column) =>
            (formatValue(row.values.get(column.id)) ?? "").toLowerCase().includes(query),
          ),
      )
    : rows;

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive">
        Couldn&apos;t load responses: {error.message}. Check that the API is running, then reload
        the page.
      </div>
    );
  }

  return (
    <section
      aria-label="Form responses"
      className="@container overflow-hidden rounded-2xl border border-border bg-card"
    >
      <header className="flex flex-col gap-4 border-b border-border p-4 @min-[36rem]:flex-row @min-[36rem]:items-center @min-[36rem]:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Inbox aria-hidden className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight">Response inbox</h2>
            <p className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
              {query
                ? `${visible.length} of ${rows.length} match`
                : `${rows.length} ${rows.length === 1 ? "response" : "responses"}${rows.length ? " · Newest first" : ""}`}
            </p>
          </div>
        </div>
        {rows.length > 0 && columns.length > 0 && (
          <div className="relative @min-[36rem]:w-60">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search names and answers"
              aria-label="Search names and answers"
              className="rounded-lg pl-9 dark:bg-background"
            />
          </div>
        )}
      </header>

      {refresh && columns.length > 0 ? <RefreshBar refresh={refresh} /> : null}
      <p className="sr-only" role="status" aria-live="polite">
        {arrivalMessage}
      </p>

      {!columns.length || !rows.length || !visible.length ? (
        <div className="px-6 py-12 text-center">
          <h3 className="font-display text-lg font-bold">
            {!columns.length
              ? "No questions yet"
              : !rows.length
                ? "No responses yet"
                : "No matching responses"}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
            {!columns.length
              ? "Add a question to start collecting answers."
              : !rows.length
                ? "Share the public link to start collecting responses here."
                : `No answers contain “${search.trim()}”.`}
          </p>
        </div>
      ) : (
        <>
          <div className="hidden @min-[36rem]:block">
            <Table aria-label="Submitted answers">
              <TableHeader className="bg-secondary/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-16 pl-5">
                    <span aria-label="Response number">#</span>
                  </TableHead>
                  <TableHead className="min-w-48">Sent by</TableHead>
                  <TableHead className="min-w-36">Sent</TableHead>
                  {columns.map((column) => (
                    <TableHead
                      key={column.id}
                      className="min-w-40 max-w-80 py-3 whitespace-normal [overflow-wrap:anywhere]"
                    >
                      {column.fieldLabel}
                      {column.isRequired && <span className="sr-only"> (required)</span>}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((row) => (
                  <TableRow
                    key={row.id}
                    className={cn(freshIds.has(row.id) && "animate-response-arrive")}
                  >
                    <TableCell className="py-4 pl-5 font-mono text-xs text-primary">
                      {row.number}
                    </TableCell>
                    <TableCell className="max-w-64 whitespace-normal">
                      <Respondent name={row.name} email={row.email} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.submittedAt ? format(new Date(row.submittedAt), "d MMM, h:mm a") : "–"}
                    </TableCell>
                    {columns.map((column) => (
                      <TableCell
                        key={column.id}
                        className="max-w-80 whitespace-pre-wrap [overflow-wrap:anywhere]"
                      >
                        {formatValue(row.values.get(column.id)) ?? (
                          <span className="text-muted-foreground">No answer</span>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <ul className="space-y-3 bg-background/50 p-3 @min-[36rem]:hidden">
            {visible.map((row) => (
              <li
                key={row.id}
                className={cn(
                  "rounded-xl border border-border bg-card p-4",
                  freshIds.has(row.id) && "animate-response-arrive",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
                  <h3 className="min-w-0">
                    <span className="sr-only">Response {row.number} from </span>
                    <Respondent name={row.name} email={row.email} />
                  </h3>
                  {row.submittedAt && (
                    <time dateTime={row.submittedAt} className="text-xs text-muted-foreground">
                      {format(new Date(row.submittedAt), "d MMM, h:mm a")}
                    </time>
                  )}
                </div>
                <dl className="mt-3 space-y-3 [overflow-wrap:anywhere]">
                  {columns.map((column) => (
                    <div key={column.id}>
                      <dt className="text-xs text-muted-foreground">{column.fieldLabel}</dt>
                      <dd className="mt-0.5 text-sm whitespace-pre-wrap">
                        {formatValue(row.values.get(column.id)) ?? "No answer"}
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default ResponsesTable;
