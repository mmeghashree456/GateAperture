const paths = {
  user: <><circle cx="12" cy="8" r="3.25"/><path d="M5 21v-2a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2"/></>,
  grid: <><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17m-17 5h17M9 9.5v10"/></>,
  chart: <><path d="M4 4v16h16M8 16v-3m4 3V8m4 8v-6m4 6V5"/></>,
  calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7 3v4m10-4v4M3.5 10h17m-12 4h1m5 0h1m-7 3.5h1"/></>,
  clipboard: <><path d="M8 5H5v16h14V5h-3M8 3h8v5H8zM8 12h8m-8 4h6"/></>,
  play: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></>,
  edit: <><path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm10-10 4 4"/></>,
  history: <><path d="M4 11a8 8 0 1 1 2 6M4 6v5h5m3-4v5l3 2"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M8 7h8m-8 4h6"/></>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  layers: <><path d="m12 3 9 4.5L12 12 3 7.5 12 3ZM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  circleCheck: <><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.3 2.3 4.8-4.8"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  revision: <><path d="M4 11a8 8 0 1 1 2.7 7M4 6v5h5"/><path d="M12 8v4l2.4 1.6"/></>,
  flag: <><path d="M5 21V4m0 1c2.2-1.5 4.2-1.5 7 0s4.8 1.5 7 0v10c-2.2 1.5-4.2 1.5-7 0s-4.8-1.5-7 0"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 4.5 4.5"/></>,
  down: <path d="m7 10 5 5 5-5"/>,
  left: <path d="m14 7-5 5 5 5"/>,
  right: <path d="m10 7 5 5-5 5"/>,
  x: <path d="m6 6 12 12M18 6 6 18"/>,
  file: <><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/></>,
  shield: <><path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/></>,
}

export type IconName = keyof typeof paths

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg width="25" height="25" viewBox="0 0 28 28" fill="none">
        <path d="M14 3.8 23 9v10l-9 5.2L5 19V9l9-5.2Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round"/>
        <path d="m14 3.8-5 8.7m14-3.5H13m10 10-5-8.7m-4 13.9 5-8.7M5 19h10M5 9l5 8.7" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round"/>
      </svg>
    </span>
  )
}
