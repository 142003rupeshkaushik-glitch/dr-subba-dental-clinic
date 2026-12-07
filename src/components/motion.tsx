import { motion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

export const ease = [0.22, 1, 0.36, 1] as const

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
}

export const stagger = (gap = 0.1, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
})

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  as?: 'div' | 'li' | 'p' | 'span' | 'section' | 'article'
}

/** Fades + lifts content into view once. */
export function Reveal({ children, className, delay = 0, y = 28, as = 'div' }: RevealProps) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.85, ease, delay }}
    >
      {children}
    </M>
  )
}

/** Splits a heading into lines that slide up from a mask, staggered. */
export function LineReveal({
  lines,
  className,
  as = 'h2',
  delay = 0,
  immediate = false,
  id,
}: {
  id?: string
  lines: ReactNode[]
  className?: string
  as?: 'h1' | 'h2' | 'h3'
  delay?: number
  immediate?: boolean
}) {
  const M = motion[as]
  const trigger = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } }
  return (
    <M id={id} className={className} initial="hidden" {...trigger} variants={stagger(0.12, delay)}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className="block"
            variants={{ hidden: { y: '110%' }, show: { y: '0%', transition: { duration: 0.95, ease } } }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </M>
  )
}

export function SectionHeading({
  eyebrow,
  lines,
  lede,
  center = false,
  titleId,
}: {
  eyebrow: string
  lines: ReactNode[]
  lede?: ReactNode
  center?: boolean
  titleId?: string
}) {
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <Reveal>
        <p className={`eyebrow ${center ? 'justify-center' : ''}`}>{eyebrow}</p>
      </Reveal>
      <LineReveal id={titleId} lines={lines} className="h-section mt-4" />
      {lede && (
        <Reveal delay={0.15}>
          <p className={`lede mt-5 ${center ? 'mx-auto' : ''}`}>
            {lede}
          </p>
        </Reveal>
      )}
    </div>
  )
}
