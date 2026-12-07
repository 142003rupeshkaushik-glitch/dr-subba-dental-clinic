import type { SVGProps } from 'react'
import type { Treatment } from '../data/treatments'

export const TOOTH_PATH =
  'M20 8C12 8 8 14 8 22c0 8 4 12 5 20 1 8 3 16 8 16s5-12 11-12 6 12 11 12 7-8 8-16c1-8 5-12 5-20 0-8-4-14-12-14-6 0-8 3-12 3s-6-3-12-3Z'

/** Brand mark: tooth with a smile line. */
export function ToothMark({ className = '', ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...rest}>
      <defs>
        <linearGradient id="tm-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#65D0F4" />
          <stop offset="1" stopColor="#2391FF" />
        </linearGradient>
      </defs>
      <path d={TOOTH_PATH} fill="url(#tm-g)" />
      <path d="M21 24c4 6 18 6 22 0" stroke="#FFF83F" strokeWidth="3.6" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Line icons for each treatment, built on the brand tooth shape. */
export function TreatmentIcon({ name, className = '' }: { name: Treatment['icon']; className?: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {name === 'rootcanal' && (
        <g {...common}>
          <path d={TOOTH_PATH} />
          <path d="M26 22v18M38 22v18" strokeDasharray="3 4" />
          <circle cx="32" cy="20" r="3" fill="currentColor" stroke="none" />
        </g>
      )}
      {name === 'implant' && (
        <g {...common}>
          <path d="M18 10c-5 0-8 4-8 9 0 4 2 7 4 9h36c2-2 4-5 4-9 0-5-3-9-8-9-5 0-6 2-10 2s-5-2-10-2-3 0-8 0Z" />
          <path d="M26 28h12v6H26zM27 34l1 22h8l1-22M25 40h14M26 46h12M27 52h10" />
        </g>
      )}
      {name === 'crown' && (
        <g {...common}>
          <path d={TOOTH_PATH} />
          <path d="M14 24l6-8 6 6 6-8 6 8 6-6 6 8" />
        </g>
      )}
      {name === 'filling' && (
        <g {...common}>
          <path d={TOOTH_PATH} />
          <path d="M26 20c2 4 10 4 12 0-1 6-3 8-6 8s-5-2-6-8Z" fill="currentColor" fillOpacity=".25" />
        </g>
      )}
      {name === 'laminate' && (
        <g {...common}>
          <path d="M22 8h20c3 0 4 2 4 5l-2 34c0 6-5 11-12 11s-12-5-12-11l-2-34c0-3 1-5 4-5Z" />
          <path d="M16 14c0-4 2-7 6-7M18 46c1 6 6 11 12 12" strokeOpacity=".55" />
          <path d="M28 18v20" strokeOpacity=".5" />
        </g>
      )}
      {name === 'inlay' && (
        <g {...common}>
          <path d={TOOTH_PATH} />
          <path d="M24 16h16v12H24z" fill="currentColor" fillOpacity=".2" />
        </g>
      )}
      {name === 'consult' && (
        <g {...common}>
          <circle cx="40" cy="20" r="11" />
          <circle cx="40" cy="20" r="6" strokeOpacity=".45" />
          <path d="M32 28 12 52" strokeWidth="4" />
          <path d="M44 15c2 1 3 3 3 5" strokeOpacity=".7" />
        </g>
      )}
    </svg>
  )
}
