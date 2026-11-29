"use client";

import { Settings } from "lucide-react";
import DashboardShell from "~/components/dashboard/DashboardShell";
import PageHeader from "~/components/dashboard/PageHeader";
import NotBuiltYet from "~/components/dashboard/NotBuiltYet";
import { useUser } from "~/hooks/api/auth";

export default function SettingsPage() {
  const { user } = useUser();

  return (
    <DashboardShell>
      <PageHeader title="Settings" />

      <section aria-labelledby="account-heading" className="mb-10">
        <h2 id="account-heading" className="font-display text-xl font-bold tracking-[-0.015em]">
          Account
        </h2>
        <dl className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          <div className="grid gap-1 px-5 py-4 sm:grid-cols-[10rem_1fr]">
            <dt className="text-sm text-muted-foreground">Name</dt>
            <dd className="text-[15px]">{user?.fullName}</dd>
          </div>
          <div className="grid gap-1 px-5 py-4 sm:grid-cols-[10rem_1fr]">
            <dt className="text-sm text-muted-foreground">Email</dt>
            <dd className="text-[15px] break-all">{user?.email}</dd>
          </div>
        </dl>
      </section>

      <NotBuiltYet
        icon={<Settings />}
        planned="Changing your name, email, password, or profile picture isn't available yet."
        meanwhile="Your account details above are read-only for now."
      />
    </DashboardShell>
  );
}
