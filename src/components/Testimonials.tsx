import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { ArrowLeft, ArrowRight, ExternalLink, Quote } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { clinic, links } from '../data/clinic'
import { testimonials } from '../data/testimonials'
import { SectionHeading, Reveal, ease } from './motion'
import { Stars } from './Stars'
import { Counter } from './Counter'

function RatingSummary() {
  return (
    <div className="card relative overflow-hidden p-8 sm:p-10">
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-surface" aria-hidden="true" />
      <svg viewBox="0 0 200 60" className="absolute right-6 top-8 w-24" aria-hidden="true"><path d="M10 10 C 60 60, 140 60, 190 10" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round" fill="none" /></svg>
      <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-muted">Google Rating</p>
      <p className="relative mt-3 flex items-end gap-2 font-serif text-7xl leading-none text-secondary">
        <Counter to={clinic.rating.value} decimals={1} />
        <span className="pb-2 text-2xl text-muted">/5</span>
      </p>
      <Stars value={clinic.rating.value} size={22} className="relative mt-4" />
      <p className="relative mt-3 text-muted">
        Based on <strong className="text-secondary"><Counter to={clinic.rating.count} /></strong> reviews on Google
      </p>
      <a href={links.googleReviews} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm relative mt-8">
        Read Reviews on Google <ExternalLink size={15} />
      </a>
    </div>
  )
}

function ShareExperience() {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] bg-secondary p-8 text-white sm:p-10">
      <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-sky/40 blur-3xl" aria-hidden="true" />
      <Quote className="relative text-sun" size={40} aria-hidden="true" />
      <div className="relative">
        <p className="mt-6 font-serif text-[clamp(1.6rem,1.2rem+1.4vw,2.4rem)] leading-tight text-white">Visited us recently? Your words help others find good care.</p>
        <p className="mt-4 text-white/75">Patient reviews are shared publicly on our Google Business listing.</p>
      </div>
      <a href={links.googleReviews} target="_blank" rel="noopener noreferrer" className="btn btn-sun btn-sm relative mt-8 self-start">
        Share Your Experience <ExternalLink size={15} />
      </a>
    </div>
  )
}

function Carousel() {
  const [[index, dir], setState] = useState<[number, number]>([0, 0])
  const [paused, setPaused] = useState(false)
  const total = testimonials.length
  const regionRef = useRef<HTMLDivElement>(null)

  const go = useCallback((d: number) => setState(([i]) => [(i + d + total) % total, d]), [total])

  useEffect(() => {
    if (paused || total < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => go(1), 6500)
    return () => clearInterval(t)
  }, [paused, go, total])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1)
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1)
  }

  const r = testimonials[index]
  return (
    <div
      ref={regionRef}
      className="card relative flex h-full flex-col overflow-hidden p-8 sm:p-10"
      role="region"
      aria-roledescription="carousel"
      aria-label="Patient reviews from Google"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !regionRef.current?.contains(e.relatedTarget as Node) && setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }}
    >
      <Quote className="text-primary" size={40} aria-hidden="true" />
      <div className="relative mt-4 min-h-[220px] flex-1" aria-live={paused ? 'polite' : 'off'}>
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.figure
            key={index}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d >= 0 ? 40 : -40 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d >= 0 ? -40 : 40 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.5, ease }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={onDragEnd}
            className="cursor-grab touch-pan-y active:cursor-grabbing"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${total}`}
          >
            <Stars value={r.rating} size={18} />
            <blockquote className="mt-4 font-serif text-[clamp(1.25rem,1.05rem+.8vw,1.7rem)] leading-snug text-secondary">&ldquo;{r.text}&rdquo;</blockquote>
            <figcaption className="mt-6 text-sm">
              <span className="font-semibold text-body">{r.author}</span>
              <span className="text-muted"> · Google review{r.relativeDate ? ` · ${r.relativeDate}` : ''}</span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="mt-8 flex items-center justify-between gap-4">
        <div className="flex gap-1.5" role="tablist" aria-label="Choose review">
          {testimonials.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show review ${i + 1}`}
              onClick={() => setState([i, i > index ? 1 : -1])}
              className="grid h-8 min-w-6 place-items-center"
            >
              <span className={`block h-1.5 rounded-full transition-all duration-500 ${i === index ? 'w-7 bg-secondary' : 'w-2.5 bg-line'}`} />
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(-1)} className="grid h-12 w-12 place-items-center rounded-full ring-1 ring-line transition hover:bg-secondary hover:text-white hover:ring-secondary active:scale-95" aria-label="Previous review">
            <ArrowLeft size={18} />
          </button>
          <button type="button" onClick={() => go(1)} className="grid h-12 w-12 place-items-center rounded-full bg-secondary text-white transition hover:bg-ink active:scale-95" aria-label="Next review">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}

export function Testimonials() {
  const hasReviews = testimonials.length > 0
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="section-y relative">
      <div className="container-x">
        <SectionHeading
          titleId="reviews-title"
          eyebrow="Patient reviews"
          lines={['Real Experiences.', <em key="2" className="italic text-sky-ink">Genuine Smiles.</em>]}
          lede={hasReviews ? 'Selected reviews shared by patients on Google, reproduced word for word.' : 'We let our patients speak for us — read what they have shared on our Google listing.'}
        />
        <div className={`mt-14 grid gap-6 ${hasReviews ? 'lg:grid-cols-[.8fr_1.2fr]' : 'lg:grid-cols-2'}`}>
          {clinic.rating.show && (
            <Reveal>
              <RatingSummary />
            </Reveal>
          )}
          <Reveal delay={0.1}>{hasReviews ? <Carousel /> : <ShareExperience />}</Reveal>
        </div>
      </div>
    </section>
  )
}
