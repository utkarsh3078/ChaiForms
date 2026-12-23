"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import {
  AtSign,
  CalendarDays,
  Hash,
  KeyRound,
  ListPlus,
  Pencil,
  Plus,
  SquareCheck,
  Smile,
  Trash2,
  Type,
  type LucideIcon,
} from "lucide-react";

import FormDetailLayout from "~/components/dashboard/FormDetailLayout";
import EmptyState from "~/components/dashboard/EmptyState";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import { Button } from "~/components/ui/button";
import { FormPreview } from "~/components/dashboard/FormPreview";
import { isNameQuestion } from "~/components/ResponseField";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Skeleton } from "~/components/ui/skeleton";
import { Switch } from "~/components/ui/switch";
import { Textarea } from "~/components/ui/textarea";
import {
  useCreateField,
  useDeleteField,
  useGetFields,
  useListForms,
  useUpdateField,
} from "~/hooks/api/form";

const FIELD_TYPES = ["TEXT", "EMAIL", "NUMBER", "DATE", "YES_NO", "RATING", "PASSWORD"] as const;

type FieldType = (typeof FIELD_TYPES)[number];

type FieldValues = {
  fieldDisplayText: string;
  fieldKey: string;
  type: FieldType;
  isRequired: boolean;
  description: string;
};

type Field = {
  id: string;
  fieldLabel: string;
  fieldKey: string;
  type: string;
  index: string;
  isRequired: boolean | null;
  description: string | null;
};

const FIELD_TYPE_META: Record<FieldType, { label: string; icon: LucideIcon }> = {
  TEXT: { label: "Text", icon: Type },
  EMAIL: { label: "Email", icon: AtSign },
  NUMBER: { label: "Number", icon: Hash },
  DATE: { label: "Date", icon: CalendarDays },
  RATING: { label: "Rating (1–5)", icon: Smile },
  YES_NO: { label: "Yes / No", icon: SquareCheck },
  PASSWORD: { label: "Password", icon: KeyRound },
};

const emptyFieldValues: FieldValues = {
  fieldDisplayText: "",
  fieldKey: "",
  type: "TEXT",
  isRequired: false,
  description: "",
};

function toFieldKey(value: string) {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "field"
  );
}

function getAvailableFieldKey(label: string, requestedKey: string, fields?: Field[]) {
  const baseKey = toFieldKey(requestedKey || label);
  const existingKeys = new Set(fields?.map((field) => field.fieldKey) ?? []);

  if (!existingKeys.has(baseKey)) return baseKey;

  let suffix = 2;
  while (existingKeys.has(`${baseKey}_${suffix}`)) {
    suffix += 1;
  }

  return `${baseKey}_${suffix}`;
}

function getNextFieldIndex(fields?: Field[]) {
  if (!fields?.length) return 1;

  const highestIndex = Math.max(
    ...fields.map((field) => Number(field.index)).filter((index) => Number.isFinite(index)),
  );

  return Number.isFinite(highestIndex) ? highestIndex + 1 : fields.length + 1;
}

function getFieldType(value: string): FieldType {
  return FIELD_TYPES.includes(value as FieldType) ? (value as FieldType) : "TEXT";
}

