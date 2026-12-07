import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, CheckCircle2, HeartHandshake, MapPin } from 'lucide-react'
import { useRef } from 'react'
import { clinic, links } from '../data/clinic'
import { resolveImage } from '../data/images'
import { SectionLink, useNav } from '../lib/navigation'
import { FloatingTooth } from './FloatingTooth'
import { ease } from './motion'
import { OpenStatus } from './OpenStatus'
import { SmartImage } from './SmartImage'
import { Stars } from './Stars'

const heroImage = resolveImage('hero')

/** Yellow, smile-shaped highlighter that draws itself under a phrase. */
function SmileHighlight({ delay }: { delay: number }) {
  const reduce = useReducedMotion()
  return (
    <svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute -bottom-[0.06em] left-[-3%] -z-10 h-[0.42em] w-[106%] overflow-visible">
      <motion.path
        d="M6 10 C 80 40, 220 40, 294 10"
        stroke="var(--accent)"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease, delay }}
      />
    </svg>
  )
}

const line = {
  hidden: { y: '110%' },
  show: (i: number) => ({ y: '0%', transition: { duration: 0.85, ease, delay: 0.25 + i * 0.12 } }),
}

export function Hero() {
  const { requestBooking } = useNav()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yImg = useTransform(scrollYProgress, [0, 1], [0, 70])
  const yDeco = useTransform(scrollYProgress, [0, 1], [0, -50])

  return (
    <section id="home" ref={ref} aria-labelledby="hero-title" className="relative overflow-hidden bg-white pt-[calc(var(--nav-h)+1.25rem)] lg:pt-[calc(var(--nav-h)+2.5rem)]">
      {/* 1. background */}
      <motion.div className="pointer-events-none absolute inset-0 -z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} aria-hidden="true">
        <div className="absolute right-0 top-0 h-full w-full bg-[linear-gradient(180deg,#fff_0%,var(--background)_100%)] lg:w-[46%] lg:rounded-bl-[120px] lg:bg-[linear-gradient(160deg,var(--surface)_0%,var(--background)_70%,#fff_100%)]" />
        <div className="absolute right-0 top-0 hidden h-full w-[46%] dot-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)] lg:block" />
      </motion.div>

      <div className="container-x grid items-center gap-10 pb-14 lg:items-start lg:grid-cols-[1.05fr_.95fr] lg:gap-12 lg:pb-24">
        {/* LEFT */}
        <div className="relative z-10">
          {/* 2. eyebrow */}
          <motion.p
            className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-4 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-secondary shadow-[var(--shadow-soft)]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease }}
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-sun text-ink" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                <path d="M6 10c2.5 5 9.5 5 12 0" />
              </svg>
            </span>
            Your Smile, Our Priority
          </motion.p>

          {/* 3. headline, line by line */}
          <motion.h1 id="hero-title" className="h-display mt-6 text-ink" initial="hidden" animate="show">
            <span className="block overflow-hidden pb-[0.06em]">
              <motion.span className="block" custom={0} variants={line}>
                A Healthier Smile.
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.14em]">
              <motion.span className="block" custom={1} variants={line}>
                A More{' '}
                <span className="relative isolate inline-block whitespace-nowrap">
                  <em className="italic text-sky-ink">Confident You.</em>
                  <SmileHighlight delay={0.95} />
                </span>
              </motion.span>
            </span>
            <span className="sr-only"> — Dentist in Janakpuri, New Delhi</span>
          </motion.h1>

          {/* 4. description */}
          <motion.p className="lede mt-6 max-w-[33rem]" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.6, ease }}>
            Thoughtful dental care, experienced professionals and a welcoming environment dedicated to keeping your smile healthy and confident.
          </motion.p>

          {/* 5. CTAs */}
          <motion.div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.75, ease }}>
            <button type="button" className="btn" onClick={() => requestBooking({ source: 'hero' })}>
              Book Your Appointment
              <span className="btn-chip" aria-hidden="true">
                <ArrowRight size={15} />
              </span>
            </button>
            <SectionLink to="treatments" className="btn btn-outline">
              Explore Our Treatments <ArrowRight size={18} className="btn-arrow" />
            </SectionLink>
          </motion.div>

          {/* trust + reassurance */}
          <motion.div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 0.95 }}>
            {clinic.rating.show && (
              <a
                href={links.googleReviews}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3"
                aria-label={`${clinic.rating.value} out of 5 on Google from ${clinic.rating.count} reviews — opens Google Maps`}
              >
                <span className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white font-serif text-xl text-secondary shadow-[var(--shadow-soft)] transition group-hover:border-brand">G</span>
                <span className="leading-tight">
                  <Stars value={clinic.rating.value} size={15} />
                  <span className="mt-1 block whitespace-nowrap text-sm text-body">
                    <strong className="font-semibold text-ink">{clinic.rating.value}/5</strong> on Google <span className="text-muted">|</span> {clinic.rating.count} Reviews
                  </span>
                </span>
              </a>
            )}
            <p className="flex items-center gap-2 text-sm text-muted sm:border-l sm:border-line sm:pl-7">
              <CheckCircle2 size={17} className="shrink-0 text-secondary" aria-hidden="true" />
              Request online — we&rsquo;ll call to confirm your time.
            </p>
          </motion.div>
        </div>

        {/* RIGHT — photo composition */}
        <div className="relative mx-auto w-full max-w-[640px] lg:mt-6 lg:max-w-none">
          {/* soft blue shape behind photo */}
          <motion.div
            style={{ y: yDeco }}
            className="absolute -right-4 -top-5 bottom-10 left-10 rounded-[40px_140px_40px_40px] bg-gradient-to-br from-sky/45 to-brand/25 sm:-right-6 sm:-top-6"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease, delay: 0.2 }}
            aria-hidden="true"
          />

          {/* 6. photo reveals through a mask */}
          <motion.div
            style={{ y: yImg }}
            className="relative"
            initial={{ clipPath: 'inset(0% 0% 100% 0% round 40px 140px 40px 40px)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0% round 40px 140px 40px 40px)' }}
            transition={{ duration: 1.1, ease, delay: 0.3 }}
          >
            <SmartImage
              image={heroImage}
              priority
              sizes="(min-width: 1024px) 46vw, 92vw"
              position="42% 40%"
              className="aspect-[5/4] w-full rounded-[40px_140px_40px_40px] lg:aspect-[6/5]"
              imgClassName="scale-[1.02]"
              labelPosition="top-left"
            />
          </motion.div>

          {/* floating card: Thoughtful Care */}
          <motion.div
            className="absolute -bottom-5 left-3 z-10 flex max-w-[16.5rem] items-center gap-3 rounded-2xl bg-white p-3.5 pr-5 shadow-[var(--shadow-lift)] ring-1 ring-line sm:-left-6 sm:bottom-8"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.15, ease }}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sun text-ink">
              <HeartHandshake size={20} />
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-[1.15rem] text-ink">Thoughtful Care.</span>
              <span className="text-sm text-muted">Every visit, every smile.</span>
            </span>
          </motion.div>

          {/* floating card: live open status + location */}
          <motion.div
            className="absolute right-3 top-4 z-10 hidden rounded-2xl bg-white/95 px-4 py-3 text-sm shadow-[var(--shadow-lift)] ring-1 ring-line backdrop-blur sm:block lg:-right-5 lg:top-12"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.3, ease }}
          >
            <OpenStatus className="font-semibold text-ink" />
            <span className="mt-1 flex items-center gap-1.5 text-muted">
              <MapPin size={14} className="text-secondary" /> Janakpuri, New Delhi
            </span>
          </motion.div>

          {/* 7. floating tooth accent */}
          <div className="pointer-events-none absolute -right-2 bottom-[-28px] z-10 hidden w-28 lg:block xl:-right-8 xl:w-32" aria-hidden="true">
            <FloatingTooth delay={1.2} />
          </div>
        </div>
      </div>
    </section>
  )
}
