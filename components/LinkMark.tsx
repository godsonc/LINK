export function LinkMark({ className = "h-28 w-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <circle cx="28" cy="78" r="10" fill="#2F6FED" />
      <circle cx="46" cy="42" r="9" fill="#16A34A" />
      <circle cx="72" cy="28" r="11" fill="#5B2A86" />
      <circle cx="92" cy="58" r="8" fill="#E07A2F" />
      <circle cx="78" cy="88" r="9" fill="#DB2777" />
      <path
        d="M28 78 L46 42 L72 28 L92 58 L78 88 L46 42"
        fill="none"
        stroke="#5B2A86"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
