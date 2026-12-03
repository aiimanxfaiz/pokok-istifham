// Ikon SVG minimalis konsisten (tanpa emoji) untuk setiap konsep Istifham.
const PATHS = {
  tree: (
    <>
      <path d="M12 21v-7" />
      <path d="M12 14c-3.5 0-6-2.5-6-5.5C6 5.5 8.7 3 12 3s6 2.5 6 5.5c0 3-2.5 5.5-6 5.5z" />
      <path d="M9 21h6" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  glory: (
    <>
      <path d="M12 3l2.2 5.2L19.5 9l-4 3.7L16.5 18 12 15.2 7.5 18l1-5.3-4-3.7 5.3-.8z" />
    </>
  ),
  yesno: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.2l2.3 2.3 4.7-4.8" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16" />
      <path d="M5 7h14" />
      <path d="M5 7l-2.5 6h5L5 7z" />
      <path d="M19 7l-2.5 6h5L19 7z" />
      <path d="M8 20h8" />
    </>
  ),
  choice: (
    <>
      <path d="M12 20v-7" />
      <path d="M12 13l-5-5" />
      <path d="M12 13l5-5" />
      <path d="M7 11V8h3" />
      <path d="M17 11V8h-3" />
    </>
  ),
  numbers: (
    <>
      <path d="M5 9h14" />
      <path d="M5 15h14" />
      <path d="M10 4L8 20" />
      <path d="M16 4l-2 16" />
    </>
  ),
  condition: (
    <>
      <path d="M4 8h16" />
      <path d="M4 16h16" />
      <circle cx="9" cy="8" r="2.2" fill="#fff" />
      <circle cx="15" cy="16" r="2.2" fill="#fff" />
    </>
  ),
  hourglass: (
    <>
      <path d="M6 3h12" />
      <path d="M6 21h12" />
      <path d="M7 3c0 4.5 5 5.5 5 9s-5 4.5-5 9" />
      <path d="M17 3c0 4.5-5 5.5-5 9s5 4.5 5 9" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  location: (
    <>
      <path d="M12 21s-6-5.3-6-10a6 6 0 1112 0c0 4.7-6 10-6 10z" />
      <circle cx="12" cy="11" r="2.2" />
    </>
  ),
  object: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12l8-4.5" />
      <path d="M12 12v9" />
      <path d="M12 12L4 7.5" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 20a6.5 6.5 0 0113 0" />
    </>
  ),
  command: (
    <>
      <path d="M4 11v2a1 1 0 001 1h2l5 4V6L7 10H5a1 1 0 00-1 1z" />
      <path d="M16 9a4 4 0 010 6" />
      <path d="M18.5 6.5a7.5 7.5 0 010 11" />
    </>
  ),
  scold: (
    <>
      <path d="M12 4L3.5 19h17L12 4z" />
      <path d="M12 10v4" />
      <circle cx="12" cy="16.8" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  falsify: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 9l-6 6" />
      <path d="M9 9l6 6" />
    </>
  ),
  stop: (
    <>
      <polygon points="8 3 16 3 21 8 21 16 16 21 8 21 3 16 3 8" />
      <path d="M9 12h6" />
    </>
  ),
  denial: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
      <path d="M9.5 9.5l5 5" />
      <path d="M14.5 9.5l-5 5" />
    </>
  ),
  negation: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6l12.8 12.8" />
    </>
  ),
  excitement: (
    <>
      <path d="M13 3L5 14h6l-1 7 9-11h-6l0-7z" />
    </>
  ),
  affirm: (
    <>
      <path d="M4 12.5l4 4L16 8.5" />
      <path d="M12 16.5l8-8" />
    </>
  ),
  mockery: (
    <>
      <path d="M21 12c0 4.4-4 8-9 8-1.5 0-3-.3-4.3-.9L3 20l1.1-3.6C3.4 15.1 3 13.6 3 12c0-4.4 4-8 9-8s9 3.6 9 8z" />
      <path d="M9 10h.01" />
      <path d="M15 10h.01" />
      <path d="M9 14c1 1 2 1.3 3 1.3s2-.3 3-1.3" />
    </>
  ),
  belittle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8" />
      <path d="M8.5 13.5L12 17l3.5-3.5" />
    </>
  ),
  dread: (
    <>
      <path d="M12 3L2.5 19.5h19L12 3z" />
      <path d="M12 9.5v4.5" />
      <circle cx="12" cy="16.8" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  distant: (
    <>
      <path d="M3 18l6-7 4 4 4-5 4 8H3z" />
      <circle cx="8" cy="7" r="2" />
    </>
  ),
  slow: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4l-3 2" />
    </>
  ),
  warning: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5" />
      <circle cx="12" cy="16.2" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  positive: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8" />
      <path d="M8 12h8" />
    </>
  ),
  negative: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12h8" />
    </>
  ),
}

export function NodeIcon({ name, size = 14, className = '' }) {
  const shape = PATHS[name] || PATHS.target
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {shape}
    </svg>
  )
}
