import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { clinic, fullAddress, links } from '../data/clinic'
import { treatments } from '../data/treatments'
import { SectionLink } from '../lib/navigation'
import { SectionHeading, Reveal, ease } from './motion'

export const faqs: { q: string; a: ReactNode; plain: string }[] = [
  {
    q: 'How can I book an appointment?',
    plain: `Use the appointment request form on this website or call the clinic on ${clinic.phone.display}. The clinic will call you to confirm a time.`,
    a: (
      <>
        Use the <SectionLink to="appointment" className="font-semibold text-secondary underline">appointment request form</SectionLink> on this website, or call us on{' '}
        <a href={clinic.phone.tel} className="font-semibold text-secondary underline">{clinic.phone.display}</a>. The clinic will call you to confirm a time.
      </>
    ),
  },
  {
    q: 'Where is the clinic located?',
    plain: `${fullAddress}. Landmark: ${clinic.address.landmark}.`,
    a: (
      <>
        {fullAddress}. Landmark: {clinic.address.landmark}.{' '}
        <a href={links.directions} target="_blank" rel="noopener noreferrer" className="font-semibold text-secondary underline">Get directions ↗</a>
      </>
    ),
  },
  {
    q: 'What are the clinic timings?',
    plain: 'Monday to Saturday, 10:00 AM – 1:30 PM and 5:00 PM – 8:00 PM. The clinic is closed on Sundays.',
    a: <>Monday to Saturday, 10:00 AM – 1:30 PM and 5:00 PM – 8:00 PM. The clinic is closed on Sundays.</>,
  },
  {
    q: 'What treatments are available?',
    plain: `${treatments.map((t) => t.name).join(', ')}. Please call the clinic to ask about any other treatment.`,
    a: (
      <>
        {treatments.map((t, i) => (
          <span key={t.slug}>
            <Link to={`/treatments/${t.slug}`} className="font-medium text-secondary underline">{t.name}</Link>
            {i < treatments.length - 1 ? ', ' : '. '}
          </span>
        ))}
        Please call the clinic to ask about any other treatment.
      </>
    ),
  },
  {
    q: 'How can I contact the clinic?',
    plain: `Call ${clinic.phone.display} during clinic hours, or send an appointment request through this website.`,
    a: (
      <>
        Call <a href={clinic.phone.tel} className="font-semibold text-secondary underline">{clinic.phone.display}</a> during clinic hours, or send an appointment request through this website.
      </>
    ),
  },
  {
    q: 'Is an appointment required before visiting?',
    plain: `We recommend booking ahead so we can keep your waiting time short. Please call ${clinic.phone.display} to check availability before visiting.`,
    a: (
      <>
        We recommend booking ahead so we can keep your waiting time short. Please call <a href={clinic.phone.tel} className="font-semibold text-secondary underline">{clinic.phone.display}</a> to check availability before visiting.
      </>
    ),
  },
]

function Item({ q, a, open, onToggle }: { q: string; a: ReactNode; open: boolean; onToggle: () => void }) {
  const id = useId()
  return (
    <div className={`rounded-[22px] border transition-colors duration-500 ${open ? 'border-primary/50 bg-pale' : 'border-line bg-white hover:border-primary/40'}`}>
      <h3 className="font-sans text-base">
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-6 rounded-[22px] p-5 text-left font-sans text-[1.05rem] font-semibold text-secondary sm:p-6"
        >
          {q}
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all duration-500 ${open ? 'rotate-45 bg-secondary text-white' : 'bg-ice text-secondary'}`} aria-hidden="true">
            <Plus size={18} />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-btn`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-6 text-muted sm:px-6">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" aria-labelledby="faq-title" className="section-y relative bg-pale/60">
      <div className="container-x grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <SectionHeading titleId="faq-title" eyebrow="FAQ" lines={['Questions,', <em key="2" className="italic text-sky-ink">Answered.</em>]} lede="Quick answers about visiting the clinic. Can’t find what you need? Give us a call." />
        <Reveal className="space-y-3">
          {faqs.map((f, i) => (
            <Item key={f.q} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </Reveal>
      </div>
    </section>
  )
}
