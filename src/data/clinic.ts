/**
 * SINGLE SOURCE OF TRUTH for every business fact shown on the site,
 * in structured data, and in the footer. Change facts here only.
 *
 * Items marked VERIFY must be confirmed with the clinic before launch.
 * See LAUNCH_CHECKLIST.md.
 */

const env = import.meta.env

export const clinic = {
  name: "Dr Subba's Dental Clinic",
  nameUpper: "DR SUBBA'S DENTAL CLINIC",
  tagline: 'Nurturing Smiles. Preserving Confidence.',
  footerTagline: 'Every Smile Matters.',

  phone: {
    display: '+91 98717 53343',
    e164: '+919871753343',
    tel: 'tel:+919871753343',
  },

  whatsapp: {
    // Only rendered when VITE_WHATSAPP_ENABLED=true (confirm number is on WhatsApp first)
    enabled: env.VITE_WHATSAPP_ENABLED === 'true',
    number: '919871753343',
    message: "Hello Dr Subba's Dental Clinic, I would like to enquire about an appointment.",
  },

  address: {
    line1: 'Block A5B, 144A, SS Mota Singh Marg',
    line2: 'Possangipur, Janakpuri',
    city: 'New Delhi',
    region: 'Delhi',
    postalCode: '110058',
    country: 'IN',
    countryName: 'India',
    landmark: 'Near HDFC Bank, A3 Block',
  },

  geo: { lat: 28.6221157, lng: 77.0831671 },

  // VERIFY before launch: rating & count change over time.
  rating: { value: 4.9, count: 43, show: true },

  hours: {
    summary: 'Mon–Sat: 10:00 AM–1:30 PM & 5:00 PM–8:00 PM · Sunday closed',
    days: [
      { day: 'Monday', slots: ['10:00 AM – 1:30 PM', '5:00 PM – 8:00 PM'] },
      { day: 'Tuesday', slots: ['10:00 AM – 1:30 PM', '5:00 PM – 8:00 PM'] },
      { day: 'Wednesday', slots: ['10:00 AM – 1:30 PM', '5:00 PM – 8:00 PM'] },
      { day: 'Thursday', slots: ['10:00 AM – 1:30 PM', '5:00 PM – 8:00 PM'] },
      { day: 'Friday', slots: ['10:00 AM – 1:30 PM', '5:00 PM – 8:00 PM'] },
      { day: 'Saturday', slots: ['10:00 AM – 1:30 PM', '5:00 PM – 8:00 PM'] },
      { day: 'Sunday', slots: [] as string[] },
    ],
    // Used for schema.org and "open now" status. 24h format.
    sessions: [
      { opens: '10:00', closes: '13:30' },
      { opens: '17:00', closes: '20:00' },
    ],
    openDays: [1, 2, 3, 4, 5, 6], // JS getDay(): 0 = Sunday
  },

  // Verified social profiles only. Add URLs here once confirmed; empty = not rendered.
  social: [] as { label: 'Instagram' | 'Facebook' | 'YouTube'; url: string }[],

  siteUrl: (env.VITE_SITE_URL || 'https://www.drsubbasdentalclinic.com').replace(/\/$/, ''),
}

const { lat, lng } = clinic.geo
const placeQuery = encodeURIComponent(`${clinic.name}, ${clinic.address.line1}, Janakpuri, New Delhi 110058`)

export const links = {
  directions: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  mapsPlace: `https://www.google.com/maps/search/?api=1&query=${placeQuery}`,
  // Google listing / reviews search. Replace with the exact Google Business "share" link once available.
  googleReviews: `https://www.google.com/maps/search/?api=1&query=${placeQuery}`,
  mapEmbed: `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`,
  whatsapp: `https://wa.me/${clinic.whatsapp.number}?text=${encodeURIComponent(clinic.whatsapp.message)}`,
}

export const fullAddress = `${clinic.address.line1}, ${clinic.address.line2}, ${clinic.address.city} – ${clinic.address.postalCode}, ${clinic.address.countryName}`

/** Returns whether the clinic is open at the given time (IST). */
export function openStatus(now = new Date()): { open: boolean; label: string } {
  // Convert to IST regardless of visitor's timezone
  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
  const day = ist.getDay()
  const mins = ist.getHours() * 60 + ist.getMinutes()
  const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  if (!clinic.hours.openDays.includes(day)) return { open: false, label: 'Closed today · Opens Monday 10:00 AM' }
  for (const s of clinic.hours.sessions) {
    if (mins >= toMin(s.opens) && mins < toMin(s.closes)) return { open: true, label: `Open now · until ${fmt(s.closes)}` }
  }
  const next = clinic.hours.sessions.find((s) => mins < toMin(s.opens))
  if (next) return { open: false, label: `Closed now · Opens ${fmt(next.opens)}` }
  return { open: false, label: day === 6 ? 'Closed now · Opens Monday 10:00 AM' : 'Closed now · Opens tomorrow 10:00 AM' }
}

function fmt(t: string) {
  const [h, m] = t.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hh = h % 12 || 12
  return `${hh}:${String(m).padStart(2, '0')} ${ampm}`
}
