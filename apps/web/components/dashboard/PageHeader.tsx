import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHeader({
  title,
  subtitle,
  right,
  back,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-8">
      {back ? (
        <Link
          href={back.href}
          className="mb-4 inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-3xl leading-tight font-bold tracking-[-.045em] text-balance sm:text-[40px]">
            {title}
          </h1>
          {subtitle ? (
            <div className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground">
              {subtitle}
            </div>
          ) : null}
        </div>
        {right ? (
          <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">{right}</div>
        ) : null}
      </div>
    </header>
  );
}

export default PageHeader;
