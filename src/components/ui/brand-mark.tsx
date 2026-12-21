/** Знак Profit Tracker: растущие столбцы, стрелка и чек-лист. */
export default function BrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <g fill="currentColor">
        <rect x="4" y="44" width="8" height="15" rx="3" />
        <rect x="15" y="36" width="8" height="23" rx="3" />
        <rect x="26" y="28" width="8" height="31" rx="3" />
        <rect x="37" y="22" width="8" height="37" rx="3" />
      </g>
      <path d="M5 33C17 31 27 21 39 9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M31 8L46 5L43 19Z" fill="currentColor" />
      <rect x="36" y="23" width="24" height="29" rx="5" stroke="currentColor" strokeWidth="3.5" />
      <rect x="41" y="19" width="14" height="7" rx="3" stroke="currentColor" strokeWidth="3.5" />
      <path d="M41 34L44 37L49 31" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M41 44L44 47L49 41" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M52 35H56" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M52 45H56" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
