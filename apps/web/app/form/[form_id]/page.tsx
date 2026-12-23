"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, FileText, LockKeyhole } from "lucide-react";
import { Brand, ChaiBuddy } from "~/components/Brand";
import { FormProgress } from "~/components/FormProgress";
import { Spinner } from "~/components/ui/spinner";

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
  const [step, setStep] = useState(0);
  const [backward, setBackward] = useState(false);
  const current = useRef<HTMLDivElement>(null);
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

  const question = visibleFields[step - 1];
  const last = step >= visibleFields.length;
  const pending = submitStatus === "pending";

  function goTo(next: number) {
    setMessage("");
    setBackward(next < step);
    setStep(next);
    requestAnimationFrame(() => current.current?.focus());
  }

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
    if (question?.isRequired && !String(values[question.id] ?? "").trim()) {
      setMessage("Please answer this question before continuing.");
      return;
    }
    if (!last) {
      goTo(step + 1);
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
            : String(values[field.id] ?? ""),
        })),
      },
      {
        onSuccess: () => {
          setSubmitted(true);
          setValues({});
          setRespondentName("");
          setRespondentEmail("");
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
      <header className="mb-7">
        <div className="flex flex-wrap items-center gap-3 text-[13px] text-muted-foreground">
          <FormStatusPill status={status} />
          <span className="flex items-center gap-1.5">
            <Clock3 aria-hidden className="size-3.5" />
            {status.detail}
          </span>
        </div>
        <h1 className="mt-5 font-display text-4xl leading-tight font-bold tracking-[-.045em] [overflow-wrap:anywhere] sm:text-5xl">
          {form.title}
        </h1>
        {form.description && (
          <p className="mt-2 leading-relaxed whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">
            {form.description}
          </p>
        )}
      </header>
      <section
        aria-label="Your response"
        className="overflow-hidden rounded-[22px] border-2 border-ink bg-card p-5 shadow-paper sm:p-8"
      >
        {submitted || closed || !fields.length ? (
          <div className="animate-arrive py-4 text-center" role="status">
            {submitted ? (
              <ChaiBuddy done className="mx-auto mb-5 w-36 border-b-2 border-ink" />
            ) : closed ? (
              <LockKeyhole className="mx-auto mb-5 size-8" />
            ) : (
              <FileText className="mx-auto mb-5 size-8" />
            )}
            <h2 className="font-display text-3xl font-bold tracking-tight">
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
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => {
                  setSubmitted(false);
                  goTo(0);
                }}
              >
                Submit another response
              </Button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <FormProgress step={step} total={visibleFields.length + 1} />
            <div
              key={step}
              ref={current}
              tabIndex={-1}
              className={`min-h-40 outline-none ${backward ? "slide-back" : "slide-forward"}`}
            >
              {!question ? (
                <>
                  <h2 className="font-display text-2xl font-bold tracking-tight sm:text-[28px]">
                    About you
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    The form owner sees these details with your answers.
                  </p>
                  <div className="mt-6 grid gap-4 text-sm font-semibold sm:grid-cols-2">
                    <label className="min-w-0">
                      Your name{" "}
                      <span className="text-xs font-normal text-muted-foreground">Required</span>
                      <Input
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
                        className="mt-2 h-11"
                      />
                    </label>
                    <label className="min-w-0">
                      Email{" "}
                      <span className="text-xs font-normal text-muted-foreground">Optional</span>
                      <Input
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
                        className="mt-2 h-11"
                      />
                    </label>
                  </div>
                </>
              ) : (
                <>
                  <ResponseField
                    prominent
                    field={question}
                    value={values[question.id]}
                    onChange={(value) => {
                      setMessage("");
                      setValues((previous) => ({ ...previous, [question.id]: value }));
                    }}
                  />
                  {!question.isRequired && (
                    <div className="mt-3 text-xs text-muted-foreground">
                      Optional
                      {values[question.id] !== undefined && (
                        <button
                          type="button"
                          className="ml-3 underline underline-offset-2"
                          onClick={() =>
                            setValues((prev) => {
                              const next = { ...prev };
                              delete next[question.id];
                              return next;
                            })
                          }
                        >
                          Clear answer
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
            {message && (
              <p role="alert" className="mt-4 text-sm text-destructive">
                {message}
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              {step > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={pending}
                  onClick={() => goTo(step - 1)}
                >
                  <ArrowLeft />
                  Back
                </Button>
              )}
              <Button type="submit" disabled={pending} className="ml-auto h-11 px-6">
                {pending ? (
                  <>
                    <Spinner />
                    Submitting…
                  </>
                ) : last ? (
                  <>
                    Submit response <Check />
                  </>
                ) : (
                  <>
                    Next <ArrowRight />
                  </>
                )}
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
    <main className="mx-auto min-h-svh max-w-[700px] px-5 py-7 sm:py-12">
      <Brand className="mb-10 text-[22px] sm:mb-14" />
      {isLoading ? (
        <div aria-label="Loading form" aria-busy="true" className="space-y-5">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : error || !form ? (
        <section className="rounded-2xl border bg-card p-6">
          <h1 className="font-display text-2xl font-bold">Couldn’t load this form</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Check the link with the person who shared it, or try again later.
          </p>
        </section>
      ) : (
        <FormResponse key={form.id} form={form} fields={fields ?? []} />
      )}
    </main>
  );
}
