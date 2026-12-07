import { Link } from 'react-router-dom'
import { clinic, fullAddress } from '../data/clinic'
import { useSeo } from '../lib/seo'
import { PageHero } from './PageHero'

const analyticsOn = Boolean(import.meta.env.VITE_GA4_ID || import.meta.env.VITE_META_PIXEL_ID)

export default function PrivacyPolicy() {
  useSeo({
    title: "Privacy Policy | Dr Subba's Dental Clinic",
    description: "How Dr Subba's Dental Clinic collects, uses and protects information submitted through this website.",
    path: '/privacy-policy',
  })
  return (
    <>
      <PageHero eyebrow="Legal" crumbs={[{ label: 'Home', to: '/' }, { label: 'Privacy Policy' }]} lines={['Privacy Policy']} lede="Last updated: 7 December 2026" />
      <article className="container-x max-w-3xl pb-24 [&_h2]:mt-12 [&_h2]:font-serif [&_h2]:text-3xl [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6">
        <p>
          This policy explains how {clinic.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) handles information you share through this website. We collect only what we need to respond to your enquiry.
        </p>

        <h2>Information we collect</h2>
        <p>When you submit the appointment request form, we collect:</p>
        <ul>
          <li>Your full name and mobile number (required)</li>
          <li>Your email address (optional)</li>
          <li>Your preferred treatment, date and time</li>
          <li>Any message you choose to include</li>
        </ul>
        <p>Please do not include detailed medical history in the message field. Your dentist will discuss your health in person.</p>

        <h2>How we use it</h2>
        <ul>
          <li>To contact you about your appointment request</li>
          <li>To schedule and manage your visit</li>
        </ul>
        <p>We do not sell your information or use it for unrelated marketing.</p>

        <h2>Where it is stored</h2>
        <p>
          Form submissions are stored in a secured database hosted by our service provider (Supabase). Access is restricted to authorised clinic staff. Submissions cannot be read through the public website.
        </p>

        <h2>Analytics and cookies</h2>
        {analyticsOn ? (
          <p>
            We use privacy-conscious analytics to understand how visitors use the website (for example, how many people click &ldquo;Call&rdquo; or open the booking form). We do not send your name, phone number, email, treatment choice or messages to analytics or advertising platforms. These tools may set cookies in your browser.
          </p>
        ) : (
          <p>This website does not currently use analytics or advertising cookies. Embedded Google Maps may set its own cookies when the map is displayed.</p>
        )}

        <h2>How long we keep it</h2>
        <p>We keep enquiry information only for as long as needed to respond to you and to maintain appropriate records, after which it is deleted.</p>

        <h2>Your choices</h2>
        <p>
          You may ask us to access, correct or delete the information you submitted. Call us on{' '}
          <a href={clinic.phone.tel} className="font-semibold text-secondary underline">
            {clinic.phone.display}
          </a>{' '}
          or visit the clinic.
        </p>

        <h2>Contact</h2>
        <p>
          {clinic.name}
          <br />
          {fullAddress}
          <br />
          Phone: <a href={clinic.phone.tel} className="text-secondary underline">{clinic.phone.display}</a>
        </p>
        <p className="mt-10">
          <Link to="/" className="btn btn-outline btn-sm">
            Back to Home
          </Link>
        </p>
      </article>
    </>
  )
}
