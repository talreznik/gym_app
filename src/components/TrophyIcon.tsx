/** The record mark: a small gold trophy, the same in both themes, with a darker rim so it holds its shape on white */
export function TrophyIcon({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={['trophy', className].filter(Boolean).join(' ')}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* handles */}
      <path d="M7 5.5H4.8a.8.8 0 0 0-.8.8v.9a4 4 0 0 0 3.6 4M17 5.5h2.2a.8.8 0 0 1 .8.8v.9a4 4 0 0 1-3.6 4" fill="none" />
      {/* cup, stem and base */}
      <path d="M6.8 3h10.4v5.6a5.2 5.2 0 0 1-10.4 0z" />
      <path d="M10.6 13.4h2.8v3.4h-2.8z" />
      <path d="M8 21v-1.3c0-1.3 1-2.4 2.4-2.4h3.2c1.4 0 2.4 1.1 2.4 2.4V21z" />
      {/* a glint on the cup */}
      <path className="trophy-glint" d="M9.6 5.4v2.4" fill="none" />
    </svg>
  )
}
