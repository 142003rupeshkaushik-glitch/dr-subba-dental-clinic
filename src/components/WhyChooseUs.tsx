import { motion, useScroll, useTransform } from 'framer-motion'
import { Check } from 'lucide-react'
import { useRef } from 'react'
import { resolveImage } from '../data/images'
import { SmartImage } from './SmartImage'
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

const whyImage = resolveImage('doctorPatient')

export function WhyChooseUs() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [60, -60])

  return (
    <section ref={ref} aria-labelledby="why-title" className="section-y relative overflow-hidden bg-pale">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <motion.div style={{ y }} className="relative pb-8">
          <SmartImage image={whyImage} reveal sizes="(min-width: 1024px) 44vw, 92vw" position="40% 50%" className="aspect-square w-full rounded-[120px_32px_32px_32px]" labelPosition="top-right" />
          <div className="absolute -bottom-6 left-4 right-10 rounded-2xl bg-secondary p-6 text-white shadow-[var(--shadow-lift)] sm:left-8 sm:right-auto sm:max-w-sm">
            <SmileLine stroke="#FFF83F" className="w-20" width={7} />
            <p className="mt-3 font-serif text-[clamp(1.35rem,1.1rem+1vw,1.9rem)] leading-tight text-white">Creating healthier smiles, one visit at a time.</p>
          </div>
          <div className="pointer-events-none absolute -left-6 -top-10 hidden w-24 lg:block" aria-hidden="true">
            <FloatingTooth />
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
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface text-secondary transition-colors duration-500 group-hover:bg-sun group-hover:text-ink">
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
