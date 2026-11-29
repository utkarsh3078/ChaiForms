"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, FilePlus2, Plus, Search } from "lucide-react";

import DashboardShell from "~/components/dashboard/DashboardShell";
import PageHeader from "~/components/dashboard/PageHeader";
import EmptyState from "~/components/dashboard/EmptyState";
import CreateFormDialog from "~/components/dashboard/CreateFormDialog";
import { CopyLinkButton, publicFormPath } from "~/components/dashboard/CopyLinkButton";
import {
  FormStatusPill,
  getFormStatus,
  useNow,
  type FormState,
} from "~/components/dashboard/form-status";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Skeleton } from "~/components/ui/skeleton";
import { useListForms } from "~/hooks/api/form";
import { cn } from "~/lib/utils";

type StatusFilter = "all" | "open" | "closed";

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
];

const matchesFilter = (state: FormState, filter: StatusFilter) =>
  filter === "all" || (filter === "closed" ? state === "closed" : state !== "closed");

export default function FormsOverviewPage() {
  const { forms, isLoading, error } = useListForms();
  const now = useNow();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [openCreate, setOpenCreate] = useState(false);

  // Support /dashboard?create=1 deep links (the old /dashboard/forms page redirects here).
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("create") === "1") setOpenCreate(true);
  }, []);

  const rows = useMemo(
    () =>
      (forms ?? [])
        .map((form) => ({ form, status: getFormStatus(form.expiryTime, now) }))
        .sort(
          (a, b) =>
            new Date(b.form.createdAt ?? 0).getTime() - new Date(a.form.createdAt ?? 0).getTime(),
        ),
    [forms, now],
  );

  const counts = useMemo(
    () => ({
      all: rows.length,
      open: rows.filter((row) => row.status.state !== "closed").length,
      closed: rows.filter((row) => row.status.state === "closed").length,
    }),
    [rows],
  );

  const query = search.trim().toLowerCase();
  const visible = rows.filter(
    (row) =>
      matchesFilter(row.status.state, filter) &&
      (!query || row.form.title.toLowerCase().includes(query)),
  );

  const createButton = (
    <Button>
      <Plus />
      Create form
    </Button>
  );

  return (
    <DashboardShell>
      <PageHeader
        title="Forms"
        subtitle="Open a form to edit its questions, copy its link, or read the answers."
        right={<CreateFormDialog trigger={createButton} defaultOpen={openCreate} />}
      />

      {rows.length > 0 ? (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filter forms by status"
            className="inline-flex w-fit rounded-xl border border-border bg-card p-1"
          >
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={filter === item.value}
                onClick={() => setFilter(item.value)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  filter === item.value
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
                <span className="text-xs text-muted-foreground tabular-nums">
                  {counts[item.value]}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title"
              aria-label="Search forms by title"
              className="pl-9"
            />
          </div>
        </div>
      ) : null}

      {isLoading ? (
        <div className="overflow-hidden rounded-2xl border border-border">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 border-b border-border px-5 py-5 last:border-0">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-72 max-w-full" />
              </div>
              <Skeleton className="hidden h-8 w-40 sm:block" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive">
          Couldn&apos;t load your forms: {error.message}. Check that the API is running, then reload
          the page.
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<FilePlus2 />}
          title="Make your first form"
          description="Give it a title and a closing time, add your questions, then share the link. Answers show up here."
          action={<CreateFormDialog trigger={createButton} />}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No forms match"
          description={
            query
              ? `No ${filter === "all" ? "" : `${filter} `}form titles contain "${search.trim()}".`
              : `You don't have any ${filter} forms.`
          }
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
            >
              Show all forms
            </Button>
          }
        />
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-border bg-card">
          {visible.map(({ form, status }) => (
            <li
              key={form.id}
              className="relative flex flex-col gap-3 border-b border-border px-5 py-4 transition-colors last:border-0 hover:bg-accent/40 sm:flex-row sm:items-center sm:gap-6"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/dashboard/forms/${form.id}`}
                    className="truncate rounded-sm text-[15px] font-medium outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-none focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                  >
                    {form.title}
                  </Link>
                  <FormStatusPill status={status} />
                </div>
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {form.description || "No description"}
                </p>
              </div>

              <p className="text-sm text-muted-foreground tabular-nums sm:w-56 sm:text-right">
                {status.detail}
              </p>

              {/* relative z-10 lifts the actions above the row's stretched link */}
              <div className="relative z-10 flex items-center gap-1">
                <CopyLinkButton formId={form.id} variant="ghost" iconOnly label={`Copy link to ${form.title}`} />
                <Button variant="ghost" size="icon-sm" asChild>
                  <a
                    href={publicFormPath(form.id)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open the public page for ${form.title} in a new tab`}
                    title="Open public page"
                  >
                    <ExternalLink />
                  </a>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/dashboard/forms/${form.id}/submissions`}>Responses</Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardShell>
  );
}
