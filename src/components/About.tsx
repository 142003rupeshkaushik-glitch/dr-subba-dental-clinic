import { motion } from 'framer-motion'
import { ArrowRight, CalendarHeart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { clinic } from '../data/clinic'
import { media } from '../data/media'
import { useNav } from '../lib/navigation'
import { LineReveal, Reveal, ease } from './motion'
import { SmileLine } from './Smile'
import { ToothMark } from './Tooth'

export function AboutVisual() {
  const photo = media.about
  return (
    <motion.figure
      className="relative aspect-[4/5] w-full overflow-hidden rounded-[40px] rounded-tl-[160px] bg-secondary"
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, margin: '0px 0px -15% 0px' }}
      transition={{ duration: 1.3, ease }}
    >
      {photo ? (
        <motion.img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          initial={{ scale: 1.15 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease }}
        />
      ) : (
        <div className="relative flex h-full flex-col justify-between p-8 text-white sm:p-10" role="img" aria-label="Illustrated panel with the clinic's motto">
          <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_80%_10%,rgba(96,193,229,.55),transparent_70%)]" />
          <div className="absolute inset-0 opacity-[.15] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]" />
          <ToothMark className="relative h-20 w-20 opacity-95" />
          <div className="relative">
            <SmileLine stroke="#60C1E5" className="w-28" width={6} delay={0.6} />
            <p className="mt-5 font-serif text-[clamp(1.8rem,1.2rem+2vw,2.6rem)] leading-[1.1] text-white">
              Every smile deserves exceptional care.
            </p>
            <p className="mt-4 text-sm uppercase tracking-[0.2em] text-white/70">{clinic.nameUpper}</p>
          </div>
        </div>
      )}
    </motion.figure>
  )
}

export function About() {
  const { requestBooking } = useNav()
  return (
    <section id="about" aria-labelledby="about-title" className="section-y relative">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="relative order-2 lg:order-1">
          <AboutVisual />
          <Reveal delay={0.3} className="relative mt-5 rounded-3xl bg-white p-5 shadow-[var(--shadow-lift)] ring-1 ring-line sm:absolute sm:-top-8 sm:right-4 sm:mt-0 sm:max-w-[15rem] lg:-right-6">
            <p className="font-serif text-2xl text-secondary">Where Healthy Smiles Begin.</p>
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
                <li key={t} className="rounded-2xl border border-line bg-pale p-5">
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
