import { motion } from 'framer-motion'
import { HeartHandshake, MapPin, ShieldCheck, Sparkles } from 'lucide-react'
import { fadeUp, stagger } from './motion'

const items = [
  { icon: ShieldCheck, title: 'Experienced Dental Professionals', text: 'Care led by qualified BDS dentists.' },
  { icon: HeartHandshake, title: 'Patient-Centred Approach', text: 'Your concerns, heard and explained.' },
  { icon: MapPin, title: 'Convenient Janakpuri Location', text: 'On SS Mota Singh Marg, near HDFC Bank.' },
  { icon: Sparkles, title: 'Thoughtful Dental Care', text: 'Unhurried, considered treatment plans.' },
]

export function TrustStrip() {
  return (
    <section aria-label="Why patients trust us" className="relative z-10">
      <div className="container-x">
        <motion.ul
          className="grid gap-px overflow-hidden rounded-[28px] bg-line ring-1 ring-line shadow-[var(--shadow-soft)] sm:grid-cols-2 lg:grid-cols-4"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          variants={stagger(0.1)}
        >
          {items.map(({ icon: Icon, title, text }) => (
            <motion.li key={title} variants={fadeUp} className="group flex items-start gap-4 bg-white p-6 transition-colors duration-500 hover:bg-pale lg:p-7">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ice text-secondary transition-all duration-500 group-hover:-rotate-6 group-hover:bg-primary group-hover:text-white">
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <span>
                <span className="block font-semibold leading-snug text-secondary">{title}</span>
                <span className="mt-1 block text-sm text-muted">{text}</span>
              </span>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
