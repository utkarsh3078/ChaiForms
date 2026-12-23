import React from "react";

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-ink bg-card px-6 py-12 text-center shadow-press sm:px-10">
      {icon ? (
        <div className="mb-2 grid size-14 -rotate-6 place-items-center rounded-2xl border border-ink bg-grape shadow-press [&_svg]:size-7">
          {icon}
        </div>
      ) : null}
      <h3 className="font-display text-2xl font-bold tracking-tight">{title}</h3>
      {description ? (
        <p className="max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export default EmptyState;
