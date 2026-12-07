/**
 * Doctor profiles. Only clinic-provided facts. Never add fabricated
 * achievements, photos or qualifications.
 *
 * photo: path under /public (e.g. '/images/doctors/neelam-subba.webp').
 * Leave null until the clinic supplies a real photograph — a monogram is shown instead.
 */
export type Doctor = {
  id: string
  name: string
  initials: string
  qualifications: string[]
  experience?: string // VERIFY
  role: string
  intro: string
  photo: string | null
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
    photo: null,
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
    photo: null,
    published: true,
  },
  {
    id: 'sachin-deep-singh',
    name: 'Dr. Sachin Deep Singh',
    initials: 'SS',
    qualifications: [],
    role: 'Dentist',
    intro: '',
    photo: null,
    published: false, // Publish only after the clinic confirms profile & association.
  },
]

export const publishedDoctors = doctors.filter((d) => d.published)
