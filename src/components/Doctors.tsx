import { motion } from 'framer-motion'
import { ArrowUpRight, CalendarHeart, GraduationCap, Phone } from 'lucide-react'
import { useState } from 'react'
import { clinic } from '../data/clinic'
import { publishedDoctors, type Doctor } from '../data/doctors'
import { track } from '../lib/analytics'
import { useNav } from '../lib/navigation'
import { resolveImage } from '../data/images'
import { Modal } from './Modal'
import { SmartImage } from './SmartImage'
import { SectionHeading, fadeUp, stagger } from './motion'

function Portrait({ d, className = '', sizes = '(min-width: 768px) 22vw, 90vw' }: { d: Doctor; className?: string; sizes?: string }) {
  const img = resolveImage(d.imageKey)
  if (img) return <SmartImage image={img} sizes={sizes} position="50% 25%" zoomOnHover label={false} className={`h-full w-full ${className}`} />
  // Monogram until the clinic provides a real photograph (no AI/stock faces).
  return (
    <div className={`relative grid h-full w-full place-items-center overflow-hidden bg-gradient-to-b from-surface to-pale ${className}`} role="img" aria-label={`${d.name} — photograph coming soon`}>
      <div className="absolute inset-0 dot-grid opacity-50" />
      <svg viewBox="0 0 200 60" className="absolute bottom-[18%] left-1/2 w-[46%] -translate-x-1/2" aria-hidden="true">
        <path d="M10 10 C 60 60, 140 60, 190 10" stroke="var(--accent)" strokeWidth="12" strokeLinecap="round" fill="none" />
      </svg>
      <span className="relative font-serif text-[clamp(3.5rem,6vw,5.5rem)] leading-none text-secondary transition-transform duration-700 group-hover:scale-110">{d.initials}</span>
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[0.66rem] font-medium uppercase tracking-[0.16em] text-muted">Photo coming soon</span>
    </div>
  )
}

function DoctorProfile({ d }: { d: Doctor }) {
  const { requestBooking } = useNav()
  return (
    <div>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="group h-36 w-36 shrink-0 overflow-hidden rounded-[24px] ring-1 ring-line">
          <Portrait d={d} sizes="144px" />
        </div>
        <div>
          <p className="eyebrow">{d.role}</p>
          <p className="mt-2 font-serif text-4xl text-secondary">{d.name}</p>
        </div>
      </div>
      <dl className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl bg-pale p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Qualifications</dt>
          <dd className="mt-2 space-y-1 font-medium text-secondary">
            {d.qualifications.map((q) => (
              <p key={q}>{q}</p>
            ))}
          </dd>
        </div>
        {d.experience && (
          <div className="rounded-2xl bg-pale p-5">
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Experience</dt>
            <dd className="mt-2 font-medium text-secondary">{d.experience}</dd>
          </div>
        )}
      </dl>
      <p className="mt-6 text-body">{d.intro}</p>
      <p className="mt-3 text-sm text-muted">Consultations at {clinic.name}, Janakpuri. {clinic.hours.summary}.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" className="btn" onClick={() => requestBooking({ source: `doctor_${d.id}` })}>
          <CalendarHeart size={18} /> Book Appointment
        </button>
        <a href={clinic.phone.tel} className="btn btn-outline" onClick={() => track('phone_call_click', { source: 'doctor_modal' })}>
          <Phone size={18} /> Call the Clinic
        </a>
      </div>
    </div>
  )
}

export function Doctors() {
  const { requestBooking } = useNav()
  const [openId, setOpenId] = useState<string | null>(null)
  const current = publishedDoctors.find((d) => d.id === openId)

  return (
    <section id="doctors" aria-labelledby="doctors-title" className="section-y relative bg-pale">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading titleId="doctors-title" eyebrow="Our doctors" lines={['Experienced Hands.', <em key="2" className="italic text-sky-ink">A Caring Approach.</em>]} />
          <div className="max-w-md">
            <p className="text-muted">Meet the dentists who look after our patients — qualified professionals who believe good dentistry starts with listening.</p>
            <button type="button" className="btn btn-outline btn-sm mt-5" onClick={() => requestBooking({ source: 'doctors_section' })}>
              <CalendarHeart size={16} /> Book with Our Team
            </button>
          </div>
        </div>

        <motion.ul className="mt-14 grid gap-6 md:grid-cols-2" initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -10% 0px' }} variants={stagger(0.15)}>
          {publishedDoctors.map((d) => (
            <motion.li key={d.id} variants={fadeUp}>
              <article className="group card flex h-full flex-col overflow-hidden p-3 transition-all duration-500 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[var(--shadow-lift)] sm:flex-row" data-cursor="card">
                <div className="aspect-[4/3] overflow-hidden rounded-[16px] sm:aspect-[4/5] sm:w-[44%]">
                  <Portrait d={d} />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-7">
                  <p className="eyebrow">{d.role}</p>
                  <h3 className="h-card mt-3">{d.name}</h3>
                  <p className="mt-3 flex items-start gap-2 text-sm font-medium text-body">
                    <GraduationCap size={18} className="mt-0.5 shrink-0 text-sky-ink" />
                    {d.qualifications.join(' · ')}
                  </p>
                  {d.experience && <p className="mt-2 text-sm text-muted">{d.experience}</p>}
                  <p className="mt-4 line-clamp-3 text-sm text-muted">{d.intro}</p>
                  <button
                    type="button"
                    onClick={() => setOpenId(d.id)}
                    className="mt-auto inline-flex items-center gap-2 self-start pt-6 text-sm font-semibold uppercase tracking-[0.1em] text-secondary"
                    aria-haspopup="dialog"
                  >
                    <span className="link-underline">View Profile</span>
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-surface transition-all duration-500 group-hover:rotate-45 group-hover:bg-sun group-hover:text-ink">
                      <ArrowUpRight size={16} />
                    </span>
                  </button>
                </div>
              </article>
            </motion.li>
          ))}
        </motion.ul>
      </div>
      <Modal open={!!current} onClose={() => setOpenId(null)} title={current ? `${current.name} — profile` : 'Doctor profile'}>
        {current && <DoctorProfile d={current} />}
      </Modal>
    </section>
  )
}
