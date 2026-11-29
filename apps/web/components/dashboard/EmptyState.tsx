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
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border px-6 py-10 sm:px-10">
      {icon ? <div className="text-muted-foreground [&_svg]:size-6">{icon}</div> : null}
      <h3 className="font-display text-xl font-bold tracking-[-0.015em]">{title}</h3>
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
