import { Navigation, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { clinic, links } from '../data/clinic'
import { treatments } from '../data/treatments'
import { track } from '../lib/analytics'
import { SectionLink, useNav, type SectionId } from '../lib/navigation'
import { Logo } from './Navbar'
import { SmileLine } from './Smile'

const quick: { id: SectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'doctors', label: 'Our Doctors' },
  { id: 'treatments', label: 'Treatments' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'appointment', label: 'Book Appointment' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
]

const SOCIAL_PATHS = {
  Instagram: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4ZM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 2c-2.7 0-3.1 0-4.1.1C4.3 2.3 2.3 4.3 2.1 7.9 2 8.9 2 9.3 2 12s0 3.1.1 4.1c.2 3.6 2.2 5.6 5.8 5.8 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c-.2-3.6-2.2-5.6-5.8-5.8C15.1 2 14.7 2 12 2Zm0 1.8c2.7 0 3 0 4 .1 2.7.1 3.9 1.4 4.1 4.1.1 1 .1 1.3.1 4s0 3-.1 4c-.1 2.7-1.4 3.9-4.1 4.1-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.7-.1-3.9-1.4-4.1-4.1-.1-1-.1-1.3-.1-4s0-3 .1-4C4 5.3 5.3 4.1 8 3.9c1-.1 1.3-.1 4-.1Z',
  Facebook: 'M13.5 21v-7.5H16l.4-3H13.5V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z',
  YouTube: 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z',
}
function SocialIcon({ name }: { name: keyof typeof SOCIAL_PATHS }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d={SOCIAL_PATHS[name]} />
    </svg>
  )
}

export function Footer() {
  const { requestBooking } = useNav()
  return (
    <footer className="relative overflow-hidden bg-ink pb-[84px] text-white/75 sm:pb-0" aria-labelledby="footer-title">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(96,193,229,.25),transparent)]" aria-hidden="true" />
      <div className="container-x relative">
        {/* CTA band */}
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 py-16 lg:flex-row lg:items-center">
          <div>
            <SmileLine stroke="#60C1E5" className="w-24" width={6} />
            <p id="footer-title" className="mt-4 font-serif text-[clamp(2.2rem,1.5rem+2.6vw,3.6rem)] leading-[1.05] text-white">
              {clinic.footerTagline}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" className="btn btn-sky" onClick={() => requestBooking({ source: 'footer' })}>
              Book Appointment
            </button>
            <a href={clinic.phone.tel} className="btn btn-ghost-light" onClick={() => track('phone_call_click', { source: 'footer' })}>
              <Phone size={18} /> {clinic.phone.display}
            </a>
          </div>
        </div>

        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_1fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-sm">{clinic.tagline}</p>
            {clinic.social.length > 0 && (
              <ul className="mt-6 flex gap-2" aria-label="Social media">
                {clinic.social.map((s) => {
                  return (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${clinic.name} on ${s.label}`} className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-white/20 transition hover:bg-primary hover:text-ink">
                        <SocialIcon name={s.label} />
                      </a>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <nav aria-label="Quick links">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Explore</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {quick.map((q) => (
                <li key={q.id}>
                  <SectionLink to={q.id} className="link-underline hover:text-white">
                    {q.label}
                  </SectionLink>
                </li>
              ))}
              <li>
                <Link to="/about" className="link-underline hover:text-white">About the Clinic</Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Treatments">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Treatments</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {treatments.map((t) => (
                <li key={t.slug}>
                  <Link to={`/treatments/${t.slug}`} className="link-underline hover:text-white">
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Visit</p>
            <address className="mt-5 text-sm not-italic leading-relaxed">
              {clinic.address.line1},<br />
              {clinic.address.line2},<br />
              {clinic.address.city} – {clinic.address.postalCode}
              <br />
              <span className="text-white/70">{clinic.address.landmark}</span>
            </address>
            <a href={links.directions} target="_blank" rel="noopener noreferrer" onClick={() => track('directions_click', { source: 'footer' })} className="link-underline mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white">
              <Navigation size={15} /> Get Directions
            </a>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Hours</p>
            <p className="mt-3 text-sm">
              Mon – Sat: 10:00 AM – 1:30 PM
              <br />
              <span className="invisible">Mon – Sat: </span>5:00 PM – 8:00 PM
              <br />
              Sunday: Closed
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-8 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {clinic.name}. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy-policy" className="link-underline hover:text-white">Privacy Policy</Link>
            <Link to="/contact" className="link-underline hover:text-white">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
