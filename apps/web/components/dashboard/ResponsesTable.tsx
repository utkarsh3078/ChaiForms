"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Inbox, Search } from "lucide-react";

import EmptyState from "~/components/dashboard/EmptyState";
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

  if (columns.length === 0) {
    return (
      <EmptyState
        icon={<Inbox />}
        title="No questions yet"
        description="Add questions to this form first. Each question becomes a column here."
      />
    );
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<Inbox />}
        title="No responses yet"
        description="Share the form's public link. Each answer people send appears here as a row. Reload the page to check for new ones."
      />
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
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
            className="pl-9"
          />
        </div>
        <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {query
            ? `${visible.length} of ${rows.length} responses match`
            : `${rows.length} ${rows.length === 1 ? "response" : "responses"}, newest first`}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-14 pl-5 text-muted-foreground">#</TableHead>
              <TableHead className="w-44 text-muted-foreground">Sent</TableHead>
              {columns.map((column) => (
                <TableHead key={column.id} className="min-w-40 text-muted-foreground">
                  {column.fieldLabel}
                  {column.isRequired ? (
                    <span className="sr-only"> (required)</span>
                  ) : null}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length + 2}
                  className="py-10 text-center text-sm text-muted-foreground"
                >
                  No answers contain &ldquo;{search.trim()}&rdquo;.
                </TableCell>
              </TableRow>
            ) : (
              visible.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="pl-5 text-muted-foreground tabular-nums">
                    {row.number}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {row.submittedAt ? format(new Date(row.submittedAt), "d MMM, h:mm a") : "–"}
                  </TableCell>
                  {columns.map((column) => {
                    const value = formatValue(row.values.get(column.id));
                    return (
                      <TableCell key={column.id} className="max-w-80 whitespace-normal break-words">
                        {value ?? <span className="text-muted-foreground">No answer</span>}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default ResponsesTable;
