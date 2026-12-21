const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  download: 'M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14',
  clock: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  search: 'M20 20l-4.2-4.2M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z',
  truck: 'M3 6.5h11v9H3zM14 10h4l3 3v2.5h-7M7.5 18.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17.5 18.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
  arrow: 'M6 4v7a3 3 0 003 3h9m0 0l-3.5-3.5M18 14l-3.5 3.5',
  question: 'M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.2-1.5 2.3M12 17.2v.3M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  info: 'M12 11v5.5M12 7.8v.2M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  mail: 'M4 6.5h16v11H4zM4.5 7l7.5 6 7.5-6',
  chevron: 'M8 10l4 4 4-4',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
