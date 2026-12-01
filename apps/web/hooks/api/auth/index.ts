//Making hooks for auth api calls, using trpc mutations for sign up and sign in. Returning the mutateAsync and mutate functions, as well as the error, failureCount, isError, isIdle, isSuccess, and status properties from the mutation hook.

import { trpc } from "~/trpc/client";

export const useSignUp = () => {
  //Implementing chacehing for the getLoggedInUserInfo query, so that when a user signs up, the getLoggedInUserInfo query will be invalidated and refetched with the new user information.
  const utils = trpc.useUtils();
  const {
    mutateAsync: createUserWithEmailAndPasswordAsync,
    mutate: createUserWithEmailAndPassword,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.auth.createUserWithEmailAndPassword.useMutation({
    onSuccess: async () => {
      await utils.auth.getLoggedInUserInfo.invalidate();
    },
  });
  return {
    createUserWithEmailAndPasswordAsync,
    createUserWithEmailAndPassword,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useSignIn = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: signInUserWithEmailAndPasswordAsync,
    mutate: signInUserWithEmailAndPassword,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.auth.signInUserWithEmailAndPassword.useMutation({
    onSuccess: async () => {
      await utils.auth.getLoggedInUserInfo.invalidate();
    },
  });
  return {
    signInUserWithEmailAndPasswordAsync,
    signInUserWithEmailAndPassword,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useSignOut = () => {
  const {
    mutateAsync: signOutUserMutationAsync,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.auth.signOutUser.useMutation();

  // The authentication cookie is httpOnly and owned by the API origin, so only the
  // API can clear it. A route handler on the web origin sets an unrelated cookie and
  // leaves the session intact.
  //
  // The cache is deliberately left alone here: callers must follow a successful
  // sign-out with a full page load (window.location), which discards every cached
  // query (the user and their forms/responses). Resetting the user query in place
  // instead makes the still-mounted dashboard refetch it and race the caller's
  // navigation with its own redirect to /login.
  const signOutUserAsync = async () => {
    // Send `{}`, not `undefined`: an undefined input makes the client POST a JSON
    // content-type with an empty body, which the deployed API rejects with
    // 400 "Unexpected end of JSON input" — so the cookie was never cleared.
    await signOutUserMutationAsync({});
  };

  const signOutUser = () => {
    void signOutUserAsync();
  };

  return {
    signOutUserAsync,
    signOutUser,
    error,
    failureCount,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};

export const useUser = () => {
  const {
    data: user,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  } = trpc.auth.getLoggedInUserInfo.useQuery();
  return {
    user,
    error,
    isFetched,
    isFetching,
    isLoading,
    status,
  };
};

/** Saves how often the response inbox checks for new responses (0 = off). */
export const useUpdateResponsesRefreshInterval = () => {
  const utils = trpc.useUtils();
  const {
    mutateAsync: updateResponsesRefreshIntervalAsync,
    mutate: updateResponsesRefreshInterval,
    error,
    isError,
    isIdle,
    isSuccess,
    status,
  } = trpc.auth.updateResponsesRefreshInterval.useMutation({
    // Show the new choice straight away; roll back if saving fails.
    onMutate: async ({ seconds }) => {
      await utils.auth.getLoggedInUserInfo.cancel();
      const previous = utils.auth.getLoggedInUserInfo.getData();
      if (previous) {
        utils.auth.getLoggedInUserInfo.setData(undefined, {
          ...previous,
          responsesRefreshSeconds: seconds,
        });
      }
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) utils.auth.getLoggedInUserInfo.setData(undefined, context.previous);
    },
    onSettled: async () => {
      await utils.auth.getLoggedInUserInfo.invalidate();
    },
  });

  return {
    updateResponsesRefreshIntervalAsync,
    updateResponsesRefreshInterval,
    error,
    isError,
    isIdle,
    isSuccess,
    status,
  };
};
