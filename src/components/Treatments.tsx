import { motion } from 'framer-motion'
import { ArrowRight, CalendarPlus, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { clinic } from '../data/clinic'
import { treatments, type Treatment } from '../data/treatments'
import { track } from '../lib/analytics'
import { useNav } from '../lib/navigation'
import { SectionHeading, fadeUp, stagger } from './motion'
import { TreatmentIcon } from './Tooth'
import { treatmentImages } from '../data/images'

export function TreatmentCard({ t, index }: { t: Treatment; index: number }) {
  const { requestBooking } = useNav()
  const img = treatmentImages[t.slug]
  return (
    <motion.li variants={fadeUp} className="h-full">
      <article
        data-cursor="card"
        className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-white transition-all duration-500 ease-[var(--ease-smooth)] hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-[var(--shadow-lift)]"
      >
        <div className="relative">
        <div className="relative aspect-[4/3] overflow-hidden">
          {img && (
            <img
              src={`${img.base}-sm.webp`}
              srcSet={`${img.base}-sm.webp 640w, ${img.base}.webp 1280w`}
              sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 92vw"
              alt={img.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-[1.1s] ease-[var(--ease-smooth)] group-hover:scale-[1.07]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" aria-hidden="true" />
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 font-serif text-sm text-secondary backdrop-blur" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
          <span className="absolute -bottom-6 right-5 grid h-14 w-14 place-items-center rounded-2xl bg-white text-secondary shadow-[var(--shadow-soft)] ring-1 ring-line transition-colors duration-500 group-hover:bg-sun group-hover:text-ink">
            <TreatmentIcon name={t.icon} className="h-8 w-8" />
          </span>
        </div>
        <div className="flex flex-1 flex-col p-6 pt-7">
          <h3 className="font-serif text-[1.45rem] leading-tight">{t.name}</h3>
          <p className="mt-2.5 flex-1 text-[0.95rem] text-muted">{t.short}</p>
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
            <Link to={`/treatments/${t.slug}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary">
              <span className="link-underline">
                Learn More<span className="sr-only"> about {t.name}</span>
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-surface transition-all duration-500 group-hover:translate-x-1 group-hover:bg-sun group-hover:text-ink" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
            </Link>
            <button
              type="button"
              onClick={() => requestBooking({ treatment: t.name, source: 'treatment_card' })}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold text-secondary ring-1 ring-line transition hover:bg-secondary hover:text-white hover:ring-secondary"
              aria-label={`Book a consultation for ${t.name}`}
            >
              <CalendarPlus size={15} /> Book
            </button>
          </div>
        </div>
      </article>
    </motion.li>
  )
}

export function Treatments() {
  const { requestBooking } = useNav()
  return (
    <section id="treatments" aria-labelledby="treatments-title" className="section-y relative">
      <div className="container-x">
        <SectionHeading
          titleId="treatments-title"
          center
          eyebrow="Treatments"
          lines={['Complete Care for', <em key="2" className="italic text-sky-ink">Every Smile.</em>]}
          lede="Explore dental care options designed to support healthier smiles and confident living."
        />
        <motion.ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -8% 0px' }} variants={stagger(0.08)}>
          {treatments.map((t, i) => (
            <TreatmentCard key={t.slug} t={t} index={i} />
          ))}
          <motion.li variants={fadeUp} className="h-full">
            <div className="relative flex h-full min-h-[22rem] flex-col justify-between overflow-hidden rounded-[22px] bg-secondary p-7 text-white">
              <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-sky/40 blur-2xl" aria-hidden="true" />
              <svg viewBox="0 0 200 60" className="absolute right-5 top-14 w-20" aria-hidden="true"><path d="M10 10 C 60 60, 140 60, 190 10" stroke="var(--accent)" strokeWidth="8" strokeLinecap="round" fill="none" /></svg>
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sun">Not sure what you need?</p>
                <h3 className="mt-4 font-serif text-[1.7rem] leading-tight text-white">Start with a consultation.</h3>
                <p className="mt-3 text-[0.95rem] text-white/90">Tell us what you&rsquo;re experiencing and we&rsquo;ll guide you to the right care.</p>
              </div>
              <div className="relative mt-8 grid gap-3">
                <button type="button" className="btn btn-sun btn-sm" onClick={() => requestBooking({ treatment: 'General Dental Consultation', source: 'treatments_cta' })}>
                  <CalendarPlus size={16} /> Book Consultation
                </button>
                <a href={clinic.phone.tel} className="btn btn-ghost-light btn-sm" onClick={() => track('phone_call_click', { source: 'treatments_cta' })}>
                  <Phone size={16} /> Call Us
                </a>
              </div>
            </div>
          </motion.li>
        </motion.ul>
      </div>
    </section>
  )
}
