import { AppointmentForm } from '../components/AppointmentForm'
import { FAQ } from '../components/FAQ'
import { Location } from '../components/Location'
import { clinic } from '../data/clinic'
import { useSeo } from '../lib/seo'
import { PageHero } from './PageHero'

export default function ContactPage() {
  useSeo({
    title: "Contact & Directions | Dr Subba's Dental Clinic, Janakpuri",
    description: `Contact Dr Subba's Dental Clinic, ${clinic.address.line1}, Possangipur, Janakpuri, New Delhi 110058. Call ${clinic.phone.display}. Opening hours, map and directions.`,
    path: '/contact',
  })
  return (
    <>
      <PageHero
        eyebrow="Contact"
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
        lines={['We’re Here', <em key="2" className="italic text-sky-ink">When You Need Us.</em>]}
        lede={`Call us on ${clinic.phone.display}, visit the clinic in Janakpuri, or request an appointment below.`}
      />
      <Location />
      <AppointmentForm />
      <FAQ />
    </>
  )
}
