"use client";

import React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Clock3, ExternalLink, Inbox, ListChecks } from "lucide-react";

import DashboardShell from "~/components/dashboard/DashboardShell";
import PageHeader from "~/components/dashboard/PageHeader";
import EmptyState from "~/components/dashboard/EmptyState";
import { CopyLinkButton, publicFormPath, useOrigin } from "~/components/dashboard/CopyLinkButton";
import { FormStatusPill, getFormStatus, useNow } from "~/components/dashboard/form-status";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { useGetFields, useGetSubmissionsByFormId, useListForms } from "~/hooks/api/form";
import { cn } from "~/lib/utils";

type Section = "questions" | "responses";

export function FormDetailLayout({
  formId,
  active,
  children,
}: {
  formId: string | undefined;
  active: Section;
  children: React.ReactNode;
}) {
  const { forms, isLoading, error } = useListForms();
  const { fields } = useGetFields(formId);
  const { submissions } = useGetSubmissionsByFormId(formId);
  const now = useNow();
  const origin = useOrigin();

  const form = forms?.find((item) => item.id === formId);
  const back = { href: "/dashboard", label: "All forms" };

  if (isLoading) {
    return (
      <DashboardShell>
        <Skeleton className="mb-4 h-4 w-24" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
        <Skeleton className="mt-8 h-12 w-full rounded-xl" />
        <Skeleton className="mt-8 h-64 w-full rounded-2xl" />
      </DashboardShell>
    );
  }

  if (error || !form || !formId) {
    return (
      <DashboardShell>
        <PageHeader title="Form not found" back={back} />
        <EmptyState
          title={error ? "Couldn't load this form" : "This form isn't in your account"}
          description={
            error
              ? `${error.message}. Check that the API is running, then reload the page.`
              : "It may have been created by someone else, or the link is wrong. Pick a form from your list instead."
          }
          action={
            <Button asChild variant="outline">
              <Link href="/dashboard">Go to all forms</Link>
            </Button>
          }
        />
      </DashboardShell>
    );
  }

  const status = getFormStatus(form.expiryTime, now);
  const publicUrl = `${origin}${publicFormPath(form.id)}`;

  const tabs: { id: Section; label: string; href: string; count?: number }[] = [
    {
      id: "questions",
      label: "Questions",
      href: `/dashboard/forms/${form.id}`,
      count: fields?.length,
    },
    {
      id: "responses",
      label: "Responses",
      href: `/dashboard/forms/${form.id}/submissions`,
      count: submissions?.length,
    },
  ];

  return (
    <DashboardShell>
      <PageHeader
        back={back}
        title={<span className="[overflow-wrap:anywhere]">{form.title}</span>}
        subtitle={
          form.description && <p className="[overflow-wrap:anywhere]">{form.description}</p>
        }
        right={
          <Button variant="outline" asChild>
            <a href={publicFormPath(form.id)} target="_blank" rel="noreferrer">
              <ExternalLink />
              Open public page
            </a>
          </Button>
        }
      />

      <div className="-mt-3 mb-6 flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <FormStatusPill status={status} />
          <span className="inline-flex items-center gap-2 tabular-nums">
            <Clock3 aria-hidden className="size-4" />
            {status.detail}
          </span>
          {form.createdAt ? (
            <span>Created {format(new Date(form.createdAt), "d MMM yyyy")}</span>
          ) : null}
        </div>

        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border bg-background py-1 pr-1 pl-3 xl:w-80 xl:shrink-0">
          <span className="sr-only">Public link: </span>
          <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground" title={publicUrl}>
            {publicUrl || publicFormPath(form.id)}
          </span>
          <CopyLinkButton formId={form.id} variant="secondary" />
        </div>
      </div>

      <nav
        aria-label="Form sections"
        className="mb-6 inline-flex max-w-full gap-1 rounded-xl border border-border bg-card p-1"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={active === tab.id ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
              active === tab.id
                ? "bg-secondary font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.id === "questions" ? (
              <ListChecks aria-hidden className="hidden size-4 sm:block" />
            ) : (
              <Inbox aria-hidden className="hidden size-4 sm:block" />
            )}
            {tab.label}
            {typeof tab.count === "number" ? (
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                {tab.count}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>

      {children}
    </DashboardShell>
  );
}

export default FormDetailLayout;
