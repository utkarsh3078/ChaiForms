import Link from "next/link";
import { cn } from "~/lib/utils";

export function ChaiMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 46 46"
      aria-hidden
      className={cn("size-10", className)}
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path d="M12 11C7.5 7 16 6 12 2M21 11c-4.5-4 4-5 0-9M30 11c-4.5-4 4-5 0-9" />
      <path d="M34 19q10-4 10 4t-12 10" strokeWidth="3.5" />
      <path d="M3 16h34c0 13-3 23-17 23S3 27 3 16Z" fill="#ffda50" />
      <path d="M4 42h33M17 28q3 4 6 0" />
      <path d="M12 24v1m16-1v1" strokeWidth="3.6" />
    </svg>
  );
}

export function Brand({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex w-fit items-center gap-2 font-display text-[26px] leading-none font-extrabold tracking-[-.055em]",
        className,
      )}
    >
      <ChaiMark className="size-[1.5em]" />
      ChaiForms
    </Link>
  );
}

// The cup looks at the current choice, then celebrates a completed form.
export function ChaiBuddy({
  className,
  choice = 0,
  done = false,
}: {
  className?: string;
  choice?: number;
  done?: boolean;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 220 162"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className={done ? "animate-check" : undefined}>
        <path d="M78 33C65 22 91 21 80 9M101 32C85 18 113 17 102 3m21 31c-12-11 11-14 2-24" />
        <path
          fill="#ffda50"
          fillRule="evenodd"
          d="M153 67c29-22 55-7 48 17-5 19-29 28-50 26l3-13q28 1 33-15c4-14-14-14-30-1Z"
        />
        <path fill="#ffd64a" d="M31 59c2 54 24 83 53 87h30c30-4 49-42 52-87Z" />
        <path
          fill="#edac22"
          d="M160 65c-3 29-14 58-44 68l-38 11h37c25-5 46-43 49-80"
          stroke="none"
        />
        <ellipse fill="#ffe88f" cx="98.5" cy="58" rx="67.5" ry="15.5" />
        <path fill="currentColor" stroke="none" d="M42 62c10-14 102-15 113 0-21 12-91 12-113 0Z" />
        <path d="M67 58q12-2 23-2M55 60l3-.5" strokeWidth="2.5" stroke="#ffcf49" />
        <path d="M41 73q0 7 5 16" stroke="#fff4bb" strokeWidth="5" />
        <path d="M58 111l10-2m46 0 10 2" stroke="#ff9776" strokeWidth="7" />
        <g
          style={{
            transform: `translate(${choice ? (choice - 3) * 3 : 0}px,${choice ? 4 : 0}px)`,
            transition: "transform 230ms ease-out",
          }}
        >
          {done ? (
            <path d="M65 98q5-13 11 0m29 0q6-13 12 0" />
          ) : (
            <>
              <g fill="currentColor" stroke="none">
                <ellipse cx="70" cy="96" rx="5.3" ry="9.3" />
                <ellipse cx="112" cy="96" rx="5.3" ry="9.3" />
              </g>
              <path stroke="#fff" d="M68 93v1m42-1v1" strokeWidth="3" />
            </>
          )}
          {choice && choice < 3 && !done ? (
            <path d="M83 113q8-9 16 0" />
          ) : (
            <path d="M81 105c3 10 16 10 19-1" />
          )}
        </g>
      </g>
      <g fill="white">
        {[0, 118].map((x) => (
          <g key={x} transform={`translate(${x},0)`}>
            <path d="M22 139c-3-7 2-16 11-15 4-8 13-8 18-2 8-2 15 4 15 12 6 1 9 6 7 12-2 8-9 10-14 6-3 8-14 7-17 0-5 8-18 4-18-4-8 1-11-5-2-9Z" />
            <path d="M42 152q-3-8 0-14m17 14q2-6-1-13m-34 9 2-8" strokeWidth="3" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function Underline({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 25"
      aria-hidden
      preserveAspectRatio="none"
      className={cn(
        "pointer-events-none absolute -bottom-[.11em] left-0 -z-10 h-[.25em] w-full text-sun",
        className,
      )}
    >
      <path
        fill="currentColor"
        d="M3 13C61 1 232-5 296 8Q305 13 290 14L265 14Q290 20 274 22C185 15 69 19 9 25Q-6 22 3 13Z"
      />
    </svg>
  );
}
