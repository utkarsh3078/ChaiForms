"use client";

import { useId } from "react";
import { cn } from "~/lib/utils";

export const ratings = ["Terrible", "Poor", "Okay", "Good", "Amazing"] as const;
const fills = ["#ff9381", "#ffb879", "#ffdc5a", "#ade1b8", "#76d8ae"];

export function Face({ score, className }: { score: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 60 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <circle cx="30" cy="30" r="27.5" fill={fills[score - 1]} />
      {score === 5 ? (
        <path d="M14 26q6-11 12 0m8 0q6-11 12 0" />
      ) : (
        <g fill="currentColor" stroke="none">
          <ellipse cx="20" cy="25" rx="2.6" ry="4" />
          <ellipse cx="40" cy="25" rx="2.6" ry="4" />
        </g>
      )}
      {score === 1 && <path d="M15 16l9 3m12 0 9-3M18 44c3-12 21-12 24 0" />}
      {score === 2 && <path d="M21 41q9-9 18 0" />}
      {score === 3 && <path d="M22 38h16" />}
      {score === 4 && <path d="M18 35q12 17 24 0" />}
      {score === 5 && (
        <>
          <path d="M17 33c3 18 23 18 26 0Z" fill="currentColor" />
          <path d="M23 42q7-6 14 0-7 6-14 0" fill="#ff9c85" stroke="none" />
        </>
      )}
    </svg>
  );
}

export function Rating({
  value,
  onChange,
  required,
  labelId,
}: {
  value: number;
  onChange?: (score: number) => void;
  required?: boolean;
  labelId: string;
}) {
  const name = useId();
  return (
    <div role="radiogroup" aria-labelledby={labelId} className="flex justify-between gap-1.5">
      {ratings.map((label, i) => (
        <label
          key={label}
          className="group relative flex w-[17%] cursor-pointer flex-col items-center gap-1.5"
        >
          <input
            type="radio"
            name={name}
            aria-label={label}
            value={i + 1}
            required={required}
            checked={value === i + 1}
            onChange={() => onChange?.(i + 1)}
            className="peer sr-only"
          />
          <Face
            score={i + 1}
            className={cn(
              "w-full max-w-[54px] rounded-full transition duration-200 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-110",
              value === i + 1
                ? "-translate-y-1 scale-110 shadow-[0_3px_0_#1c1b18]"
                : value
                  ? "opacity-55 group-hover:opacity-100"
                  : "",
            )}
          />
          <span
            className={cn(
              "text-[11px] sm:text-[13px]",
              value === i + 1 ? "font-bold" : "font-medium text-foreground/75",
            )}
          >
            {label}
          </span>
        </label>
      ))}
    </div>
  );
}
