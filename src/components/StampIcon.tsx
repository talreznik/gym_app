/** A tiny perforated stamp, drawn in the same stroke as the Lucide icons */
export function StampIcon({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 3.5h2a1 1 0 0 0 2 0h2a1 1 0 0 0 2 0h2a1 1 0 0 0 2 0h2v2a1 1 0 0 0 0 2v2a1 1 0 0 0 0 2v2a1 1 0 0 0 0 2v2a1 1 0 0 0 0 2v2h-2a1 1 0 0 0-2 0h-2a1 1 0 0 0-2 0h-2a1 1 0 0 0-2 0H5v-2a1 1 0 0 0 0-2v-2a1 1 0 0 0 0-2v-2a1 1 0 0 0 0-2v-2a1 1 0 0 0 0-2z" />
      <path d="m12 8.2 1.15 2.35 2.6.38-1.88 1.83.44 2.59L12 14.13l-2.31 1.22.44-2.59-1.88-1.83 2.6-.38z" />
    </svg>
  )
}
