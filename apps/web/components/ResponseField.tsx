import { useId } from "react";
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
}: {
  field: Question;
  value?: string | boolean;
  onChange?: (value: string | boolean) => void;
}) {
  const id = useId();
  const hint = field.description ? `${id}-hint` : undefined;
  const isName = field.fieldKey === "name" || field.fieldLabel.toLowerCase() === "name";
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
        htmlFor={id}
        className="block text-sm leading-6 font-semibold [overflow-wrap:anywhere]"
      >
        {field.fieldLabel}
        {field.isRequired && (
          <span className="ml-2 text-xs font-normal text-muted-foreground">Required</span>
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
      {type === "YES_NO" ? (
        <label className="mt-2 flex min-h-11 w-fit cursor-pointer items-center gap-3 rounded-lg border border-input bg-background px-4">
          <input
            id={id}
            type="checkbox"
            aria-describedby={hint}
            checked={Boolean(value)}
            onChange={(event) => onChange?.(event.target.checked)}
            readOnly={!onChange}
            className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2"
          />
          <span aria-hidden className="min-w-6 text-sm">
            {value ? "Yes" : "No"}
          </span>
        </label>
      ) : type === "TEXT" && field.description && !isName ? (
        <Textarea
          {...sharedProps}
          placeholder="Write your answer"
          onChange={(event) => onChange?.(event.target.value)}
          className="mt-2 min-h-24 rounded-lg border-input px-3.5 py-3 dark:bg-background"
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
          className="mt-2 h-11 rounded-lg border-input px-3.5 dark:bg-background dark:[color-scheme:dark]"
        />
      )}
    </div>
  );
}
