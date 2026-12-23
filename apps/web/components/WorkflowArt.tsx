export function WorkflowArt({
  step,
  className,
}: {
  step: "build" | "share" | "analyze";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 90"
      aria-hidden
      className={className}
      stroke="currentColor"
      fill="none"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {step === "build" ? (
        <>
          <g transform="rotate(-9 48 45)">
            <rect x="18" y="12" width="53" height="68" rx="6" fill="currentColor" />
            <rect x="15" y="9" width="53" height="68" rx="6" fill="white" />
            <rect x="24" y="18" width="35" height="9" rx="2" fill="#ffda50" />
            <path d="M24 38l3 3 6-7m-9 16 3 3 6-7m-9 17 3 3 6-7m6-22h17M39 50h12M39 63h6" />
          </g>
          <g transform="rotate(33 72 43)">
            <path d="M66 20q0-4 4-4h5q4 0 4 4v44l-6 13-7-13Z" fill="#ffda50" />
            <path d="M66 27v-7q0-4 4-4h5q4 0 4 4v7Z" fill="#ffa482" />
            <path d="M66 64q6-4 13 0l-6 13Z" fill="#fff2d4" />
            <path d="M71 73h4m-3-41v24" strokeWidth="2" />
          </g>
          <path d="m7 37-5-2m6-11-6-7m13 2-2-7" />
        </>
      ) : step === "share" ? (
        <>
          <path
            d="M6 61c5 21 32 20 32 8 0-10-20 3-7 11 9 6 19-1 23-10"
            strokeDasharray="4 6"
            strokeWidth="2.4"
          />
          <path d="m11 35 79-25-26 61-19-18-13 10-1-19Z" fill="#a4e6c7" />
          <path d="m32 63 6-15 52-38-59 34Z" fill="white" />
          <path d="m32 63 6-15 7 5Z" fill="currentColor" />
          <path d="m41 50 6 5m-18-33-8-8m20 4-3-11m43 47 11-4m-14 13 9 3" />
        </>
      ) : (
        <>
          <g transform="rotate(-6 48 45)">
            <rect x="11" y="18" width="71" height="59" rx="7" fill="currentColor" />
            <rect x="8" y="15" width="71" height="59" rx="7" fill="white" />
            <path d="M20 64V50h10v14m9 0V39h10v25m9 0V29h10v35" fill="#c5afff" />
            <path d="M17 64h54M20 39l13-11 7 3 12-10m-8 0h8v8" />
          </g>
          <path fill="#ffda50" d="M82 3q0 17 14 18-14 3-14 19-2-16-16-19Q80 20 82 3Z" />
          <path d="m89 48 7-4m-7 11 7 1" />
        </>
      )}
    </svg>
  );
}
