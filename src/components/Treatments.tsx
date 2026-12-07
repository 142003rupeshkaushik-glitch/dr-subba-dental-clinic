import { motion } from 'framer-motion'
import { ArrowRight, CalendarPlus, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { clinic } from '../data/clinic'
import { treatments, type Treatment } from '../data/treatments'
import { track } from '../lib/analytics'
import { useNav } from '../lib/navigation'
import { SectionHeading, fadeUp, stagger } from './motion'
import { TreatmentIcon } from './Tooth'

export function TreatmentCard({ t, index }: { t: Treatment; index: number }) {
  const { requestBooking } = useNav()
  return (
    <motion.li variants={fadeUp} className="h-full">
      <article
        data-cursor="card"
        className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-white p-7 transition-all duration-500 ease-[var(--ease-smooth)] hover:-translate-y-1.5 hover:border-primary/50 hover:bg-pale hover:shadow-[var(--shadow-lift)]"
      >
        <span className="absolute right-6 top-6 font-serif text-sm text-muted" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="relative grid h-20 w-20 place-items-center overflow-hidden rounded-[22px] bg-ice text-secondary transition-colors duration-500 group-hover:bg-secondary group-hover:text-white">
          <TreatmentIcon name={t.icon} className="h-11 w-11 transition-transform duration-700 ease-[var(--ease-smooth)] group-hover:scale-115 group-hover:-rotate-6" />
        </div>
        <h3 className="mt-7 font-serif text-[1.55rem] leading-tight">{t.name}</h3>
        <p className="mt-3 flex-1 text-[0.95rem] text-muted">{t.short}</p>
        <div className="mt-7 grid gap-2 border-t border-line pt-5">
          <Link to={`/treatments/${t.slug}`} className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-secondary">
            <span className="link-underline">
              Learn More<span className="sr-only"> about {t.name}</span>
            </span>
            <ArrowRight size={16} className="transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
          <button
            type="button"
            onClick={() => requestBooking({ treatment: t.name, source: 'treatment_card' })}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-ice px-4 text-sm font-semibold text-secondary transition hover:bg-primary hover:text-[#00335A]"
            aria-label={`Book a consultation for ${t.name}`}
          >
            <CalendarPlus size={16} /> Book Consultation
          </button>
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
          lines={['Complete Care for a', <em key="2" className="italic text-sky-ink">Healthier Smile.</em>]}
          lede="From a routine check-up to restoring and replacing teeth — every treatment begins with a clear explanation of your options."
        />
        <motion.ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -8% 0px' }} variants={stagger(0.08)}>
          {treatments.map((t, i) => (
            <TreatmentCard key={t.slug} t={t} index={i} />
          ))}
          <motion.li variants={fadeUp} className="h-full">
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] bg-secondary p-7 text-white">
              <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-primary/40 blur-2xl" aria-hidden="true" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A9E0F4]">Not sure what you need?</p>
                <h3 className="mt-4 font-serif text-[1.7rem] leading-tight text-white">Start with a consultation.</h3>
                <p className="mt-3 text-[0.95rem] text-white/75">Tell us what you&rsquo;re experiencing and we&rsquo;ll guide you to the right care.</p>
              </div>
              <div className="relative mt-8 grid gap-3">
                <button type="button" className="btn btn-sky btn-sm" onClick={() => requestBooking({ treatment: 'General Dental Consultation', source: 'treatments_cta' })}>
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