export default function FormQuestionsPage() {
  const params = useParams<{ id: string }>();
  const formId = params?.id;
  const { forms } = useListForms();
  const { fields, isLoading: isFieldsLoading, error: fieldsError } = useGetFields(formId);
  const { createFieldAsync, error: createFieldError, status: createFieldStatus } = useCreateField();
  const { updateFieldAsync, error: updateFieldError, status: updateFieldStatus } = useUpdateField();
  const { deleteFieldAsync, status: deleteFieldStatus } = useDeleteField();

  const [previewId, setPreviewId] = useState<string>();
  const [savedId, setSavedId] = useState<string>();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [fieldToDelete, setFieldToDelete] = useState<Field | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FieldValues>({ defaultValues: emptyFieldValues });

  const form = forms?.find((item) => item.id === formId);
  const sortedFields = (fields ?? []).slice().sort((a, b) => Number(a.index) - Number(b.index));
  const previewFields = sortedFields.filter((field) => !isNameQuestion(field));
  const selectedId =
    previewId === "about" || previewFields.some((field) => field.id === previewId)
      ? previewId!
      : (previewFields[0]?.id ?? "about");
  const isSaving = createFieldStatus === "pending" || updateFieldStatus === "pending";
  const isDeleting = deleteFieldStatus === "pending";
  const saveError = createFieldError ?? updateFieldError;

  const openCreateDialog = () => {
    setSavedId(undefined);
    setEditingFieldId(null);
    reset(emptyFieldValues);
    setIsDialogOpen(true);
  };

  const openEditDialog = (field: Field) => {
    setSavedId(undefined);
    setEditingFieldId(field.id);
    reset({
      fieldDisplayText: field.fieldLabel,
      fieldKey: field.fieldKey,
      type: getFieldType(field.type),
      isRequired: Boolean(field.isRequired),
      description: field.description ?? "",
    });
    setIsDialogOpen(true);
  };

  const onDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingFieldId(null);
      reset(emptyFieldValues);
    }
  };

  const onSaveField = async (values: FieldValues) => {
    if (!formId) return;

    try {
      const otherFields = fields?.filter((field) => field.id !== editingFieldId);
      const payload = {
        fieldDisplayText: values.fieldDisplayText.trim(),
        fieldKey: getAvailableFieldKey(values.fieldDisplayText, values.fieldKey, otherFields),
        isRequired: values.isRequired,
        type: values.type,
        description: values.description.trim() || null,
      };

      if (editingFieldId) {
        await updateFieldAsync({ id: editingFieldId, ...payload });
        setSavedId(editingFieldId);
        setPreviewId(
          isNameQuestion({ ...payload, fieldLabel: payload.fieldDisplayText })
            ? "about"
            : editingFieldId,
        );
      } else {
        const newField = await createFieldAsync({
          formId,
          ...payload,
          index: getNextFieldIndex(fields),
        });
        setSavedId(newField.id);
        setPreviewId(
          isNameQuestion({ ...payload, fieldLabel: payload.fieldDisplayText })
            ? "about"
            : newField.id,
        );
      }

      onDialogOpenChange(false);
    } catch {
      // The mutation hook exposes the error, which the dialog shows.
    }
  };

  const confirmDelete = async () => {
    if (!fieldToDelete) return;
    try {
      await deleteFieldAsync({ id: fieldToDelete.id });
    } catch {
      toast.error("Couldn’t delete the question. Try again.");
    } finally {
      setFieldToDelete(null);
    }
  };

  const addButton = (
    <Button onClick={openCreateDialog} disabled={!form}>
      <Plus />
      Add question
    </Button>
  );

  return (
    <FormDetailLayout formId={formId} active="questions">
      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] xl:gap-6">
        <section aria-labelledby="questions-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="questions-heading"
                className="font-display text-xl font-bold tracking-[-0.015em]"
              >
                Questions
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">Select a question to preview it.</p>
            </div>
            {sortedFields.length > 0 ? addButton : null}
          </div>

          {fieldsError ? (
            <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive">
              Couldn&apos;t load questions: {fieldsError.message}
            </div>
          ) : isFieldsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-2xl" />
              ))}
            </div>
          ) : sortedFields.length === 0 ? (
            <EmptyState
              icon={<ListPlus />}
              title="Add your first question"
              description="Start with a rating, a yes or no question, or a text field. You can edit any question later."
              action={addButton}
            />
          ) : (
            <ol className="space-y-3">
              {sortedFields.map((field, position) => {
                const meta = FIELD_TYPE_META[getFieldType(field.type)];
                return (
                  <li
                    key={field.id}
                    className={`flex gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-ink sm:gap-4 sm:p-5 ${savedId === field.id ? "animate-response-arrive" : ""} ${selectedId === field.id ? "border-ink shadow-press" : ""}`}
                  >
                    <span
                      aria-hidden
                      className="grid size-8 shrink-0 place-items-center rounded-lg bg-grape font-mono text-xs text-primary tabular-nums"
                    >
                      {String(position + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        aria-controls="form-preview"
                        aria-label={`Preview question ${position + 1}: ${field.fieldLabel}`}
                        onClick={() => {
                          setPreviewId(isNameQuestion(field) ? "about" : field.id);
                          document
                            .getElementById("form-preview")
                            ?.scrollIntoView({ block: "nearest" });
                        }}
                        className="text-left text-[15px] leading-6 font-semibold [overflow-wrap:anywhere] hover:underline"
                      >
                        {field.fieldLabel}
                      </button>
                      {field.description ? (
                        <p className="mt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">
                          {field.description}
                        </p>
                      ) : null}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-muted-foreground">
                          <meta.icon className="size-3.5" aria-hidden />
                          {meta.label}
                        </span>
                        {field.isRequired ? (
                          <span className="rounded-full border border-primary/40 px-2.5 py-1 text-primary">
                            Required
                          </span>
                        ) : null}
                        {isNameQuestion(field) ? (
                          <span
                            className="rounded-full border border-border px-2.5 py-1 text-muted-foreground"
                            title="Not shown on the public form. It's filled with the name people enter under About you."
                          >
                            Filled from About you
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-start gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEditDialog(field)}
                        aria-label={`Edit question: ${field.fieldLabel}`}
                        title="Edit question"
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setFieldToDelete(field)}
                        aria-label={`Delete question: ${field.fieldLabel}`}
                        title="Delete question"
                        className="hover:text-destructive"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <FormPreview
          title={form?.title ?? "Your form"}
          fields={previewFields}
          activeId={selectedId}
          onSelect={setPreviewId}
          loading={isFieldsLoading}
          empty={!sortedFields.length}
        />
      </div>

      <Dialog open={isDialogOpen} onOpenChange={onDialogOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl tracking-[-0.015em]">
              {editingFieldId ? "Edit question" : "Add a question"}
            </DialogTitle>
            <DialogDescription>
              {editingFieldId
                ? "Changes apply to the public page straight away."
                : "It's added after the last question on the form."}
            </DialogDescription>
          </DialogHeader>

          <form className="grid gap-5" onSubmit={handleSubmit(onSaveField)}>
            <div className="grid gap-2">
              <Label htmlFor="field-label">Question</Label>
              <Input
                id="field-label"
                placeholder="e.g. How was the event?"
                autoFocus
                aria-invalid={Boolean(errors.fieldDisplayText)}
                {...register("fieldDisplayText", {
                  validate: (value) => value.trim().length > 0 || "Write the question.",
                  maxLength: { value: 255, message: "Keep the question to 255 characters." },
                })}
              />
              {errors.fieldDisplayText ? (
                <p className="text-sm text-destructive">{errors.fieldDisplayText.message}</p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="field-type">Answer type</Label>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="field-type" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FIELD_TYPES.map((type) => {
                        const meta = FIELD_TYPE_META[type];
                        return (
                          <SelectItem key={type} value={type}>
                            <meta.icon aria-hidden />
                            {meta.label}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <Controller
              control={control}
              name="isRequired"
              render={({ field }) => (
                <div className="flex items-start justify-between gap-4 rounded-xl border border-border px-4 py-3">
                  <div>
                    <Label htmlFor="field-required">Required</Label>
                    <p className="mt-1 text-xs text-muted-foreground">
                      People can&apos;t send the form until they answer this.
                    </p>
                  </div>
                  <Switch
                    id="field-required"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </div>
              )}
            />

            <div className="grid gap-2">
              <Label htmlFor="field-hint">
                Hint <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="field-hint"
                placeholder="e.g. Sugar, no sugar, a biscuit on the side."
                className="min-h-20"
                {...register("description")}
              />
              <p className="text-xs text-muted-foreground">
                Text questions with a hint get a larger answer box.
              </p>
            </div>

            <details className="group rounded-xl border border-border px-4 py-3">
              <summary className="cursor-pointer text-sm text-muted-foreground outline-none select-none group-open:mb-3 focus-visible:text-foreground">
                More options
              </summary>
              <div className="grid gap-2">
                <Label htmlFor="field-key">Key</Label>
                <Input
                  id="field-key"
                  placeholder="Made from the question if left blank"
                  {...register("fieldKey", {
                    maxLength: { value: 255, message: "Keep the key to 255 characters." },
                  })}
                />
                <p className="text-xs text-muted-foreground">
                  A short ID for this question, unique within the form.
                </p>
                {errors.fieldKey ? (
                  <p className="text-sm text-destructive">{errors.fieldKey.message}</p>
                ) : null}
              </div>
            </details>

            {saveError ? <p className="text-sm text-destructive">{saveError.message}</p> : null}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onDialogOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving
                  ? editingFieldId
                    ? "Saving…"
                    : "Adding…"
                  : editingFieldId
                    ? "Save changes"
                    : "Add question"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(fieldToDelete)}
        onOpenChange={(open) => !open && setFieldToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this question?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{fieldToDelete?.fieldLabel}&rdquo; will be removed from the public page, and
              its column will no longer appear in the responses table. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Keep question</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void confirmDelete();
              }}
              disabled={isDeleting}
              className="bg-destructive text-background hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting…" : "Delete question"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </FormDetailLayout>
  );
}
