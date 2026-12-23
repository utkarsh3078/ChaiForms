"use client";

import { Timer, UserRound } from "lucide-react";
import PageHeader from "~/components/dashboard/PageHeader";
import { RefreshInterval } from "~/components/dashboard/RefreshInterval";
import { useUser } from "~/hooks/api/auth";

export default function SettingsPage() {
  const { user } = useUser();
  return (
    <>
      <PageHeader title="Settings" subtitle="Your account and response inbox preferences." />
      <div className="grid max-w-3xl gap-6">
        <section
          className="rounded-2xl border border-ink bg-card p-6 shadow-press"
          aria-labelledby="account-heading"
        >
          <h2
            id="account-heading"
            className="flex items-center gap-3 font-display text-2xl font-bold tracking-tight"
          >
            <UserRound className="size-9 rounded-xl border border-ink bg-grape p-2" />
            Account
          </h2>
          <dl className="mt-4 divide-y">
            <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
              <dt className="text-sm text-muted-foreground">Name</dt>
              <dd className="text-[15px] [overflow-wrap:anywhere]">{user?.fullName}</dd>
            </div>
            <div className="grid gap-1 pt-4 sm:grid-cols-[10rem_1fr]">
              <dt className="text-sm text-muted-foreground">Email</dt>
              <dd className="text-[15px] break-all">{user?.email}</dd>
            </div>
          </dl>
        </section>
        <section
          className="rounded-2xl border border-ink bg-card p-6 shadow-press"
          aria-labelledby="refresh-heading"
        >
          <h2
            id="refresh-heading"
            className="flex items-center gap-3 font-display text-2xl font-bold tracking-tight"
          >
            <Timer className="size-9 rounded-xl border border-ink bg-mint p-2" />
            Auto-refresh
          </h2>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Choose how often the response inbox checks for new answers while it’s open.
            </p>
            <RefreshInterval />
          </div>
        </section>
      </div>
    </>
  );
}
