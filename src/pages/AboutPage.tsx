import { CalendarHeart, Phone } from 'lucide-react'
import { AboutVisual } from '../components/About'
import { Doctors } from '../components/Doctors'
import { Reveal } from '../components/motion'
import { WhyChooseUs } from '../components/WhyChooseUs'
import { clinic } from '../data/clinic'
import { track } from '../lib/analytics'
import { useNav } from '../lib/navigation'
import { useSeo } from '../lib/seo'
import { PageHero } from './PageHero'

export default function AboutPage() {
  const { requestBooking } = useNav()
  useSeo({
    title: "About Us | Dr Subba's Dental Clinic, Janakpuri",
    description:
      "Learn about Dr Subba's Dental Clinic in Janakpuri, New Delhi — our approach to patient-centred dental care and the dentists who look after you.",
    path: '/about',
  })
  return (
    <>
      <PageHero
        eyebrow="About the clinic"
        crumbs={[{ label: 'Home', to: '/' }, { label: 'About' }]}
        lines={['More Than Dental Care.', <em key="2" className="italic text-sky-ink">A Commitment to Every Smile.</em>]}
        lede="At Dr Subba’s Dental Clinic, we believe every smile deserves thoughtful attention. Our approach focuses on understanding patients, explaining treatment options and providing a welcoming dental experience."
      />
      <section className="pb-20" aria-labelledby="approach-title">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <AboutVisual />
          <div>
            <Reveal>
              <h2 id="approach-title" className="h-section">Our approach</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-6 space-y-5 text-body">
                <p>
                  A good dental visit starts with a conversation. We take the time to understand what brings you in — whether it&rsquo;s a routine check-up, a toothache, or a treatment you&rsquo;ve been putting off — and we explain what we find in plain language.
                </p>
                <p>
                  When treatment is needed, we talk you through the options, what each involves and how to look after your teeth afterwards, so you can make decisions with confidence.
                </p>
                <p>
                  The clinic is located at {clinic.address.line1}, {clinic.address.line2} — {clinic.address.landmark.toLowerCase()} — and is open Monday to Saturday.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.2} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn" onClick={() => requestBooking({ source: 'about_page' })}>
                <CalendarHeart size={18} /> Book Appointment
              </button>
              <a href={clinic.phone.tel} className="btn btn-outline" onClick={() => track('phone_call_click', { source: 'about_page' })}>
                <Phone size={18} /> {clinic.phone.display}
              </a>
            </Reveal>
          </div>
        </div>
      </section>
      <Doctors />
      <WhyChooseUs />
    </>
  )
}
