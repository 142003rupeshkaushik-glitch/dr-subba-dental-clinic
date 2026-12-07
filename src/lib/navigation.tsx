import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { track } from './analytics'

export const SECTIONS = {
  home: 'home',
  about: 'about',
  doctors: 'doctors',
  treatments: 'treatments',
  reviews: 'reviews',
  contact: 'contact',
  appointment: 'appointment',
  faq: 'faq',
} as const
export type SectionId = (typeof SECTIONS)[keyof typeof SECTIONS]

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function scrollToId(id: string, focus = false): boolean {
  const el = document.getElementById(id)
  if (!el) return false
  if (id === 'home') window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' })
  else el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' })
  if (focus) {
    // Move keyboard/screen-reader focus to the section without jumping
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
    el.focus({ preventScroll: true })
  }
  return true
}

type BookingPrefill = { treatment: string | null; nonce: number }

type NavCtx = {
  /** Smooth-scroll to a section on the current page, or navigate home and then scroll. */
  goToSection: (id: SectionId) => void
  /** Open the appointment form, optionally with a treatment preselected. */
  requestBooking: (opts?: { treatment?: string; source?: string }) => void
  prefill: BookingPrefill
}

const Ctx = createContext<NavCtx | null>(null)

export function NavigationProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [prefill, setPrefill] = useState<BookingPrefill>({ treatment: null, nonce: 0 })

  const goToSection = useCallback(
    (id: SectionId) => {
      if (scrollToId(id, true)) {
        history.replaceState(history.state, '', id === 'home' ? pathname : `#${id}`)
        return
      }
      navigate(id === 'home' ? '/' : `/#${id}`)
    },
    [navigate, pathname],
  )

  const requestBooking = useCallback(
    (opts?: { treatment?: string; source?: string }) => {
      track(opts?.treatment ? 'treatment_enquiry' : 'appointment_cta_click', { source: opts?.source })
      setPrefill((p) => ({ treatment: opts?.treatment ?? null, nonce: p.nonce + 1 }))
      if (document.getElementById('appointment')) {
        scrollToId('appointment')
        history.replaceState(history.state, '', '#appointment')
      } else {
        navigate('/#appointment')
      }
    },
    [navigate],
  )

  const value = useMemo(() => ({ goToSection, requestBooking, prefill }), [goToSection, requestBooking, prefill])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useNav() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useNav must be used within NavigationProvider')
  return v
}

/** Anchor that has a real href (works without JS / in new tab) and smooth-scrolls when possible. */
export function SectionLink({
  to,
  children,
  className,
  onNavigate,
  ...rest
}: {
  to: SectionId
  children: ReactNode
  className?: string
  onNavigate?: () => void
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'>) {
  const { goToSection } = useNav()
  return (
    <a
      href={to === 'home' ? '/' : `/#${to}`}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
        e.preventDefault()
        if (onNavigate) {
          onNavigate()
          // let the drawer release its scroll lock first
          requestAnimationFrame(() => goToSection(to))
        } else goToSection(to)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
