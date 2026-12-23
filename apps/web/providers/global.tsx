"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import React, { useState } from "react";
import { Toaster } from "../components/ui/sonner";

import { TRPCClientError } from "@repo/trpc/client";
import { trpc } from "../trpc/client";
import { createTRPCHttpBatchClientClient } from "../trpc/create-client";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnMount: true,
      staleTime: Infinity,
      // A signed-out visitor gets UNAUTHORIZED from getLoggedInUserInfo. Retrying it
      // can never succeed and keeps auth checks (landing redirect, dashboard guard)
      // pending for several seconds, so fail fast on it and retry everything else.
      retry: (failureCount, error) =>
        !(error instanceof TRPCClientError && error.data?.code === "UNAUTHORIZED") &&
        failureCount < 3,
    },
  },
});

export const GlobalProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [createTRPCHttpBatchClientClient()],
    }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <NextThemesProvider
        attribute="class"
        forcedTheme="light"
        defaultTheme="light"
        enableSystem={false}
        disableTransitionOnChange
      >
        <trpc.Provider queryClient={queryClient} client={trpcClient}>
          {children}
          <Toaster />
        </trpc.Provider>
      </NextThemesProvider>
    </QueryClientProvider>
  );
};
