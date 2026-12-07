import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import { TOOTH_PATH } from './Tooth'
import { ease } from './motion'

/**
 * Lightweight "3D" tooth: layered SVG gradients + CSS perspective.
 * Floats, rotates subtly, and tilts toward the pointer.
 */
export function FloatingTooth({ className = '', delay = 0 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18, mass: 0.8 })
  const sy = useSpring(my, { stiffness: 60, damping: 18, mass: 0.8 })
  const rotateY = useTransform(sx, [-1, 1], [-16, 16])
  const rotateX = useTransform(sy, [-1, 1], [12, -12])
  const shineX = useTransform(sx, [-1, 1], [-18, 18])

  useEffect(() => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1)
      my.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce, mx, my])

  return (
    <motion.div
      className={`relative [perspective:900px] ${className}`}
      initial={{ opacity: 0, scale: 0.82, y: 40 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1.2, ease, delay }}
      aria-hidden="true"
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }} className="relative">
        <div className="anim-float">
          <svg viewBox="0 0 400 360" className="w-full h-auto overflow-visible drop-shadow-[0_30px_40px_rgba(15,103,198,0.22)]">
            <defs>
              <radialGradient id="ft-body" cx="35%" cy="28%" r="80%">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset=".45" stopColor="#F2F8FF" />
                <stop offset=".8" stopColor="#DDF1FD" />
                <stop offset="1" stopColor="#A8E0F7" />
              </radialGradient>
              <linearGradient id="ft-depth" x1="0" y1="0" x2="0" y2="1">
                <stop offset=".45" stopColor="#2391FF" stopOpacity="0" />
                <stop offset="1" stopColor="#2391FF" stopOpacity=".28" />
              </linearGradient>
              <linearGradient id="ft-rim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="1" stopColor="#65D0F4" />
              </linearGradient>
              <radialGradient id="ft-shine" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="#fff" stopOpacity=".95" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <clipPath id="ft-clip">
                <path d={TOOTH_PATH} transform="translate(24 -40) scale(5.6)" />
              </clipPath>
            </defs>
            <g transform="translate(24 -40) scale(5.6)">
              <path d={TOOTH_PATH} fill="url(#ft-body)" />
              <path d={TOOTH_PATH} fill="url(#ft-depth)" />
              <path d={TOOTH_PATH} fill="none" stroke="url(#ft-rim)" strokeWidth=".7" />
            </g>
            <g clipPath="url(#ft-clip)">
              <motion.ellipse cx="140" cy="60" rx="58" ry="34" fill="url(#ft-shine)" style={{ x: shineX }} />
              <path d="M110 230c10 50 22 76 34 76" stroke="#fff" strokeOpacity=".7" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M150 150c26 24 74 24 100 0" stroke="#2391FF" strokeOpacity=".35" strokeWidth="7" strokeLinecap="round" fill="none" />
            </g>
          </svg>
        </div>
      </motion.div>
      {/* floor shadow */}
      <div className="mx-auto -mt-2 h-5 w-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(15,103,198,.28),transparent)] anim-shadow" />
      {/* sparkles */}
      <svg viewBox="0 0 24 24" className="absolute right-[6%] top-[6%] w-7 text-primary anim-twinkle" style={{ animationDelay: '0.4s' }}>
        <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="absolute left-[4%] top-[38%] w-5 text-secondary/70 anim-twinkle" style={{ animationDelay: '1.6s' }}>
        <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="absolute right-[14%] bottom-[22%] w-4 text-primary anim-twinkle" style={{ animationDelay: '2.4s' }}>
        <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" fill="currentColor" />
      </svg>
    </motion.div>
  )
}
