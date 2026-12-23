"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, Plus, Search, Inbox, Clock3 } from "lucide-react";

import { getTemplateId } from "@repo/trpc/client/templates";
import { TemplateGallery } from "~/components/TemplateGallery";
import { WorkflowArt } from "~/components/WorkflowArt";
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
import { useAnalytics, useListForms } from "~/hooks/api/form";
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
  const { data } = useAnalytics(30);
  const totals = new Map(data?.perForm.map((form) => [form.formId, form.responses]));
  const now = useNow();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [openCreate, setOpenCreate] = useState(false);
  const [template, setTemplate] = useState<ReturnType<typeof getTemplateId>>();

  // Support /dashboard?create=1 deep links (the old /dashboard/forms page redirects here).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("create") === "1") {
      setOpenCreate(true);
      setTemplate(getTemplateId(params.get("template")));
      window.history.replaceState(null, "", "/dashboard");
    }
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
    <>
      <PageHeader
        title="Forms"
        subtitle="Manage your questions, share links, and review responses."
        right={
          <CreateFormDialog
            trigger={createButton}
            defaultOpen={openCreate}
            templateId={template}
            onDismiss={() => {
              setTemplate(undefined);
              setOpenCreate(false);
            }}
          />
        }
      />

      {rows.length > 0 ? (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filter forms by status"
            className="inline-flex w-fit rounded-xl border border-input bg-card p-1"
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
                    ? "bg-ink text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
                <span className="text-xs opacity-80 tabular-nums">{counts[item.value]}</span>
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
            <div
              key={i}
              className="flex items-center gap-4 border-b border-border px-5 py-5 last:border-0"
            >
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
        <>
          <section className="dot-paper flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-ink bg-card px-5 py-12 shadow-press md:py-16">
            <WorkflowArt step="build" className="w-28" />
            <div className="max-w-sm text-center sm:text-left">
              <h2 className="font-display text-[28px] font-bold tracking-tight">
                Create your first form
              </h2>
              <p className="mt-2 mb-5 text-[15px] leading-relaxed text-muted-foreground">
                Start with a blank form or pick a template below. You can edit every question before
                you share.
              </p>
              <CreateFormDialog
                trigger={
                  <Button>
                    <Plus />
                    Blank form
                  </Button>
                }
              />
            </div>
          </section>
          <h2 className="mt-10 mb-5 font-display text-2xl font-bold tracking-tight">
            Start with a template
          </h2>
          <TemplateGallery dashboard />
        </>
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
        <ul className="grid gap-5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {visible.map(({ form, status }) => (
            <li
              key={form.id}
              className="relative flex min-w-0 animate-arrive flex-col rounded-2xl border border-ink bg-card p-5 shadow-press transition-shadow hover:shadow-paper"
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={cn(
                    "grid size-10 place-items-center rounded-xl border border-ink",
                    status.state === "closed" ? "bg-muted" : "bg-grape",
                  )}
                >
                  <FileText className="size-5" />
                </span>
                <FormStatusPill status={status} />
              </div>
              <h2 className="mt-5">
                <Link
                  href={`/dashboard/forms/${form.id}`}
                  className="line-clamp-2 font-display text-[23px] leading-tight font-bold tracking-[-.035em] [overflow-wrap:anywhere] after:absolute after:inset-0 after:rounded-2xl"
                  title={form.title}
                >
                  {form.title}
                </Link>
              </h2>
              <p className="mt-1 mb-5 line-clamp-2 text-sm leading-6 text-muted-foreground [overflow-wrap:anywhere]">
                {form.description}
              </p>
              <p className="mt-auto flex items-center gap-1.5 pb-4 text-[13px] text-muted-foreground tabular-nums">
                <Clock3 className="size-3.5" />
                {status.detail}
              </p>
              <div className="relative z-10 flex items-center gap-1 border-t pt-3">
                <Button variant="ghost" size="sm" className="mr-auto -ml-2" asChild>
                  <Link href={`/dashboard/forms/${form.id}/submissions`}>
                    <Inbox /> Responses {totals.get(form.id)?.toLocaleString()}
                  </Link>
                </Button>
                <CopyLinkButton
                  formId={form.id}
                  variant="ghost"
                  iconOnly
                  label={`Copy link to ${form.title}`}
                />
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
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
