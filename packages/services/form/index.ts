import { db, desc, eq, asc, and, count, max, sql, inArray } from "@repo/database";
import { analyticsWindow, summarizeResponses } from "./analytics";
import { formsTable } from "@repo/database/models/form";
import { formSubmissionTable } from "@repo/database/models/form-submissions";
import { formsFieldsTable } from "@repo/database/models/form-field";

import {
  createFormInput,
  getFormByIdInput,
  listFormsByUserIdInput,
  type CreateFormInputType,
  type GetFormByIdInputType,
  type ListFormsByUserIdInputType,
  createFieldInput,
  updateFieldInput,
  deleteFieldInput,
  getFieldsInput,
  type CreateFieldInputType,
  type UpdateFieldInputType,
  type DeleteFieldInputType,
  type GetFieldsInputType,
  createSubmissionInput,
  type CreateSubmissionInputType,
  getSubmissionsByFormIdInput,
  type GetSubmissionsByFormIdInputType,
  getAnalyticsInput,
  type GetAnalyticsInputType,
} from "./model";
import type { InferModel } from "@repo/database";

function ownedForms(userId: string) {
  return db.select({ id: formsTable.id }).from(formsTable).where(eq(formsTable.createdBy, userId));
}

class FormService {
  public async createForm(payload: CreateFormInputType) {
    const { title, description, expiryTime, expiryDate, createdBy, questions } =
      await createFormInput.parseAsync(payload);

    return db.transaction(async (tx) => {
      const [form] = await tx
        .insert(formsTable)
        .values({ title, description, expiryTime, expiryDate, createdBy })
        .returning({ id: formsTable.id });
      if (!form) throw new Error("Failed to create form");
      if (questions?.length) {
        await tx.insert(formsFieldsTable).values(
          questions.map(({ fieldDisplayText, ...question }, i) => ({
            ...question,
            fieldLabel: fieldDisplayText,
            formId: form.id,
            index: String(i + 1),
          })),
        );
      }
      return form;
    });
  }

  public async createField(payload: CreateFieldInputType) {
    const parsed = await createFieldInput.parseAsync(payload);

    const [ownerForm] = await db
      .select({ id: formsTable.id })
      .from(formsTable)
      .where(and(eq(formsTable.id, parsed.formId), eq(formsTable.createdBy, parsed.userId)));
    if (!ownerForm) throw new Error("Form not found");

    type FieldInsert = InferModel<typeof formsFieldsTable, "insert">;

    const insertObj: FieldInsert = {
      formId: parsed.formId,
      fieldLabel: parsed.fieldDisplayText,
      fieldKey: parsed.fieldKey,
      isRequired: parsed.isRequired ?? false,
      type: parsed.type,
      index: String(parsed.index) as FieldInsert["index"],
      description: parsed.description ?? null,
    };

    const result = await db
      .insert(formsFieldsTable)
      .values(insertObj)
      .returning({ id: formsFieldsTable.id });

    if (!result || result.length === 0 || !result[0]?.id) throw new Error("Failed to create field");

    return { id: result[0].id };
  }

  public async getFields(payload: GetFieldsInputType) {
    const { formId, userId } = await getFieldsInput.parseAsync(payload);

    const fields = await db
      .select({
        id: formsFieldsTable.id,
        formId: formsFieldsTable.formId,
        fieldLabel: formsFieldsTable.fieldLabel,
        fieldKey: formsFieldsTable.fieldKey,
        isRequired: formsFieldsTable.isRequired,
        type: formsFieldsTable.type,
        index: formsFieldsTable.index,
        description: formsFieldsTable.description,
        createdAt: formsFieldsTable.createdAt,
        updatedAt: formsFieldsTable.updatedAt,
      })
      .from(formsFieldsTable)
      .where(
        and(
          eq(formsFieldsTable.formId, formId),
          inArray(formsFieldsTable.formId, ownedForms(userId)),
        ),
      )
      .orderBy(asc(formsFieldsTable.index));

    return fields;
  }

