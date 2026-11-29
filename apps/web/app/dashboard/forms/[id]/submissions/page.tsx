"use client";

import { useParams } from "next/navigation";

import FormDetailLayout from "~/components/dashboard/FormDetailLayout";
import ResponsesTable from "~/components/dashboard/ResponsesTable";
import { useGetFields, useGetSubmissionsByFormId } from "~/hooks/api/form";

export default function FormResponsesPage() {
  const params = useParams<{ id: string }>();
  const formId = params?.id;

  const { fields, isLoading: isFieldsLoading, error: fieldsError } = useGetFields(formId);
  const {
    submissions,
    isLoading: isSubmissionsLoading,
    error: submissionsError,
  } = useGetSubmissionsByFormId(formId);

  return (
    <FormDetailLayout formId={formId} active="responses">
      <ResponsesTable
        fields={fields}
        submissions={submissions}
        isLoading={isFieldsLoading || isSubmissionsLoading}
        error={fieldsError ?? submissionsError}
      />
    </FormDetailLayout>
  );
}
