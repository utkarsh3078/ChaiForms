import React from "react";
import Link from "next/link";
import { Button } from "~/components/ui/button";

/** Honest placeholder for dashboard sections that are linked but not built. */
export function NotBuiltYet({
  icon,
  planned,
  meanwhile,
  action = { href: "/dashboard", label: "Go to forms" },
}: {
  icon: React.ReactNode;
  planned: string;
  meanwhile: string;
  action?: { href: string; label: string };
}) {
  return (
    <section className="rounded-2xl border border-dashed border-border px-6 py-10 sm:px-10">
      <div className="text-muted-foreground [&_svg]:size-6">{icon}</div>
      <h2 className="mt-4 font-display text-xl font-bold tracking-[-0.015em]">Not built yet</h2>
      <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-muted-foreground">
        {planned}
      </p>
      <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-foreground">{meanwhile}</p>
      <Button asChild variant="outline" className="mt-6">
        <Link href={action.href}>{action.label}</Link>
      </Button>
    </section>
  );
}

export default NotBuiltYet;
