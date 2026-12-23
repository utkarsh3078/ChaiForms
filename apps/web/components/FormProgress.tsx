export function FormProgress({ step, total }: { step: number; total: number }) {
  const current = step + 1;
  return (
    <div className="mb-6 flex items-center gap-4">
      <div
        role="progressbar"
        aria-label="Form progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
        className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full origin-left rounded-full bg-sun transition-transform duration-500"
          style={{ transform: `scaleX(${current / total})` }}
        />
      </div>
      <span className="text-[13px] font-medium tabular-nums">
        Step {current} of {total}
      </span>
    </div>
  );
}
