import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  boolean,
  text,
  numeric,
  unique,
  pgEnum,
  json,
} from "drizzle-orm/pg-core";
import { formsTable } from "./form";

export interface FormSubmissionValue {
  formFieldId: string;
  value: string;
}
export type FormSubmissionValuesRow = FormSubmissionValue[];

export const formSubmissionTable = pgTable("form_submissions", {
  id: uuid("id").primaryKey().defaultRandom(),

  formId: uuid("form_id")
    .notNull()
    .references(() => formsTable.id),

  //We should use array of objects
  values: json("values").$type<FormSubmissionValuesRow>().notNull(),

  // Who sent the response. Nullable so responses collected before these columns existed stay valid.
  respondentName: varchar("respondent_name", { length: 120 }),
  respondentEmail: varchar("respondent_email", { length: 255 }),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
});
