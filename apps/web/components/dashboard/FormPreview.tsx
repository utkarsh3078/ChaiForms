"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Eye, RotateCcw } from "lucide-react";
import { FormProgress } from "~/components/FormProgress";
import { RESPONDENT_QUESTIONS, ResponseField } from "~/components/ResponseField";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import type { RouterOutputs } from "@repo/trpc/client";

type Fields = RouterOutputs["form"]["getFields"];

export function FormPreview({
  title,
  fields,
  activeId,
  onSelect,
  loading,
  empty,
}: {
  title: string;
  fields: Fields;
  activeId: string;
  onSelect: (id: string) => void;
  loading: boolean;
  empty: boolean;
}) {
  const [draft, setDraft] = useState<Record<string, string | boolean>>({});
  const step = fields.findIndex((f) => f.id === activeId) + 1;
  const current = fields[step - 1];
  return (
    <aside
      id="form-preview"
      aria-labelledby="preview-heading"
      className="min-w-0 scroll-mt-20 overflow-hidden rounded-2xl border border-ink bg-card shadow-press xl:sticky xl:top-6"
    >
      <div className="flex items-center gap-2.5 border-b border-ink bg-grape/55 px-5 py-4">
        <Eye aria-hidden className="size-4" />
        <h2 id="preview-heading" className="font-display text-base font-bold">
          Form preview
        </h2>
        <span className="ml-auto text-xs text-foreground/70">Answers aren’t saved</span>
      </div>
      <div className="p-5 sm:p-6">
        <p className="mb-4 truncate font-display text-2xl font-bold tracking-tight">{title}</p>
        {loading ? (
          <Skeleton className="h-32" />
        ) : empty ? (
          <p className="border-t pt-4 text-sm text-muted-foreground">
            Questions you add appear here.
          </p>
        ) : (
          <>
            <FormProgress step={step} total={fields.length + 1} />
            <div key={activeId} className="min-h-36 animate-arrive" aria-live="polite">
              {current ? (
                <ResponseField
                  field={current}
                  prominent
                  value={draft[current.id]}
                  onChange={(value) => setDraft({ ...draft, [current.id]: value })}
                />
              ) : (
                <div className="space-y-4">
                  <h3 className="font-display text-xl font-bold">About you</h3>
                  {RESPONDENT_QUESTIONS.map((field) => (
                    <ResponseField
                      key={field.fieldKey}
                      field={field}
                      value={draft[field.fieldKey]}
                      onChange={(value) => setDraft({ ...draft, [field.fieldKey]: value })}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="mt-7 flex justify-between">
              <Button
                variant="ghost"
                disabled={step === 0}
                onClick={() => onSelect(fields[step - 2]?.id ?? "about")}
              >
                <ArrowLeft />
                Back
              </Button>
              {step === fields.length ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setDraft({});
                    onSelect("about");
                  }}
                >
                  <RotateCcw />
                  Restart
                </Button>
              ) : (
                <Button onClick={() => onSelect(fields[step]!.id)}>
                  Next
                  <ArrowRight />
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
