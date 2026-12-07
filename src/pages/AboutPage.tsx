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
import { resolveImage, type ClinicImageKey } from '../data/images'
import { SmartImage } from '../components/SmartImage'

// Real clinic photos appear here as they are added; slots without one are skipped.
const gallery = (['reception', 'treatmentRoom', 'equipment', 'consultation', 'exterior'] as ClinicImageKey[])
  .map(resolveImage)
  .filter(Boolean)
  .filter((img, i, arr) => arr.findIndex((x) => x!.src === img!.src) === i)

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
      {gallery.length > 0 && (
        <section className="pb-20" aria-labelledby="gallery-title">
          <div className="container-x">
            <Reveal>
              <h2 id="gallery-title" className="h-section">Inside the clinic</h2>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((img, i) => (
                <Reveal key={img!.src} delay={i * 0.08}>
                  <SmartImage image={img} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw" className="aspect-[4/3] w-full rounded-[20px]" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
      <Doctors />
      <WhyChooseUs />
    </>
  )
}
