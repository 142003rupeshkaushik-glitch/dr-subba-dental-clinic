import { motion, useReducedMotion } from 'framer-motion'
import { ease } from './motion'

/** Signature animated smile curve that draws itself. */
export function SmileLine({
  className = '',
  stroke = 'var(--primary)',
  width = 6,
  delay = 0,
  immediate = false,
  duration = 1.6,
  stretch = false,
}: {
  stretch?: boolean
  className?: string
  stroke?: string
  width?: number
  delay?: number
  immediate?: boolean
  duration?: number
}) {
  const reduce = useReducedMotion()
  const draw = {
    hidden: { pathLength: reduce ? 1 : 0, opacity: reduce ? 1 : 0 },
    show: { pathLength: 1, opacity: 1, transition: { pathLength: { duration, ease, delay }, opacity: { duration: 0.2, delay } } },
  }
  const dot = {
    hidden: { scale: reduce ? 1 : 0, opacity: reduce ? 1 : 0 },
    show: (i: number) => ({ scale: 1, opacity: 1, transition: { delay: delay + (i === 0 ? 0 : duration * 0.92), duration: 0.4, ease } }),
  }
  const trigger = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } }
  return (
    <motion.svg viewBox="0 0 240 60" fill="none" className={className} aria-hidden="true" initial="hidden" preserveAspectRatio={stretch ? 'none' : undefined} {...trigger}>
      <motion.path
        d="M14 14 C 60 62, 180 62, 226 14"
        stroke={stroke}
        strokeWidth={width}
        strokeLinecap="round"
        variants={draw}
        vectorEffect={stretch ? 'non-scaling-stroke' : undefined}
      />
      {!stretch && <motion.circle cx="14" cy="14" r={width * 0.75} fill={stroke} custom={0} variants={dot} />}
      {!stretch && <motion.circle cx="226" cy="14" r={width * 0.75} fill={stroke} custom={1} variants={dot} />}
    </motion.svg>
  )
}

/** Section transition: a centred smile that draws between sections. */
export function SmileDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex justify-center ${className}`} aria-hidden="true">
      <SmileLine className="w-28 sm:w-36" width={5} />
    </div>
  )
}
