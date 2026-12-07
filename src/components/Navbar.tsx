import { AnimatePresence, motion } from 'framer-motion'
import { CalendarHeart, Menu, Phone, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { clinic } from '../data/clinic'
import { track } from '../lib/analytics'
import { SectionLink, useNav, type SectionId } from '../lib/navigation'
import { ToothMark } from './Tooth'
import { ease } from './motion'

const NAV: { id: SectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'doctors', label: 'Our Doctors' },
  { id: 'treatments', label: 'Treatments' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
]

export function Logo({ onClick, light = false }: { onClick?: () => void; light?: boolean }) {
  const { pathname } = useLocation()
  return (
    <Link
      to="/"
      onClick={() => {
        onClick?.()
        if (pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
      className="group flex items-center gap-2.5 rounded-xl"
      aria-label={`${clinic.name} — home`}
    >
      <ToothMark className="h-10 w-10 shrink-0 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105" />
      <span className="leading-none">
        <span className={`block font-serif text-[1.18rem] sm:text-[1.3rem] ${light ? 'text-white' : 'text-secondary'}`}>
          Dr Subba&rsquo;s
        </span>
        <span className={`mt-1 block text-[0.62rem] font-semibold uppercase tracking-[0.22em] ${light ? 'text-white/70' : 'text-secondary'}`}>
          Dental Clinic
        </span>
      </span>
    </Link>
  )
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<SectionId>('home')
  const { requestBooking } = useNav()
  const { pathname } = useLocation()
  const drawerRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Scroll-spy (home page only)
  useEffect(() => {
    if (pathname !== '/') return
    const ids = NAV.map((n) => n.id)
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id as SectionId)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [pathname])

  // Drawer: scroll lock, Escape, focus trap
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    root.style.overflow = 'hidden'
    const first = drawerRef.current?.querySelector<HTMLElement>('a,button')
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const f = drawerRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')
        const list = [toggleRef.current!, ...Array.from(f)]
        const idx = list.indexOf(document.activeElement as HTMLElement)
        if (e.shiftKey && idx <= 0) {
          e.preventDefault()
          list[list.length - 1].focus()
        } else if (!e.shiftKey && idx === list.length - 1) {
          e.preventDefault()
          list[0].focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Close drawer if resized to desktop
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const fn = () => mq.matches && setOpen(false)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  const solid = scrolled || open
  const isActive = (id: SectionId) => pathname === '/' && active === id

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
        solid ? 'bg-white/95 shadow-[0_1px_0_var(--border),0_12px_30px_-20px_rgba(11,46,87,.3)] backdrop-blur-xl' : 'bg-white'
      }`}
    >
      <nav className="container-x flex h-[var(--nav-h)] items-center justify-between gap-4" aria-label="Main">
        <Logo onClick={() => setOpen(false)} />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <li key={n.id}>
              <SectionLink
                to={n.id}
                aria-current={isActive(n.id) ? 'location' : undefined}
                className={`relative rounded-full px-3.5 py-2 text-[0.92rem] font-medium transition-colors xl:px-4 ${
                  isActive(n.id) ? 'text-secondary' : 'text-ink/80 hover:text-secondary'
                }`}
              >
                {isActive(n.id) && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-surface" transition={{ duration: 0.5, ease }}>
                    <span className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-sun ring-2 ring-white" />
                  </motion.span>
                )}
                {n.label}
              </SectionLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href={clinic.phone.tel}
            onClick={() => track('phone_call_click', { source: 'navbar' })}
            className="hidden h-11 w-11 items-center justify-center rounded-full text-secondary ring-1 ring-line transition hover:bg-ice hover:ring-primary md:inline-flex xl:hidden"
            aria-label={`Call ${clinic.phone.display}`}
          >
            <Phone size={18} />
          </a>
          <a
            href={clinic.phone.tel}
            onClick={() => track('phone_call_click', { source: 'navbar' })}
            className="link-underline mr-2 hidden items-center gap-2 text-[0.92rem] font-semibold text-secondary xl:inline-flex"
          >
            <Phone size={16} /> {clinic.phone.display}
          </a>
          <button type="button" onClick={() => requestBooking({ source: 'navbar' })} className="btn btn-sm hidden pr-2.5 sm:inline-flex">
            Book Appointment
            <span className="btn-chip !mr-0 !h-7 !w-7" aria-hidden="true">
              <CalendarHeart size={14} />
            </span>
          </button>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-secondary transition hover:bg-sun hover:text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-drawer"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={open ? 'x' : 'm'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                {open ? <X size={20} /> : <Menu size={20} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 top-[var(--nav-h)] z-40 bg-ink/20 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              id="mobile-drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className="fixed inset-x-0 top-[var(--nav-h)] z-50 max-h-[calc(100dvh-var(--nav-h))] overflow-y-auto rounded-b-[32px] bg-white px-5 pb-8 pt-4 shadow-[var(--shadow-lift)] lg:hidden"
              initial={{ y: -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.35, ease }}
            >
              <ul className="divide-y divide-line">
                {NAV.map((n, i) => (
                  <motion.li key={n.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i + 0.08, ease }}>
                    <SectionLink
                      to={n.id}
                      onNavigate={() => setOpen(false)}
                      className="flex items-center justify-between py-4 font-serif text-2xl text-secondary"
                    >
                      {n.label}
                      <span className="text-primary" aria-hidden="true">→</span>
                    </SectionLink>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6 grid gap-3">
                <button
                  type="button"
                  className="btn w-full"
                  onClick={() => {
                    setOpen(false)
                    requestAnimationFrame(() => requestBooking({ source: 'mobile_menu' }))
                  }}
                >
                  <CalendarHeart size={18} /> Book Appointment
                </button>
                <a href={clinic.phone.tel} onClick={() => track('phone_call_click', { source: 'mobile_menu' })} className="btn btn-outline w-full">
                  <Phone size={18} /> Call {clinic.phone.display}
                </a>
              </div>
              <p className="mt-5 text-center text-sm text-muted">{clinic.hours.summary}</p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
