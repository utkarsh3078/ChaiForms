"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  CircleCheck,
  Download,
  FileText,
  Inbox,
  Plus,
  RefreshCw,
} from "lucide-react";
import { format } from "date-fns";
import { ResponseChart } from "~/components/dashboard/ResponseChart";
import PageHeader from "~/components/dashboard/PageHeader";
import EmptyState from "~/components/dashboard/EmptyState";
import { Button } from "~/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Skeleton } from "~/components/ui/skeleton";
import { useAnalytics } from "~/hooks/api/form";
import { cn } from "~/lib/utils";

const ranges = [7, 30, 90] as const;
type Range = (typeof ranges)[number];
type Analytics = NonNullable<ReturnType<typeof useAnalytics>["data"]>;

function exportDaily(daily: Analytics["daily"], formId: string) {
  const csv = ["Date (UTC),Responses", ...daily.map((row) => `${row.date},${row.responses}`)].join(
    "\r\n",
  );
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `chaiforms-${formId}-${daily[0]?.date}-to-${daily.at(-1)?.date}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Metrics({ totals, days }: { totals: Analytics["totals"]; days: number }) {
  const metrics = [
    { label: "Total forms", n: totals.forms, icon: FileText, color: "bg-grape" },
    { label: "Open forms", n: totals.openForms, icon: CircleCheck, color: "bg-mint" },
    { label: "All responses", n: totals.responses, icon: Inbox, color: "bg-peach" },
    { label: `Last ${days} days`, n: totals.periodResponses, icon: CalendarDays, color: "bg-sun" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:gap-5">
      {metrics.map(({ label, n, icon: Icon, color }) => (
        <div
          key={label}
          className="relative flex flex-col gap-1 rounded-2xl border border-ink bg-card p-4 shadow-press xl:p-5"
        >
          <dt className="flex items-center justify-between gap-1 text-[13px] font-medium text-muted-foreground sm:text-sm">
            {label}
            <span
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-lg border border-ink sm:size-9",
                color,
              )}
            >
              <Icon className="size-4 sm:size-[18px]" />
            </span>
          </dt>
          <dd
            key={n}
            className="animate-arrive font-display text-3xl font-bold tracking-[-.04em] tabular-nums sm:text-[38px]"
          >
            {n.toLocaleString()}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Activity({ data, updating }: { data: Analytics; updating: boolean }) {
  const [selection, setSelection] = useState("all");
  const selected = data.perForm.find((f) => f.formId === selection);
  const counts = new Map(selected?.daily.map((row) => [row.date, row.responses]));
  const daily = selected
    ? data.daily.map(({ date }) => ({ date, responses: counts.get(date) ?? 0 }))
    : data.daily;
  const count = selected?.periodResponses ?? data.totals.periodResponses;
  const days = daily.length;

  return (
    <>
      <Metrics totals={data.totals} days={days} />
      <section
        className="mt-6 rounded-2xl border border-ink bg-card p-4 shadow-press sm:p-6"
        aria-labelledby="activity-title"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-[-.035em]" id="activity-title">
              Response activity
            </h2>
            <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">
              <strong className="font-semibold text-ink">
                {count.toLocaleString()} {count === 1 ? "response" : "responses"}
              </strong>{" "}
              in {days} days · UTC
            </p>
          </div>
          <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
            <Select value={selected?.formId ?? "all"} onValueChange={setSelection}>
              <SelectTrigger aria-label="Filter chart by form" className="min-w-0 flex-1 sm:w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end" className="max-w-[min(360px,85vw)]">
                <SelectItem value="all">All forms</SelectItem>
                {data.perForm.map((f) => (
                  <SelectItem key={f.formId} value={f.formId}>
                    {f.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              disabled={updating}
              aria-label="Download daily responses CSV"
              title="Download daily responses CSV"
              onClick={() => exportDaily(daily, selected?.formId ?? "all")}
            >
              <Download />
            </Button>
          </div>
        </div>
        {count > 0 ? (
          <ResponseChart daily={daily} />
        ) : (
          <div className="grid min-h-[230px] place-items-center rounded-xl bg-muted/60 p-5 text-center">
            <div className="max-w-sm">
              <ChartNoAxesCombined className="mx-auto mb-3 size-8" />
              <h3 className="font-semibold">No responses in this period</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {(selected?.responses ?? data.totals.responses) > 0
                  ? "Try a longer range to see earlier responses."
                  : "New responses will appear here as people submit your form."}
              </p>
              <Link
                href={selected ? `/dashboard/forms/${selected.formId}` : "/dashboard"}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4"
              >
                {selected ? "Open form" : "Go to forms"}
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        )}
      </section>
      <section
        className="mt-6 overflow-hidden rounded-2xl border border-ink bg-card shadow-press"
        aria-labelledby="forms-heading"
      >
        <h2
          className="px-5 pt-5 pb-4 font-display text-2xl font-bold tracking-[-.035em] sm:px-6"
          id="forms-heading"
        >
          Responses by form
        </h2>
        <table className="w-full table-fixed text-left text-sm tabular-nums">
          <thead className="border-y bg-muted/60 text-xs text-muted-foreground">
            <tr className="[&>th]:px-2 [&>th]:py-3 [&>th]:font-medium">
              <th className="pl-5! sm:pl-6!">Form</th>
              <th className="w-24 sm:w-[23%]">Last {days} days</th>
              <th className="w-16 text-right sm:w-[13%]">All time</th>
              <th className="hidden w-[24%] pl-6! xl:table-cell">Last response</th>
              <th className="w-10 sm:w-14">
                <span className="sr-only">Inbox</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.perForm.map((form) => (
              <tr
                key={form.formId}
                className="group relative hover:bg-muted/50 [&>td]:px-2 [&>td]:py-4"
              >
                <td className="pl-5! font-medium sm:pl-6!">
                  <Link
                    href={`/dashboard/forms/${form.formId}/submissions`}
                    className="block truncate after:absolute after:inset-0 hover:underline"
                    title={form.title}
                  >
                    {form.title}
                  </Link>
                  <span className="mt-1 block text-xs font-normal text-muted-foreground">
                    {form.open ? "Open" : "Closed"}
                  </span>
                  {form.lastResponseAt && (
                    <span className="mt-1 block text-xs font-normal text-muted-foreground xl:hidden">
                      Last on {format(new Date(form.lastResponseAt), "d MMM yy")}
                    </span>
                  )}
                </td>
                <td>
                  <div className="flex items-center gap-3">
                    <span>{form.periodResponses.toLocaleString()}</span>
                    <div className="hidden h-2 flex-1 overflow-hidden rounded-full bg-secondary sm:block">
                      <div
                        className="h-full origin-left rounded-full bg-[#aa91eb] transition-transform duration-500"
                        style={{
                          transform: `scaleX(${form.periodResponses / Math.max(1, data.perForm[0]?.periodResponses ?? 0)})`,
                        }}
                      />
                    </div>
                  </div>
                </td>
                <td className="text-right">{form.responses.toLocaleString()}</td>
                <td className="hidden pl-6! text-muted-foreground xl:table-cell">
                  {form.lastResponseAt
                    ? format(new Date(form.lastResponseAt), "d MMM yyyy, h:mm a")
                    : "No responses"}
                </td>
                <td>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

export default function AnalyticsPage() {
  const [days, setDays] = useState<Range>(30);
  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useAnalytics(days);
  return (
    <>
      <PageHeader
        title="Analytics"
        subtitle="Track daily submissions and compare your forms."
        right={
          <>
            <div
              className="relative isolate grid grid-cols-3 rounded-xl border border-input bg-card p-1"
              role="group"
              aria-label="Date range"
            >
              <div
                aria-hidden
                className="absolute top-1 bottom-1 left-1 -z-10 w-[calc((100%-8px)/3)] rounded-lg bg-ink transition-transform duration-200"
                style={{ transform: `translateX(${ranges.indexOf(days) * 100}%)` }}
              />
              {ranges.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={days === n}
                  onClick={() => setDays(n)}
                  className="rounded-lg px-3 py-2 text-[13px] font-medium transition-colors aria-pressed:text-white"
                >
                  {n} days
                </button>
              ))}
            </div>
            <Button
              size="icon"
              variant="outline"
              disabled={isFetching}
              onClick={() => void refetch()}
              title="Refresh analytics"
              aria-label="Refresh analytics"
            >
              <RefreshCw className={cn(isFetching && "motion-safe:animate-spin")} />
            </Button>
          </>
        }
      />
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-destructive/40 bg-card p-4 text-sm text-destructive"
        >
          {data
            ? "Couldn’t refresh analytics. Showing the last available data."
            : "Couldn’t load analytics."}
          <Button variant="outline" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      )}
      {isLoading ? (
        <div aria-label="Loading analytics" aria-busy="true">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="mt-6 h-96 rounded-2xl" />
        </div>
      ) : (
        data &&
        (data.totals.forms ? (
          <Activity data={data} updating={isPlaceholderData} />
        ) : (
          <div className="grid gap-6">
            <Metrics totals={data.totals} days={days} />
            <EmptyState
              icon={<ChartNoAxesCombined />}
              title="Your first report starts with a form"
              description="Once you create a form, you’ll see daily trends, response totals, and the most active forms here."
              action={
                <Button asChild>
                  <Link href="/dashboard?create=1">
                    <Plus />
                    Create a form
                  </Link>
                </Button>
              }
            />
          </div>
        ))
      )}
    </>
  );
}
