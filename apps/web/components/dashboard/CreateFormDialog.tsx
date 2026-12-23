"use client";

import { type ReactElement, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { addDays, format } from "date-fns";
import { templates, type TemplateId } from "@repo/trpc/client/templates";

import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { useCreateForm } from "~/hooks/api/form";

type CreateFormValues = {
  title: string;
  description: string;
  expiryDate: string;
  expiryTime: string;
};

const emptyValues: CreateFormValues = {
  title: "",
  description: "",
  expiryDate: "",
  expiryTime: "",
};

export function CreateFormDialog({
  trigger,
  defaultOpen = false,
  templateId,
  onDismiss,
}: {
  trigger: ReactElement;
  defaultOpen?: boolean;
  templateId?: TemplateId;
  onDismiss?: () => void;
}) {
  const router = useRouter();
  const template = templateId && templates[templateId];
  const [open, setOpen] = useState(defaultOpen);
  const { createFormAsync, error, status } = useCreateForm();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = useForm<CreateFormValues>({ defaultValues: emptyValues, mode: "onChange" });

  useEffect(() => setOpen(defaultOpen), [defaultOpen]);
  useEffect(() => {
    if (open)
      reset({
        title: template?.title ?? "",
        description: template?.description ?? "",
        expiryDate: format(addDays(new Date(), 7), "yyyy-MM-dd"),
        expiryTime: "18:00",
      });
  }, [open, reset, template]);

  const descriptionLength = watch("description")?.length ?? 0;
  const today = format(new Date(), "yyyy-MM-dd");

  const onSubmit = async (values: CreateFormValues) => {
    const expiryDate = new Date(`${values.expiryDate}T00:00:00`);
    const expiryTime = new Date(`${values.expiryDate}T${values.expiryTime}:00`);

    try {
      const { id } = await createFormAsync({
        templateId,
        title: values.title.trim(),
        description: values.description.trim() || undefined,
        expiryDate,
        expiryTime,
      });

      reset(emptyValues);
      setOpen(false);
      if (id) router.push(`/dashboard/forms/${id}`);
    } catch {
      // The mutation error is displayed below the fields.
    }
  };

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      reset(emptyValues);
      onDismiss?.();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl tracking-[-0.015em]">
            {template ? `Use ${template.title} template` : "Create a form"}
          </DialogTitle>
          <DialogDescription>
            {template
              ? `Includes ${template.questions.length} questions. You can edit them next.`
              : "Choose a title and closing time. You’ll add questions next."}
          </DialogDescription>
        </DialogHeader>

        <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-2">
            <Label htmlFor="create-title">Title</Label>
            <Input
              id="create-title"
              placeholder="e.g. Friday chai run"
              autoFocus
              aria-invalid={Boolean(errors.title)}
              {...register("title", {
                validate: (value) => value.trim().length > 0 || "Give the form a title.",
                maxLength: { value: 60, message: "Keep the title to 60 characters or fewer." },
              })}
            />
            {errors.title ? (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <div className="flex items-baseline justify-between">
              <Label htmlFor="create-description">
                Description <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <span className="text-xs text-muted-foreground tabular-nums">
                {descriptionLength}/500
              </span>
            </div>
            <Textarea
              id="create-description"
              placeholder="e.g. Tell us your order by 4 pm on Friday."
              className="min-h-24"
              aria-invalid={Boolean(errors.description)}
              {...register("description", {
                maxLength: { value: 500, message: "Keep the description to 500 characters." },
              })}
            />
            {errors.description ? (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            ) : null}
          </div>

          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-medium">Stops taking answers on</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="create-expiry-date" className="text-xs text-muted-foreground">
                  Date
                </Label>
                <Input
                  id="create-expiry-date"
                  type="date"
                  min={today}
                  aria-invalid={Boolean(errors.expiryDate)}
                  {...register("expiryDate", {
                    required: "Pick a closing date.",
                    deps: "expiryTime",
                  })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="create-expiry-time" className="text-xs text-muted-foreground">
                  Time
                </Label>
                <Input
                  id="create-expiry-time"
                  type="time"
                  aria-invalid={Boolean(errors.expiryTime)}
                  {...register("expiryTime", {
                    required: "Pick a closing time.",
                    validate: (time, all) =>
                      !all.expiryDate ||
                      new Date(`${all.expiryDate}T${time}:00`).getTime() > Date.now() ||
                      "Pick a closing time in the future.",
                  })}
                />
              </div>
            </div>
            {errors.expiryDate || errors.expiryTime ? (
              <p className="text-sm text-destructive">
                {errors.expiryDate?.message ?? errors.expiryTime?.message}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                After this, the link still opens but new answers are turned away.
              </p>
            )}
          </fieldset>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error.message}
            </p>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={status === "pending" || !isValid}>
              {status === "pending" ? "Creating…" : "Create form"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CreateFormDialog;
