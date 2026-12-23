//Making hooks for form api calls, using trpc mutations for form creation. Returning the mutateAsync and mutate functions, as well as the error, failureCount, isError, isIdle, isSuccess, and status properties from the mutation hook.

import { trpc } from "~/trpc/client";

export const useCreateForm = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: createFormAsync,
    mutate: createForm,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.createForm.useMutation({
    onSuccess: async () => {
      await utils.form.invalidate();
    },
  });

  return {
    createFormAsync,
    createForm,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useListForms = () => {
  const {
    data: forms,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  } = trpc.form.listForms.useQuery();

  return {
    forms,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  };
};

export const useAnalytics = (days: 7 | 30 | 90) =>
  trpc.form.getAnalytics.useQuery(
    { days },
    { staleTime: 0, refetchInterval: 60_000, retry: 1, placeholderData: (previous) => previous },
  );

export const useCreateField = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: createFieldAsync,
    mutate: createField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.createField.useMutation({
    onSuccess: async (_data, variables) => {
      await Promise.all([
        utils.form.getFields.invalidate({ formId: variables.formId }),
        utils.form.getFormById.invalidate({ formId: variables.formId }),
      ]);
    },
  });

  return {
    createFieldAsync,
    createField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useUpdateField = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: updateFieldAsync,
    mutate: updateField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.updateField.useMutation({
    onSuccess: async () => {
      await utils.form.invalidate();
    },
  });

  return {
    updateFieldAsync,
    updateField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useDeleteField = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: deleteFieldAsync,
    mutate: deleteField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.deleteField.useMutation({
    onSuccess: async () => {
      await utils.form.invalidate();
    },
  });

  return {
    deleteFieldAsync,
    deleteField,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useGetFields = (formId: string | undefined) => {
  const {
    data: fields,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  } = trpc.form.getFields.useQuery(
    { formId: formId ?? "" },
    {
      enabled: Boolean(formId),
    },
  );

  return {
    fields,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  };
};

export const useCreateSubmission = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: createSubmissionAsync,
    mutate: createSubmission,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.form.createSubmission.useMutation({
    onSuccess: async () => {
      await utils.form.invalidate();
    },
  });

  return {
    createSubmissionAsync,
    createSubmission,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useGetFormById = (formId: string | undefined) => {
  const { data, error, isFetched, isFetching, isLoading, status } = trpc.form.getFormById.useQuery(
    { formId: formId ?? "" },
    {
      enabled: Boolean(formId),
    },
  );

  return {
    form: data?.form,
    fields: data?.fields,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  };
};

export const useGetSubmissionsByFormId = (formId: string | undefined) => {
  const {
    data: submissions,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
    refetch,
    dataUpdatedAt,
    errorUpdatedAt,
  } = trpc.form.getSubmissionsByFormId.useQuery(
    { formId: formId ?? "" },
    {
      enabled: Boolean(formId),
      staleTime: 0,
    },
  );

  return {
    submissions,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
    // Automatic refreshing is scheduled by useAutoRefresh in the response inbox, using these.
    refetchSubmissions: refetch,
    dataUpdatedAt,
    errorUpdatedAt,
  };
};