  public async updateField(payload: UpdateFieldInputType) {
    const parsedUpdate = await updateFieldInput.parseAsync(payload);
    const { id, userId, fieldDisplayText, fieldKey, isRequired, type, index, description } =
      parsedUpdate;

    type FieldUpdate = Partial<InferModel<typeof formsFieldsTable, "insert">>;
    const updates: FieldUpdate = {};

    if (fieldDisplayText !== undefined) updates.fieldLabel = fieldDisplayText;
    if (fieldKey !== undefined) updates.fieldKey = fieldKey;
    if (isRequired !== undefined) updates.isRequired = isRequired;
    if (type !== undefined) updates.type = type;
    if (index !== undefined) updates.index = String(index) as FieldUpdate["index"];
    if (description !== undefined) updates.description = description;

    if (Object.keys(updates).length === 0) throw new Error("No fields provided to update");

    const result = await db
      .update(formsFieldsTable)
      .set(updates)
      .where(and(eq(formsFieldsTable.id, id), inArray(formsFieldsTable.formId, ownedForms(userId))))
      .returning({ id: formsFieldsTable.id });

    if (!result || result.length === 0 || !result[0]?.id) throw new Error("Failed to update field");

    return { id: result[0].id };
  }

  public async deleteField(payload: DeleteFieldInputType) {
    const { id, userId } = await deleteFieldInput.parseAsync(payload);

    const result = await db
      .delete(formsFieldsTable)
      .where(and(eq(formsFieldsTable.id, id), inArray(formsFieldsTable.formId, ownedForms(userId))))
      .returning({ id: formsFieldsTable.id });

    if (!result || result.length === 0 || !result[0]?.id) throw new Error("Failed to delete field");

    return { id: result[0].id };
  }

  public async listFormsByUserId(payload: ListFormsByUserIdInputType) {
    const { userId } = await listFormsByUserIdInput.parseAsync(payload);

    const forms = await db
      .select({
        id: formsTable.id,
        title: formsTable.title,
        description: formsTable.description,
        expiryTime: formsTable.expiryTime,
        expiryDate: formsTable.expiryDate,
        createdBy: formsTable.createdBy,
        createdAt: formsTable.createdAt,
        updatedAt: formsTable.updatedAt,
      })
      .from(formsTable)
      .where(eq(formsTable.createdBy, userId))
      .orderBy(desc(formsTable.createdAt));
    return forms;
  }

  public async getFormById(payload: GetFormByIdInputType) {
    const { formId } = await getFormByIdInput.parseAsync(payload);

    const rows = await db
      .select({
        formId: formsTable.id,
        title: formsTable.title,
        description: formsTable.description,
        expiryTime: formsTable.expiryTime,
        expiryDate: formsTable.expiryDate,
        createdBy: formsTable.createdBy,
        createdAt: formsTable.createdAt,
        updatedAt: formsTable.updatedAt,
        fieldId: formsFieldsTable.id,
        fieldFormId: formsFieldsTable.formId,
        fieldLabel: formsFieldsTable.fieldLabel,
        fieldKey: formsFieldsTable.fieldKey,
        isRequired: formsFieldsTable.isRequired,
        type: formsFieldsTable.type,
        index: formsFieldsTable.index,
        fieldDescription: formsFieldsTable.description,
        fieldCreatedAt: formsFieldsTable.createdAt,
        fieldUpdatedAt: formsFieldsTable.updatedAt,
      })
      .from(formsTable)
      .leftJoin(formsFieldsTable, eq(formsTable.id, formsFieldsTable.formId))
      .where(eq(formsTable.id, formId));

    const firstRow = rows[0];
    if (!firstRow) throw new Error("Form not found");

    const form = {
      id: firstRow.formId,
      title: firstRow.title,
      description: firstRow.description,
      expiryTime: firstRow.expiryTime,
      expiryDate: firstRow.expiryDate,
      createdBy: firstRow.createdBy,
      createdAt: firstRow.createdAt,
      updatedAt: firstRow.updatedAt,
    };

    const fields = rows
      .filter((row) => row.fieldId)
      .map((row) => ({
        id: row.fieldId as string,
        formId: row.fieldFormId as string,
        fieldLabel: row.fieldLabel as string,
        fieldKey: row.fieldKey as string,
        isRequired: row.isRequired,
        type: row.type as string,
        index: row.index as string,
        description: row.fieldDescription,
        createdAt: row.fieldCreatedAt,
        updatedAt: row.fieldUpdatedAt,
      }));

    return { form, fields };
  }

