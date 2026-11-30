"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Inbox, Search } from "lucide-react";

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
  values: { formFieldId: string; value: string }[];
};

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
}: {
  fields: Field[] | undefined;
  submissions: Submission[] | undefined;
  isLoading: boolean;
  error: { message: string } | null | undefined;
}) {
  const [search, setSearch] = useState("");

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
      values: new Map(submission.values.map((item) => [item.formFieldId, item.value])),
    }));
  }, [submissions]);

  const query = search.trim().toLowerCase();
  const visible = query
    ? rows.filter((row) =>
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
              placeholder="Search answers"
              aria-label="Search answers"
              className="rounded-lg pl-9 dark:bg-background"
            />
          </div>
        )}
      </header>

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
                  <TableRow key={row.id}>
                    <TableCell className="py-4 pl-5 font-mono text-xs text-primary">
                      {row.number}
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
              <li key={row.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                  <h3 className="font-display font-bold">Response #{row.number}</h3>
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
