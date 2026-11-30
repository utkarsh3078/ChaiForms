"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  FileText,
  ListChecks,
  LockKeyhole,
  UserRound,
} from "lucide-react";

import { isNameQuestion, ResponseField } from "~/components/ResponseField";
import { FormStatusPill, getFormStatus } from "~/components/dashboard/form-status";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Skeleton } from "~/components/ui/skeleton";
import { useCreateSubmission, useGetFormById } from "~/hooks/api/form";

type PublicFormData = ReturnType<typeof useGetFormById>;

function FormResponse({
  form,
  fields,
}: {
  form: NonNullable<PublicFormData["form"]>;
  fields: NonNullable<PublicFormData["fields"]>;
}) {
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [respondentName, setRespondentName] = useState("");
  const [respondentEmail, setRespondentEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [serverClosed, setServerClosed] = useState(false);
  const [message, setMessage] = useState("");
  const [now, setNow] = useState(Date.now);
  const { createSubmission, status: submitStatus } = useCreateSubmission();
  const expires = new Date(form.expiryTime).getTime();
  const status = getFormStatus(form.expiryTime, serverClosed ? Math.max(expires, now) : now);
  const closed = status.state === "closed";
  const sortedFields = fields.slice().sort((a, b) => Number(a.index) - Number(b.index));
  // A question that just asks for the person's name is answered by "About you", so it isn't
  // asked twice. It's hidden here and filled in from the name they typed.
  const nameFieldIds = new Set(fields.filter(isNameQuestion).map((field) => field.id));
  const visibleFields = sortedFields.filter((field) => !nameFieldIds.has(field.id));

  useEffect(() => {
    if (closed) return;
    const timer = window.setTimeout(
      () => setNow(Date.now()),
      Math.min(60_000, Math.max(1, expires - Date.now())),
    );
    return () => window.clearTimeout(timer);
  }, [closed, expires, now]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (closed || submitStatus === "pending" || !fields.length) return;
    if (Date.now() >= expires) {
      setNow(Date.now());
      return;
    }
    if (!respondentName.trim()) {
      setMessage("Enter your name so the form owner knows who sent this.");
      return;
    }
    setMessage("");
    createSubmission(
      {
        formId: form.id,
        respondentName: respondentName.trim(),
        respondentEmail: respondentEmail.trim() || undefined,
        values: fields.map((field) => ({
          formFieldId: field.id,
          value: nameFieldIds.has(field.id)
            ? respondentName.trim()
            : String(values[field.id] ?? (field.type === "YES_NO" ? false : "")),
        })),
      },
      {
        onSuccess: () => {
          setSubmitted(true);
          setValues({});
        },
        onError: (error) => {
          if (/closed|expired/i.test(error.message)) setServerClosed(true);
          else setMessage(error.message || "Couldn’t submit your response. Please try again.");
        },
      },
    );
  }

  return (
    <>
      <header className="pb-7 sm:pb-9">
        <FormStatusPill status={status} />
        <h1 className="mt-4 font-display text-3xl leading-tight font-bold tracking-[-0.025em] [overflow-wrap:anywhere] sm:text-4xl">
          {form.title}
        </h1>
        {form.description && (
          <p className="mt-2 max-w-prose text-[15px] leading-relaxed whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">
            {form.description}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <ListChecks aria-hidden className="size-4 text-primary" />
            {fields.length} {fields.length === 1 ? "question" : "questions"}
          </span>
          <span className="inline-flex items-center gap-2">
            <Clock3 aria-hidden className="size-4" />
            {status.detail}
          </span>
        </div>
      </header>

      <section
        aria-labelledby="response-title"
        className="rounded-2xl border border-border bg-card"
      >
        {submitted || closed || !fields.length ? (
          <div role="status" className="p-6 sm:p-8">
            <div className="mb-4 grid size-11 place-items-center rounded-xl bg-secondary text-primary">
              {submitted ? (
                <Check aria-hidden />
              ) : closed ? (
                <LockKeyhole aria-hidden />
              ) : (
                <FileText aria-hidden />
              )}
            </div>
            <h2 id="response-title" className="font-display text-2xl font-bold">
              {submitted
                ? "Response received"
                : closed
                  ? "This form is closed"
                  : "No questions yet"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {submitted
                ? "Thanks for sharing your answers."
                : closed
                  ? "The deadline has passed. This form has stopped accepting responses."
                  : "Check back after the form owner adds a question."}
            </p>
            {submitted && !closed && (
              <Button variant="outline" className="mt-5" onClick={() => setSubmitted(false)}>
                Submit another response
              </Button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="flex items-center gap-3 border-b border-border px-5 py-5 sm:px-8">
              <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                <FileText aria-hidden className="size-4" />
              </span>
              <h2 id="response-title" className="font-display text-xl font-bold tracking-tight">
                Your response
              </h2>
            </div>
            <div className="divide-y divide-border/75 px-5 sm:px-8">
              <div role="group" aria-labelledby="about-you" className="py-5 sm:py-6">
                <h3 id="about-you" className="flex items-center gap-2 text-sm font-semibold">
                  <UserRound aria-hidden className="size-4 text-primary" />
                  About you
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Shown to the form owner with your answers.
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label
                      htmlFor="respondent-name"
                      className="block text-sm leading-6 font-semibold"
                    >
                      Your name
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        Required
                      </span>
                    </label>
                    <Input
                      id="respondent-name"
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={120}
                      value={respondentName}
                      onChange={(event) => {
                        setMessage("");
                        setRespondentName(event.target.value);
                      }}
                      placeholder="Your full name"
                      className="mt-2 h-11 rounded-lg border-input px-3.5 dark:bg-background"
                    />
                  </div>
                  <div className="min-w-0">
                    <label
                      htmlFor="respondent-email"
                      className="block text-sm leading-6 font-semibold"
                    >
                      Email
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        Optional
                      </span>
                    </label>
                    <Input
                      id="respondent-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      maxLength={255}
                      value={respondentEmail}
                      onChange={(event) => {
                        setMessage("");
                        setRespondentEmail(event.target.value);
                      }}
                      placeholder="you@example.com"
                      className="mt-2 h-11 rounded-lg border-input px-3.5 dark:bg-background"
                    />
                  </div>
                </div>
              </div>
              {visibleFields.map((field) => (
                <div key={field.id} className="py-5 sm:py-6">
                  <ResponseField
                    field={field}
                    value={values[field.id]}
                    onChange={(value) => {
                      setMessage("");
                      setValues((previous) => ({ ...previous, [field.id]: value }));
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-4 rounded-b-2xl border-t border-border bg-secondary/35 px-5 py-4 sm:px-8">
              {message && (
                <p role="alert" className="min-w-0 flex-1 text-sm text-destructive">
                  {message}
                </p>
              )}
              <Button
                type="submit"
                disabled={submitStatus === "pending"}
                className="w-full sm:w-auto"
              >
                {submitStatus === "pending" ? "Submitting…" : "Submit response"}{" "}
                <ArrowRight aria-hidden />
              </Button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}

export default function PublicFormPage() {
  const { form_id: id } = useParams<{ form_id: string }>();
  const { form, fields, isLoading, error } = useGetFormById(id);

  return (
    <div className="min-h-svh bg-background">
      <div className="border-b border-border bg-sidebar">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-4 sm:px-8">
          <Link
            href="/"
            className="rounded-sm font-display text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-ring"
          >
            ChaiForms
          </Link>
        </div>
      </div>
      <main className="mx-auto w-full max-w-3xl px-4 pt-7 pb-14 sm:px-8 sm:pt-10">
        {isLoading ? (
          <div aria-label="Loading form" aria-busy="true" className="space-y-5">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-80 rounded-2xl" />
          </div>
        ) : error || !form ? (
          <section className="rounded-2xl border border-border bg-card p-6">
            <h1 className="font-display text-2xl font-bold">
              {error ? "Couldn’t load this form" : "Form not found"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {error?.message || "Check the link with the person who shared it."}
            </p>
          </section>
        ) : (
          <FormResponse key={form.id} form={form} fields={fields ?? []} />
        )}
      </main>
    </div>
  );
}
