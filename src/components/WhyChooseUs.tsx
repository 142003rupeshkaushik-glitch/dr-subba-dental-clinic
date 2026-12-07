import { motion, useScroll, useTransform } from 'framer-motion'
import { Check } from 'lucide-react'
import { useRef } from 'react'
import { media } from '../data/media'
import { LineReveal, Reveal, fadeUp, stagger } from './motion'
import { SmileLine } from './Smile'
import { FloatingTooth } from './FloatingTooth'

const points = [
  ['Experienced dental professionals', 'Care from qualified BDS dentists with years of hands-on clinical experience.'],
  ['A patient-first approach', 'Your comfort, questions and priorities shape the plan — not the other way round.'],
  ['Clear treatment explanations', 'We walk you through what we see, the options available and what each involves.'],
  ['A welcoming environment', 'A calm, friendly clinic where you can feel at ease from the moment you arrive.'],
  ['Long-standing patient relationships', 'We value continuity — getting to know you, your history and your family’s needs over time.'],
]

export function WhyChooseUs() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [60, -60])

  return (
    <section ref={ref} aria-labelledby="why-title" className="section-y relative overflow-hidden bg-ice/60">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <motion.div style={{ y }} className="relative">
          <div className="relative aspect-square overflow-hidden rounded-[48px] bg-gradient-to-br from-secondary to-ink">
            {media.whyChooseUs ? (
              <img src={media.whyChooseUs.src} alt={media.whyChooseUs.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
            ) : (
              <>
                <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_20%,rgba(96,193,229,.5),transparent_70%)]" aria-hidden="true" />
                <div className="absolute left-1/2 top-[42%] w-[52%] -translate-x-1/2 -translate-y-1/2">
                  <FloatingTooth />
                </div>
                <div className="absolute inset-x-8 bottom-8 sm:inset-x-10 sm:bottom-10">
                  <SmileLine stroke="#60C1E5" className="w-24" width={6} />
                  <p className="mt-3 font-serif text-[clamp(1.5rem,1.1rem+1.4vw,2.2rem)] leading-tight text-white">Creating healthier smiles, one visit at a time.</p>
                </div>
              </>
            )}
          </div>
        </motion.div>

        <div>
          <Reveal>
            <p className="eyebrow">Why choose us</p>
          </Reveal>
          <LineReveal id="why-title" className="h-section mt-4" lines={['Care That Goes', <em key="2" className="italic text-sky-ink">Beyond the Chair.</em>]} />
          <motion.ol className="mt-10 space-y-3" initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -10% 0px' }} variants={stagger(0.1)}>
            {points.map(([t, d]) => (
              <motion.li key={t} variants={fadeUp} className="group flex gap-4 rounded-2xl bg-white/70 p-5 ring-1 ring-line transition duration-500 hover:bg-white hover:shadow-[var(--shadow-soft)]">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/20 text-secondary transition-colors duration-500 group-hover:bg-secondary group-hover:text-white">
                  <Check size={18} strokeWidth={2.4} />
                </span>
                <span>
                  <span className="block font-semibold text-secondary">{t}</span>
                  <span className="mt-1 block text-sm text-muted">{d}</span>
                </span>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  )
}
