import type { ReactElement } from 'react'

/** Small line illustrations, drawn in code so the demo needs no image hosting. */
const ink = '#15171C'

const common = {
  fill: 'none',
  stroke: ink,
  strokeWidth: 2.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

const shapes: Record<string, ReactElement> = {
  dripper: (
    <g {...common}>
      <path d="M28 36h64l-16 38H44z" fill="#fff" />
      <path d="M42 74h36v8H42z" fill="#fff" />
      <path d="M36 82h48v14a12 12 0 0 1-12 12H48a12 12 0 0 1-12-12z" fill="#fff" />
      <path d="M84 88h6a8 8 0 0 1 0 16h-6" />
      <path d="M60 50v10" />
    </g>
  ),
  kettle: (
    <g {...common}>
      <path d="M34 98V64q0-18 24-18t24 18v34z" fill="#fff" />
      <path d="M52 42h12" />
      <circle cx="58" cy="37" r="4" fill="#fff" />
      <path d="M82 70l18-26 4 3-16 31" fill="#fff" />
      <path d="M34 60q-22-2-18 20 2 10 18 8" />
      <path d="M30 98h56" />
    </g>
  ),
  grinder: (
    <g {...common}>
      <path d="M60 50V30h30" />
      <circle cx="92" cy="30" r="5" fill="#fff" />
      <rect x="40" y="48" width="40" height="9" rx="3" fill="#fff" />
      <path d="M44 57h32l-3 42H47z" fill="#fff" />
      <rect x="46" y="99" width="28" height="9" rx="3" fill="#fff" />
    </g>
  ),
  scale: (
    <g {...common}>
      <rect x="32" y="46" width="56" height="8" rx="4" fill="#fff" />
      <rect x="22" y="62" width="76" height="38" rx="8" fill="#fff" />
      <rect x="34" y="71" width="52" height="14" rx="3" />
      <path d="M44 92h6M60 92h6M76 92h4" />
    </g>
  ),
  beans: (
    <g {...common}>
      <path d="M36 38h48l7 62q1 7-6 7H35q-7 0-6-7z" fill="#fff" />
      <rect x="35" y="30" width="50" height="10" rx="3" fill="#fff" />
      <rect x="42" y="54" width="36" height="34" rx="5" />
      <ellipse cx="60" cy="71" rx="7" ry="10" />
      <path d="M60 61q-5 10 0 20" />
    </g>
  ),
  mug: (
    <g {...common}>
      <path d="M34 50h48v38a10 10 0 0 1-10 10H44a10 10 0 0 1-10-10z" fill="#fff" />
      <path d="M82 58h6a10 10 0 0 1 0 22h-6" />
      <path d="M48 40q-4-5 0-10M60 40q-4-5 0-10M72 40q-4-5 0-10" />
    </g>
  ),
}

export function Art({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 120 120" role="img" aria-hidden="true" width="100%" height="100%">
      {shapes[name]}
    </svg>
  )
}
