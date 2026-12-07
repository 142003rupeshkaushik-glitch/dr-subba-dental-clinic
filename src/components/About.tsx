import { motion } from 'framer-motion'
import { ArrowRight, CalendarHeart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { clinic } from '../data/clinic'
import { resolveImage } from '../data/images'
import { SmartImage } from './SmartImage'
import { useNav } from '../lib/navigation'
import { LineReveal, Reveal, ease } from './motion'

const aboutMain = resolveImage('interior')
const aboutInset = resolveImage('treatmentRoom')

export function AboutVisual() {
  return (
    <div className="relative pb-10 pr-6 sm:pb-14 sm:pr-14">
      <motion.div
        className="relative"
        initial={{ clipPath: 'inset(0 0 100% 0 round 32px 120px 32px 32px)' }}
        whileInView={{ clipPath: 'inset(0 0 0% 0 round 32px 120px 32px 32px)' }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1.2, ease }}
      >
        <SmartImage image={aboutMain} reveal sizes="(min-width: 1024px) 40vw, 90vw" className="aspect-[4/5] w-full rounded-[32px_120px_32px_32px]" labelPosition="top-left" />
      </motion.div>
      {aboutInset && (
        <motion.div
          className="absolute bottom-0 right-0 w-[46%] rounded-[24px] bg-white p-2 shadow-[var(--shadow-lift)]"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease, delay: 0.3 }}
        >
          <SmartImage image={aboutInset} sizes="(min-width: 1024px) 18vw, 44vw" className="aspect-square w-full rounded-[18px]" label={false} />
        </motion.div>
      )}
      <div className="absolute -left-3 bottom-28 hidden rounded-2xl bg-sun px-4 py-3 text-ink shadow-[var(--shadow-soft)] sm:block" aria-hidden="true">
        <svg viewBox="0 0 120 40" className="w-16"><path d="M6 8 C 36 40, 84 40, 114 8" stroke="currentColor" strokeWidth="7" strokeLinecap="round" fill="none" /></svg>
      </div>
    </div>
  )
}

export function About() {
  const { requestBooking } = useNav()
  return (
    <section id="about" aria-labelledby="about-title" className="section-y relative">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="relative order-2 lg:order-1">
          <AboutVisual />
          <Reveal delay={0.3} className="relative mt-5 rounded-2xl bg-white p-5 shadow-[var(--shadow-lift)] ring-1 ring-line sm:absolute sm:-top-6 sm:right-0 sm:mt-0 sm:max-w-[15rem]">
            <p className="font-serif text-2xl text-ink">Where Healthy Smiles Begin.</p>
            <p className="mt-2 text-sm text-muted">Block A5B, Janakpuri — {clinic.address.landmark}.</p>
          </Reveal>
        </div>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="eyebrow">About the clinic</p>
          </Reveal>
          <LineReveal id="about-title" className="h-section mt-4" lines={['More Than Dental Care.', <em key="2" className="italic text-sky-ink">A Commitment to Every Smile.</em>]} />
          <Reveal delay={0.1}>
            <p className="lede mt-6">
              At Dr Subba&rsquo;s Dental Clinic, we believe every smile deserves thoughtful attention. Our approach focuses on understanding patients, explaining treatment options and providing a welcoming dental experience.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                ['Listen first', 'We start with your concerns, not a sales pitch.'],
                ['Explain clearly', 'Options, steps and aftercare in plain language.'],
                ['Care, unhurried', 'Time to ask questions at every visit.'],
                ['Close to home', 'An easy-to-reach clinic in Janakpuri.'],
              ].map(([t, d]) => (
                <li key={t} className="rounded-2xl border border-line bg-pale p-5 transition duration-500 hover:border-brand/40 hover:bg-white">
                  <p className="font-semibold text-secondary">{t}</p>
                  <p className="mt-1 text-sm text-muted">{d}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.3} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/about" className="btn">
              Get to Know Us <ArrowRight size={18} className="btn-arrow" />
            </Link>
            <button type="button" className="btn btn-outline" onClick={() => requestBooking({ source: 'about' })}>
              <CalendarHeart size={18} /> Book a Visit
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
