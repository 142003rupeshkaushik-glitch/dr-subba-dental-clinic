import { About } from '../components/About'
import { AppointmentForm } from '../components/AppointmentForm'
import { Doctors } from '../components/Doctors'
import { FAQ, faqs } from '../components/FAQ'
import { Hero } from '../components/Hero'
import { JsonLd } from '../components/JsonLd'
import { Location } from '../components/Location'
import { SmileDivider } from '../components/Smile'
import { Testimonials } from '../components/Testimonials'
import { Treatments } from '../components/Treatments'
import { TrustStrip } from '../components/TrustStrip'
import { WhyChooseUs } from '../components/WhyChooseUs'
import { useSeo } from '../lib/seo'

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.plain } })),
}

export default function Home() {
  useSeo({
    title: "Dr Subba's Dental Clinic | Dentist in Janakpuri, New Delhi",
    description:
      "Dr Subba's Dental Clinic, Janakpuri (Possangipur), New Delhi — root canal treatment, dental implants, crowns, fillings and more. Mon–Sat. Call +91 98717 53343 or request an appointment online.",
    path: '/',
  })
  return (
    <>
      <JsonLd id="faq" data={faqLd} />
      <Hero />
      <TrustStrip />
      <About />
      <Doctors />
      <Treatments />
      <WhyChooseUs />
      <Testimonials />
      <SmileDivider />
      <AppointmentForm />
      <Location />
      <FAQ />
    </>
  )
}
