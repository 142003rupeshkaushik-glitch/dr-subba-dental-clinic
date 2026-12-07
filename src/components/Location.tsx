import { CalendarHeart, Clock, Landmark, MapPin, Navigation, Phone } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { clinic, fullAddress, links } from '../data/clinic'
import { track } from '../lib/analytics'
import { useNav } from '../lib/navigation'
import { LineReveal, Reveal } from './motion'
import { OpenStatus } from './OpenStatus'
import { SmartImage } from './SmartImage'
import { resolveImage } from '../data/images'

// Shown only once a real exterior photo is supplied (no stock stand-in: it would mislead visitors).
const exterior = resolveImage('exterior')

function MapEmbed() {
  // Defer loading the iframe until it's near the viewport (performance)
  const ref = useRef<HTMLDivElement>(null)
  const [load, setLoad] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLoad(true), { rootMargin: '400px' })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className="relative h-full min-h-[360px] overflow-hidden rounded-[28px] bg-ice ring-1 ring-line">
      {load ? (
        <iframe
          title={`Map showing ${clinic.name}, Janakpuri`}
          src={links.mapEmbed}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-muted">Loading map…</div>
      )}
    </div>
  )
}

export function Location() {
  const { requestBooking } = useNav()
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'Asia/Kolkata' }).format(new Date())

  return (
    <section id="contact" aria-labelledby="contact-title" className="section-y relative">
      <div className="container-x">
        <div className="max-w-2xl">
          <Reveal>
            <p className="eyebrow">Location &amp; contact</p>
          </Reveal>
          <LineReveal id="contact-title" className="h-section mt-4" lines={['Your Dental Care,', <em key="2" className="italic text-sky-ink">Right Here in Janakpuri.</em>]} />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="card p-7 sm:p-9">
            <address className="not-italic">
              <div className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ice text-secondary"><MapPin size={20} /></span>
                <div>
                  <p className="font-semibold text-secondary">{clinic.name}</p>
                  <p className="mt-1 text-muted">
                    {clinic.address.line1},<br />
                    {clinic.address.line2},<br />
                    {clinic.address.city} – {clinic.address.postalCode}, {clinic.address.countryName}
                  </p>
                </div>
              </div>
              <div className="mt-5 flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ice text-secondary"><Landmark size={20} /></span>
                <div>
                  <p className="font-semibold text-secondary">Landmark</p>
                  <p className="mt-1 text-muted">{clinic.address.landmark}</p>
                </div>
              </div>
              <div className="mt-5 flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ice text-secondary"><Phone size={20} /></span>
                <div>
                  <p className="font-semibold text-secondary">Phone</p>
                  <a href={clinic.phone.tel} onClick={() => track('phone_call_click', { source: 'contact_details' })} className="link-underline mt-1 inline-block text-muted hover:text-secondary">
                    {clinic.phone.display}
                  </a>
                </div>
              </div>
            </address>

            <div className="mt-7 rounded-2xl bg-pale p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-semibold text-secondary">
                  <Clock size={18} /> Opening hours
                </p>
                <OpenStatus className="text-sm font-medium" />
              </div>
              <table className="mt-4 w-full text-sm">
                <caption className="sr-only">Clinic opening hours</caption>
                <tbody>
                  {clinic.hours.days.map((d) => (
                    <tr key={d.day} className={`border-t border-line first:border-0 ${d.day === today ? 'font-semibold text-secondary' : 'text-body'}`}>
                      <th scope="row" className="py-2 pr-3 text-left font-[inherit]">
                        {d.day}
                        {d.day === today && <span className="ml-2 rounded-full bg-white px-2 ring-1 ring-line py-0.5 text-[0.7rem] uppercase tracking-wider">Today</span>}
                      </th>
                      <td className="py-2 text-right">
                        {d.slots.length ? (
                          d.slots.map((s) => (
                            <span key={s} className="block whitespace-nowrap sm:ml-3 sm:inline">
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-muted">Closed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-7 flex flex-wrap gap-3 [&>*]:flex-1 [&>*]:basis-[150px]">
              <a href={links.directions} target="_blank" rel="noopener noreferrer" onClick={() => track('directions_click', { source: 'contact' })} className="btn btn-sm">
                <Navigation size={16} /> Get Directions
              </a>
              <a href={clinic.phone.tel} onClick={() => track('phone_call_click', { source: 'contact' })} className="btn btn-outline btn-sm">
                <Phone size={16} /> Call Now
              </a>
              <button type="button" className="btn btn-sun btn-sm" onClick={() => requestBooking({ source: 'contact' })}>
                <CalendarHeart size={16} /> Book Appointment
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col gap-3">
            {exterior && (
              <SmartImage image={exterior} sizes="(min-width: 1024px) 45vw, 92vw" className="aspect-[16/9] w-full rounded-[22px]" />
            )}
            <MapEmbed />
            <a href={links.mapsPlace} target="_blank" rel="noopener noreferrer" className="link-underline self-start text-sm font-medium text-secondary">
              Open in Google Maps ↗
            </a>
            <p className="sr-only">{fullAddress}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
