import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

/** Counts up to a VERIFIED figure when scrolled into view. */
export function Counter({ to, decimals = 0, duration = 1.6 }: { to: number; decimals?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [val, setVal] = useState(reduce ? to : 0)
  useEffect(() => {
    if (!inView || reduce) return
    const c = animate(0, to, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setVal })
    return () => c.stop()
  }, [inView, to, duration, reduce])
  return (
    <span ref={ref}>
      <span aria-hidden="true">{val.toFixed(decimals)}</span>
      <span className="sr-only">{to.toFixed(decimals)}</span>
    </span>
  )
}
