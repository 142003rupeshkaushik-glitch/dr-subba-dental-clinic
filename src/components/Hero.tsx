import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, CalendarHeart, Clock, MapPin } from 'lucide-react'
import { useRef } from 'react'
import { clinic, links } from '../data/clinic'
import { SectionLink, useNav } from '../lib/navigation'
import { FloatingTooth } from './FloatingTooth'
import { LineReveal, ease } from './motion'
import { OpenStatus } from './OpenStatus'
import { SmileLine } from './Smile'
import { Stars } from './Stars'

export function Hero() {
  const { requestBooking } = useNav()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yBlob = useTransform(scrollYProgress, [0, 1], [0, 140])
  const yArch = useTransform(scrollYProgress, [0, 1], [0, -60])

  return (
    <section id="home" ref={ref} aria-labelledby="hero-title" className="relative overflow-hidden pt-[calc(var(--nav-h)+1.5rem)] lg:min-h-[100svh]">
      {/* 1. background */}
      <motion.div className="pointer-events-none absolute inset-0 -z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }} aria-hidden="true">
        <div className="absolute inset-0 grain-bg" />
        <motion.div style={{ y: yBlob }} className="absolute -right-40 -top-40 h-[620px] w-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(96,193,229,.28),transparent)]" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-b from-transparent to-white" />
      </motion.div>

      <div className="container-x grid items-center gap-12 pb-16 lg:grid-cols-[1.12fr_.88fr] lg:gap-8 lg:pb-24">
        <div className="relative z-10 pt-6 lg:pt-0">
          <motion.p className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease }}>
            Dentist in Janakpuri, New Delhi
          </motion.p>

          {/* 2. headline line-by-line */}
          <LineReveal
            as="h1"
            immediate
            delay={0.35}
            className="h-display mt-5 text-secondary"
            id="hero-title"
            lines={[
              'Your Smile Deserves',
              <span key="l2" className="inline-block pb-[0.3em]">
                A Little{' '}
                <em className="relative inline-block whitespace-nowrap italic text-sky-ink">
                  More Care.
                  <SmileLine immediate stretch delay={1.25} className="absolute -bottom-[0.3em] left-[2%] h-[0.32em] w-[96%]" width={6} />
                </em>
              </span>,
            ]}
          />

          {/* 3. supporting paragraph */}
          <motion.p className="lede mt-8 max-w-[34rem]" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.05, ease }}>
            Thoughtful dental care, experienced professionals and a commitment to making every smile healthier and more confident.
          </motion.p>

          {/* 4. CTAs */}
          <motion.div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.25, ease }}>
            <button type="button" className="btn" onClick={() => requestBooking({ source: 'hero' })}>
              <CalendarHeart size={18} /> Book Your Appointment
            </button>
            <SectionLink to="treatments" className="btn btn-outline">
              Explore Our Treatments <ArrowRight size={18} className="btn-arrow" />
            </SectionLink>
          </motion.div>

          <motion.div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 1.5 }}>
            {clinic.rating.show && (
              <a
                href={links.googleReviews}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 rounded-full bg-white/80 py-2 pl-2 pr-4 shadow-[var(--shadow-soft)] ring-1 ring-line transition hover:ring-primary"
                aria-label={`${clinic.rating.value} out of 5 Google rating from ${clinic.rating.count} reviews — opens Google Maps`}
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-ice font-serif text-lg text-secondary">G</span>
                <span className="leading-tight">
                  <span className="flex items-center gap-2 font-semibold text-secondary">
                    {clinic.rating.value}/5 <Stars value={clinic.rating.value} size={14} />
                  </span>
                  <span className="text-muted group-hover:text-secondary">Google Rating | {clinic.rating.count} Reviews</span>
                </span>
              </a>
            )}
            <OpenStatus className="font-medium text-body" />
          </motion.div>
        </div>

        {/* Visual composition */}
        <motion.div style={{ y: yArch }} className="relative mx-auto w-full max-w-[520px]">
          <motion.div
            className="relative aspect-[4/4.6] w-full overflow-hidden rounded-t-[999px] rounded-b-[48px] bg-gradient-to-b from-ice via-pale to-white ring-1 ring-line"
            initial={{ clipPath: 'inset(100% 0% 0% 0% round 999px 999px 48px 48px)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0% round 999px 999px 48px 48px)' }}
            transition={{ duration: 1.3, ease, delay: 0.15 }}
          >
            <div className="absolute inset-0 dot-grid opacity-60" aria-hidden="true" />
            <svg viewBox="0 0 400 400" className="anim-spin-slow absolute left-1/2 top-[44%] w-[92%] -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
              <circle cx="200" cy="200" r="190" fill="none" stroke="#60C1E5" strokeOpacity=".45" strokeDasharray="2 10" strokeWidth="2" strokeLinecap="round" />
              <circle cx="200" cy="10" r="6" fill="#60C1E5" />
            </svg>
            <div className="absolute left-1/2 top-[44%] w-[70%] -translate-x-1/2 -translate-y-1/2">
              <FloatingTooth delay={0.6} />
            </div>
            <div className="absolute inset-x-0 bottom-8 text-center">
              <SmileLine immediate delay={1.6} className="mx-auto w-24" width={5} />
              <p className="mt-2 font-serif text-xl text-secondary sm:text-2xl">{clinic.tagline}</p>
            </div>
          </motion.div>

          {/* floating info chips */}
          <motion.div
            className="anim-drift absolute -left-2 top-[18%] hidden rounded-2xl bg-white/90 p-3.5 pr-5 shadow-[var(--shadow-lift)] ring-1 ring-line backdrop-blur sm:flex sm:items-center sm:gap-3 lg:-left-10"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.6, duration: 0.8, ease }}
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-ice text-secondary"><Clock size={18} /></span>
            <span className="text-sm leading-tight">
              <span className="block font-semibold text-secondary">Mon – Sat</span>
              <span className="text-muted">10–1:30 &amp; 5–8 PM</span>
            </span>
          </motion.div>
          <motion.div
            className="anim-drift absolute -right-2 bottom-[24%] hidden rounded-2xl bg-white/90 p-3.5 pr-5 shadow-[var(--shadow-lift)] ring-1 ring-line backdrop-blur sm:flex sm:items-center sm:gap-3 lg:-right-8"
            style={{ animationDelay: '-4s' }}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.8, duration: 0.8, ease }}
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary text-white"><MapPin size={18} /></span>
            <span className="text-sm leading-tight">
              <span className="block font-semibold text-secondary">Janakpuri</span>
              <span className="text-muted">{clinic.address.landmark}</span>
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
