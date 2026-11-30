"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Inbox } from "lucide-react";

import DashboardShell from "~/components/dashboard/DashboardShell";
import PageHeader from "~/components/dashboard/PageHeader";
import EmptyState from "~/components/dashboard/EmptyState";
import ResponsesTable from "~/components/dashboard/ResponsesTable";
import { Button } from "~/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Skeleton } from "~/components/ui/skeleton";
import { useGetFields, useGetSubmissionsByFormId, useListForms } from "~/hooks/api/form";

function ResponsesPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { forms, isLoading: isFormsLoading, error: formsError } = useListForms();

  const formIdParam = searchParams.get("formId");
  const selectedFormId = formIdParam ?? forms?.[0]?.id;
  const selectedForm = forms?.find((form) => form.id === selectedFormId);

  useEffect(() => {
    if (!formIdParam && forms?.[0]?.id) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("formId", forms[0].id);
      router.replace(`${pathname}?${params.toString()}`);
    }
  }, [forms, formIdParam, pathname, router, searchParams]);

  const { fields, isLoading: isFieldsLoading, error: fieldsError } = useGetFields(selectedFormId);
  const {
    submissions,
    isLoading: isSubmissionsLoading,
    error: submissionsError,
    isFetching: isSubmissionsFetching,
    dataUpdatedAt,
    errorUpdatedAt,
    refetchSubmissions,
  } = useGetSubmissionsByFormId(selectedFormId);

  const picker =
    forms && forms.length > 0 ? (
      <>
        <Select
          value={selectedFormId}
          onValueChange={(value) => {
            const params = new URLSearchParams(searchParams.toString());
            params.set("formId", value);
            router.replace(`${pathname}?${params.toString()}`);
          }}
        >
          <SelectTrigger className="w-64 max-w-full" aria-label="Form">
            <SelectValue placeholder="Choose a form" />
          </SelectTrigger>
          <SelectContent>
            {forms.map((form) => (
              <SelectItem key={form.id} value={form.id}>
                {form.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedFormId ? (
          <Button variant="outline" asChild>
            <Link href={`/dashboard/forms/${selectedFormId}`}>Edit questions</Link>
          </Button>
        ) : null}
      </>
    ) : null;

  return (
    <DashboardShell>
      <PageHeader
        title="Responses"
        subtitle={
          selectedForm
            ? `Answers sent to "${selectedForm.title}". Pick another form to switch.`
            : "Pick a form to read the answers people sent."
        }
        right={picker}
      />

      {isFormsLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : formsError ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive">
          Couldn&apos;t load your forms: {formsError.message}
        </div>
      ) : !forms || forms.length === 0 ? (
        <EmptyState
          icon={<Inbox />}
          title="No forms yet"
          description="Responses appear here once you've made a form and people have answered it."
          action={
            <Button asChild>
              <Link href="/dashboard?create=1">Create a form</Link>
            </Button>
          }
        />
      ) : (
        <ResponsesTable
          key={selectedFormId}
          refresh={{
            isFetching: isSubmissionsFetching,
            dataUpdatedAt,
            errorUpdatedAt,
            onRefresh: () => void refetchSubmissions(),
          }}
          fields={fields}
          submissions={submissions}
          isLoading={isFieldsLoading || isSubmissionsLoading}
          error={fieldsError ?? submissionsError}
        />
      )}
    </DashboardShell>
  );
}

export default function ResponsesPage() {
  return (
    <Suspense
      fallback={
        <DashboardShell>
          <Skeleton className="h-10 w-56" />
          <Skeleton className="mt-8 h-72 w-full rounded-2xl" />
        </DashboardShell>
      }
    >
      <ResponsesPageContent />
    </Suspense>
  );
}
