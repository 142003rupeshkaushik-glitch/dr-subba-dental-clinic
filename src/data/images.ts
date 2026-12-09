import { availableClinicImages } from 'virtual:clinic-images'

/**
 * CENTRAL IMAGE CONFIGURATION
 * ---------------------------------------------------------------------------
 * Real clinic photographs: drop them into  public/images/clinic/  using the
 * file names below (any of .jpg / .jpeg / .png / .webp / .avif works). They are
 * picked up automatically on the next build/dev reload and replace the
 * temporary image in exactly the same frame — no redesign, no code change.
 *
 * Temporary images (public/images/stock/) are licensed stock photos (see
 * IMAGE_CREDITS.md). Historically labelled "Representative image" on the
 * site so they are never mistaken for the clinic or its team.
 *
 * Slots with `fallback: null` show nothing (or a neutral design element)
 * until a real photo exists — used where a stock photo would be misleading,
 * e.g. the clinic exterior or a doctor's portrait.
 */
export const clinicImages = {
  hero: '/images/clinic/hero-clinic.jpg',
  exterior: '/images/clinic/clinic-exterior.jpg',
  reception: '/images/clinic/reception.jpg',
  treatmentRoom: '/images/clinic/treatment-room.jpg',
  interior: '/images/clinic/clinic-interior.jpg',
  equipment: '/images/clinic/equipment.jpg',
  doctorNeelam: '/images/clinic/doctor-neelam.jpg',
  doctorPrithvi: '/images/clinic/doctor-prithvi.jpg',
  doctorSachin: '/images/clinic/doctor-sachin.jpg',
  doctorPatient: '/images/clinic/doctor-patient.jpg',
  consultation: '/images/clinic/consultation.jpg',
} as const

export type ClinicImageKey = keyof typeof clinicImages

type Stock = { base: string; alt: string; hasPeople?: boolean }
const stock = (name: string, alt: string, hasPeople = false): Stock => ({ base: `/images/stock/${name}`, alt, hasPeople })

/** Temporary licensed images per slot (null = no stand-in; slot stays hidden/neutral). */
const fallbacks: Record<ClinicImageKey, Stock | null> = {
  hero: stock('hero-temporary', 'A smiling patient in the dental chair with her dentist holding a mirror', true),
  exterior: null,
  reception: null,
  treatmentRoom: stock('treatment-temporary', 'A modern dental treatment room with a dental chair'),
  interior: stock('clinic-interior', 'A bright, modern dental treatment room'),
  equipment: stock('treatment-inlays', 'Dental instruments laid out on a treatment tray'),
  doctorNeelam: null,
  doctorPrithvi: null,
  doctorSachin: null,
  doctorPatient: stock('doctor-patient', 'Close-up of a smiling patient during a dental check-up, with a gloved hand holding a mirror and probe', true),
  consultation: stock('dental-consultation', 'A dentist reviewing an X-ray with a patient', true),
}

/** Alt text used when the real clinic photo is present. Edit to describe your actual photos. */
const clinicAlt: Record<ClinicImageKey, string> = {
  hero: "Inside Dr Subba's Dental Clinic, Janakpuri",
  exterior: "Entrance of Dr Subba's Dental Clinic on SS Mota Singh Marg, Janakpuri",
  reception: "Reception area at Dr Subba's Dental Clinic",
  treatmentRoom: "Treatment room at Dr Subba's Dental Clinic",
  interior: "Interior of Dr Subba's Dental Clinic",
  equipment: "Dental equipment at Dr Subba's Dental Clinic",
  doctorNeelam: 'Portrait of Dr. Neelam Subba',
  doctorPrithvi: 'Portrait of Dr. Prithvi Subba',
  doctorSachin: 'Portrait of Dr. Sachin Deep Singh',
  doctorPatient: "A dentist with a patient at Dr Subba's Dental Clinic",
  consultation: "A consultation at Dr Subba's Dental Clinic",
}

export type ResolvedImage = {
  src: string
  srcSet?: string
  alt: string
  /** true when showing a temporary stock image rather than the real clinic photo */
  representative: boolean
}

const baseName = (p: string) => p.split('/').pop()!.replace(/\.[a-z0-9]+$/i, '')

export function resolveImage(key: ClinicImageKey): ResolvedImage | null {
  const wanted = baseName(clinicImages[key])
  const real = availableClinicImages.find((f) => baseName(f) === wanted)
  if (real) return { src: `/images/clinic/${real}`, alt: clinicAlt[key], representative: false }
  const fb = fallbacks[key]
  if (!fb) return null
  return {
    src: `${fb.base}.webp`,
    srcSet:
      key === 'hero'
        ? `${fb.base}-sm.webp 640w, ${fb.base}.webp 1024w`
        : key === 'doctorPatient'
          ? `${fb.base}-sm.webp 700w, ${fb.base}.webp 1400w`
          : `${fb.base}-sm.webp 640w, ${fb.base}.webp 1280w`,
    alt: fb.alt,
    representative: true,
  }
}

/** Treatment card imagery (professional stock; replace freely with clinic photos). */
export const treatmentImages: Record<string, { base: string; alt: string }> = {
  'root-canal-treatment': { base: '/images/stock/treatment-root-canal', alt: 'A dentist examining a dental X-ray' },
  'dental-implants': { base: '/images/stock/treatment-implants', alt: 'A model of a dental implant beside natural teeth' },
  'crowns-and-bridges': { base: '/images/stock/treatment-crowns', alt: 'Dental models used for crowns and bridges' },
  'dental-fillings': { base: '/images/stock/treatment-fillings', alt: 'Sterile dental instruments on a tray' },
  'dental-laminates': { base: '/images/stock/treatment-laminates', alt: 'A dentist showing a dental model to a patient' },
  'inlays-and-onlays': { base: '/images/stock/treatment-inlays', alt: 'Dental instruments on a treatment tray' },
  'general-dental-consultation': { base: '/images/stock/dental-consultation', alt: 'A dentist reviewing an X-ray with a patient' },
}
