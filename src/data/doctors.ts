import type { ClinicImageKey } from './images'

/**
 * Doctor profiles. Only clinic-provided facts. Never add fabricated
 * achievements, photos or qualifications.
 *
 * imageKey: slot in src/data/images.ts. Add the real portrait to
 * public/images/clinic/ (e.g. doctor-neelam.jpg) — until then a monogram is shown.
 * Never use stock or AI-generated faces for a doctor.
 */
export type Doctor = {
  id: string
  name: string
  initials: string
  qualifications: string[]
  experience?: string // VERIFY
  role: string
  intro: string
  imageKey: ClinicImageKey
  published: boolean
}

export const doctors: Doctor[] = [
  {
    id: 'neelam-subba',
    name: 'Dr. Neelam Subba',
    initials: 'NS',
    qualifications: ['BDS', 'Fellowship, Academy of General Education'],
    experience: 'Approximately 28 years of experience', // VERIFY before launch
    role: 'Dental Surgeon',
    intro:
      'Dr. Neelam Subba believes in a calm, considered approach to dentistry — taking time to understand each concern and explain the options clearly before any treatment begins.',
    imageKey: 'doctorNeelam',
    published: true,
  },
  {
    id: 'prithvi-subba',
    name: 'Dr. Prithvi Subba',
    initials: 'PS',
    qualifications: ['BDS'],
    role: 'Dental Surgeon',
    intro:
      'Dr. Prithvi Subba works alongside the clinic team to deliver attentive, everyday dental care, with a focus on clear communication and patient comfort.',
    imageKey: 'doctorPrithvi',
    published: true,
  },
  {
    id: 'sachin-deep-singh',
    name: 'Dr. Sachin Deep Singh',
    initials: 'SS',
    qualifications: [],
    role: 'Dentist',
    intro: '',
    imageKey: 'doctorSachin',
    published: false, // Publish only after the clinic confirms profile & association.
  },
]

export const publishedDoctors = doctors.filter((d) => d.published)
