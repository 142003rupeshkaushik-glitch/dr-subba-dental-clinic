import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

type Mode = 'default' | 'button' | 'card' | 'text'

/**
 * Smile cursor — a trailing ring with a tiny smile that reacts to what it hovers.
 * Desktop fine-pointer only; respects reduced motion; never blocks clicks
 * (pointer-events: none) and the native cursor stays visible.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState<Mode>('default')
  const [visible, setVisible] = useState(false)
  const [down, setDown] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 350, damping: 30, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 350, damping: 30, mass: 0.6 })

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-smile-cursor')
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const t = e.target as HTMLElement | null
      if (!t?.closest) return
      if (t.closest('a,button,[role="button"],select,summary,label[for]')) setMode('button')
      else if (t.closest('[data-cursor="card"]')) setMode('card')
      else if (t.closest('input,textarea,[contenteditable="true"]')) setMode('text')
      else setMode('default')
    }
    const leave = () => setVisible(false)
    const dn = () => setDown(true)
    const up = () => setDown(false)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', dn)
    window.addEventListener('pointerup', up)
    return () => {
      document.documentElement.classList.remove('has-smile-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', dn)
      window.removeEventListener('pointerup', up)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const size = mode === 'card' ? 76 : mode === 'button' ? 52 : mode === 'text' ? 10 : 34
  const smile = mode === 'button' ? 'M7 11 C 9 17, 15 17, 17 11' : 'M8 12.5 C 10 15, 14 15, 16 12.5'

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden md:block"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className="grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-secondary/70"
        animate={{
          width: size,
          height: size,
          opacity: visible ? 1 : 0,
          scale: down ? 0.85 : 1,
          backgroundColor: mode === 'button' ? 'rgba(101,208,244,0.22)' : mode === 'card' ? 'rgba(101,208,244,0.12)' : 'rgba(255,255,255,0)',
          borderColor: mode === 'default' ? 'rgba(15,103,198,0.55)' : 'rgba(35,145,255,0.9)',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        {mode !== 'text' && (
          <motion.svg viewBox="0 0 24 24" className="text-secondary" animate={{ width: mode === 'card' ? 34 : 20, height: mode === 'card' ? 34 : 20 }}>
            {mode !== 'default' && <circle cx="9" cy="8.5" r="1.2" fill="currentColor" />}
            {mode !== 'default' && <circle cx="15" cy="8.5" r="1.2" fill="currentColor" />}
            <motion.path d={smile} animate={{ d: smile }} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </motion.svg>
        )}
      </motion.div>
    </motion.div>
  )
}