  public async createSubmission(payload: CreateSubmissionInputType) {
    const parsed = await createSubmissionInput.parseAsync(payload);

    const formRows = await db
      .select({
        expiryTime: formsTable.expiryTime,
      })
      .from(formsTable)
      .where(eq(formsTable.id, parsed.formId))
      .limit(1);

    const form = formRows[0];
    if (!form) throw new Error("Form not found");

    if (form.expiryTime.getTime() <= Date.now()) {
      throw new Error("Time for filling is up. The form is closed.");
    }

    const fields = await db
      .select({
        id: formsFieldsTable.id,
        label: formsFieldsTable.fieldLabel,
        type: formsFieldsTable.type,
        required: formsFieldsTable.isRequired,
      })
      .from(formsFieldsTable)
      .where(eq(formsFieldsTable.formId, parsed.formId));

    const answers = new Map(parsed.values.map((item) => [item.formFieldId, item.value]));
    const known = new Set(fields.map((field) => field.id));
    if (
      answers.size !== parsed.values.length ||
      parsed.values.some((value) => !known.has(value.formFieldId))
    ) {
      throw new Error("The questions have changed. Reload the form and try again.");
    }
    for (const field of fields) {
      const answer = answers.get(field.id);
      if (field.type === "YES_NO" && answer && answer !== "true" && answer !== "false") {
        throw new Error("Choose yes or no.");
      }
      if (field.type === "RATING" && answer && !/^[1-5]$/.test(answer)) {
        throw new Error("Pick a rating from 1 to 5.");
      }
    }
    const unanswered = fields.filter(
      (field) => field.required && (answers.get(field.id) ?? "").trim() === "",
    );

    if (unanswered.length > 0) {
      throw new Error(
        `Answer the required questions: ${unanswered.map((field) => field.label).join(", ")}.`,
      );
    }

    const insertObj = {
      formId: parsed.formId,
      // Match Drizzle’s UTC timestamps even on databases configured for a local time zone.
      createdAt: new Date(),
      respondentName: parsed.respondentName,
      respondentEmail: parsed.respondentEmail || null,
      values: parsed.values,
    };

    const result = await db
      .insert(formSubmissionTable)
      .values(insertObj)
      .returning({ id: formSubmissionTable.id });

    if (!result || result.length === 0 || !result[0]?.id)
      throw new Error("Failed to create submission");

    return { id: result[0].id };
  }

  public async getAnalytics(payload: GetAnalyticsInputType) {
    const { userId, days } = await getAnalyticsInput.parseAsync(payload);
    const now = new Date();
    const { start, dates } = analyticsWindow(days, now);
    const submitted = formSubmissionTable.createdAt;

    // Fold older responses into one bucket per form for lifetime totals. The
    // left join also preserves forms with no responses. No answer data leaves SQL.
    const rows = await db
      .select({
        formId: formsTable.id,
        title: formsTable.title,
        expiryTime: formsTable.expiryTime,
        date: sql<string | null>`case when ${submitted} >= ${start.toISOString()}::timestamp
          then to_char(${submitted}, 'YYYY-MM-DD') end`.as("response_day"),
        responses: count(formSubmissionTable.id),
        lastResponseAt: max(submitted),
      })
      .from(formsTable)
      .leftJoin(formSubmissionTable, eq(formsTable.id, formSubmissionTable.formId))
      .where(eq(formsTable.createdBy, userId))
      .groupBy(formsTable.id, sql`"response_day"`);

    return summarizeResponses(rows, dates, now);
  }

  public async getSubmissionsByFormId(payload: GetSubmissionsByFormIdInputType) {
    const { formId, userId } = await getSubmissionsByFormIdInput.parseAsync(payload);

    const submissions = await db
      .select({
        id: formSubmissionTable.id,
        formId: formSubmissionTable.formId,
        respondentName: formSubmissionTable.respondentName,
        respondentEmail: formSubmissionTable.respondentEmail,
        values: formSubmissionTable.values,
        createdAt: formSubmissionTable.createdAt,
        updatedAt: formSubmissionTable.updatedAt,
      })
      .from(formSubmissionTable)
      .innerJoin(formsTable, eq(formSubmissionTable.formId, formsTable.id))
      .where(and(eq(formSubmissionTable.formId, formId), eq(formsTable.createdBy, userId)))
      .orderBy(desc(formSubmissionTable.createdAt));

    return submissions.map((submission) => ({
      id: submission.id,
      formId: submission.formId ?? formId,
      respondentName: submission.respondentName ?? null,
      respondentEmail: submission.respondentEmail ?? null,
      values: submission.values,
      createdAt: submission.createdAt,
      updatedAt: submission.updatedAt,
    }));
  }
}

export default FormService;
