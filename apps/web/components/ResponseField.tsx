import { useId } from "react";
import { Rating } from "~/components/Rating";
import { Check, X } from "lucide-react";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";

const NAME_LABEL = /^(your |full |your full )?name\??$/i;

/**
 * True for a form question that only asks for the respondent's name. The public form answers it
 * from the "About you" name instead of asking twice.
 */
export function isNameQuestion(field: { fieldKey: string; fieldLabel: string; type: string }) {
  return (
    field.type === "TEXT" && (field.fieldKey === "name" || NAME_LABEL.test(field.fieldLabel.trim()))
  );
}

/** The "About you" questions every public form asks before the form's own questions. */
export const RESPONDENT_QUESTIONS = [
  {
    fieldLabel: "Your name",
    fieldKey: "name",
    type: "TEXT",
    description: null,
    isRequired: true,
  },
  {
    fieldLabel: "Email",
    fieldKey: "respondent_email",
    type: "EMAIL",
    description: null,
    isRequired: false,
  },
] as const;

type Question = {
  fieldLabel: string;
  fieldKey: string;
  type: string;
  description: string | null;
  isRequired: boolean | null;
};

export function ResponseField({
  field,
  value,
  onChange,
  prominent,
}: {
  field: Question;
  prominent?: boolean;
  value?: string | boolean;
  onChange?: (value: string | boolean) => void;
}) {
  const id = useId();
  const hint = field.description ? `${id}-hint` : undefined;
  const isName = isNameQuestion(field);
  const type = isName ? "TEXT" : field.type;
  const textValue = typeof value === "string" ? value : "";
  const inputTypes: Record<string, string> = {
    TEXT: "text",
    EMAIL: "email",
    NUMBER: "number",
    DATE: "date",
    PASSWORD: "password",
  };
  const sharedProps = {
    id,
    "aria-describedby": hint,
    required: Boolean(field.isRequired),
    value: textValue,
    readOnly: !onChange,
  };

  return (
    <div className="min-w-0">
      <label
        id={id + "-label"}
        htmlFor={type === "RATING" || type === "YES_NO" ? undefined : id}
        className={
          prominent
            ? "block font-display text-2xl font-bold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-[28px]"
            : "block text-sm leading-6 font-semibold [overflow-wrap:anywhere]"
        }
      >
        {field.fieldLabel}
        {field.isRequired && (
          <span className="ml-2 font-sans text-xs font-normal tracking-normal text-muted-foreground">
            Required
          </span>
        )}
      </label>
      {field.description && (
        <p
          id={hint}
          className="mt-1 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]"
        >
          {field.description}
        </p>
      )}
      {type === "RATING" ? (
        <div className="mt-5 max-w-[460px]">
          <Rating
            value={Number(value ?? 0)}
            onChange={(score) => onChange?.(String(score))}
            required={Boolean(field.isRequired)}
            labelId={id + "-label"}
          />
        </div>
      ) : type === "YES_NO" ? (
        <div
          className="mt-4 flex max-w-[400px] gap-3"
          role="radiogroup"
          aria-labelledby={id + "-label"}
          aria-describedby={hint}
        >
          {[true, false].map((answer) => {
            const Icon = answer ? Check : X;
            return (
              <label key={String(answer)} className="flex-1 cursor-pointer">
                <input
                  type="radio"
                  className="peer sr-only"
                  name={id}
                  required={Boolean(field.isRequired)}
                  value={String(answer)}
                  checked={value === answer}
                  onChange={() => onChange?.(answer)}
                />
                <span className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-input bg-card text-sm font-medium transition hover:bg-accent peer-checked:border-ink peer-checked:bg-sun peer-checked:shadow-press peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                  <Icon className="size-4" />
                  {answer ? "Yes" : "No"}
                </span>
              </label>
            );
          })}
        </div>
      ) : type === "TEXT" && field.description && !isName ? (
        <Textarea
          {...sharedProps}
          placeholder="Write your answer"
          onChange={(event) => onChange?.(event.target.value)}
          className="mt-4 min-h-24 rounded-lg border-input px-3.5 py-3 dark:bg-background"
        />
      ) : (
        <Input
          {...sharedProps}
          type={inputTypes[type] ?? "text"}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder={
            isName
              ? "Your name"
              : type === "EMAIL"
                ? "you@example.com"
                : type === "TEXT"
                  ? "Your answer"
                  : undefined
          }
          className="mt-4 h-11 rounded-lg border-input px-3.5 dark:bg-background dark:[color-scheme:dark]"
        />
      )}
    </div>
  );
}
