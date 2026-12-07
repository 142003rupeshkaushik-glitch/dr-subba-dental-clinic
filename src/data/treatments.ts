/**
 * Treatments offered. VERIFY the list with the clinic before launch.
 * Copy is general patient education — no outcome guarantees or pricing.
 */
export type Treatment = {
  slug: string
  name: string
  short: string
  icon: 'rootcanal' | 'implant' | 'crown' | 'filling' | 'laminate' | 'inlay' | 'consult'
  seoTitle: string
  seoDescription: string
  overview: string
  whenNeeded: string[]
  whatToExpect: string[]
  aftercare: string[]
}

export const treatments: Treatment[] = [
  {
    slug: 'root-canal-treatment',
    name: 'Root Canal Treatment',
    short: 'Treats infection or inflammation inside the tooth so the natural tooth can be kept.',
    icon: 'rootcanal',
    seoTitle: "Root Canal Treatment in Janakpuri | Dr Subba's Dental Clinic",
    seoDescription:
      "Root canal treatment at Dr Subba's Dental Clinic, Janakpuri, New Delhi. Understand the procedure, what to expect and aftercare. Book a consultation.",
    overview:
      'Root canal treatment removes infected or inflamed pulp from inside a tooth, cleans and shapes the canals, and seals them. The aim is to relieve the problem while preserving your natural tooth.',
    whenNeeded: [
      'Lingering sensitivity to hot or cold',
      'Persistent toothache or pain when chewing',
      'Swelling or tenderness in the gums near a tooth',
      'Deep decay or a cracked tooth reaching the nerve',
    ],
    whatToExpect: [
      'Examination and X-ray to assess the tooth',
      'Local anaesthesia to keep you comfortable',
      'Cleaning, shaping and sealing of the root canals',
      'A filling or crown may be advised to protect the tooth afterwards',
    ],
    aftercare: [
      'Avoid chewing hard food on the treated tooth until it is fully restored',
      'Mild tenderness for a few days is common — follow your dentist’s advice',
      'Keep up regular brushing, flossing and follow-up visits',
    ],
  },
  {
    slug: 'dental-implants',
    name: 'Dental Implants',
    short: 'A fixed option to replace missing teeth, supported by a post placed in the jaw.',
    icon: 'implant',
    seoTitle: "Dental Implants in Janakpuri | Dr Subba's Dental Clinic",
    seoDescription:
      "Learn about dental implants at Dr Subba's Dental Clinic, Janakpuri, New Delhi — suitability, the treatment journey and aftercare. Book a consultation.",
    overview:
      'A dental implant is a small post placed in the jawbone that acts as a root for a replacement tooth. Once it has integrated with the bone, a crown, bridge or denture can be attached.',
    whenNeeded: [
      'One or more missing teeth',
      'Difficulty chewing because of gaps',
      'Looking for an alternative to removable dentures',
    ],
    whatToExpect: [
      'Consultation, examination and imaging to check suitability',
      'Placement of the implant under local anaesthesia',
      'A healing period while the implant integrates with the bone',
      'Fitting of the final crown, bridge or denture',
    ],
    aftercare: [
      'Clean around the implant as carefully as natural teeth',
      'Attend review appointments as advised',
      'Avoid smoking, which can affect healing',
    ],
  },
  {
    slug: 'crowns-and-bridges',
    name: 'Crowns and Bridges',
    short: 'Caps that restore damaged teeth, and fixed bridges that replace missing ones.',
    icon: 'crown',
    seoTitle: "Crowns and Bridges in Janakpuri | Dr Subba's Dental Clinic",
    seoDescription:
      "Dental crowns and bridges at Dr Subba's Dental Clinic, Janakpuri, New Delhi. Restore strength and appearance of teeth. Book a consultation.",
    overview:
      'A crown covers a weakened or heavily restored tooth to protect it and restore its shape. A bridge replaces one or more missing teeth by anchoring to neighbouring teeth or implants.',
    whenNeeded: [
      'A tooth that is cracked, worn or heavily filled',
      'Protection after root canal treatment',
      'Replacing a missing tooth with a fixed option',
    ],
    whatToExpect: [
      'Examination and discussion of material options',
      'Preparing the tooth and taking an impression or scan',
      'A temporary restoration while the final one is made',
      'Fitting and adjusting the final crown or bridge',
    ],
    aftercare: [
      'Brush and floss daily, including under the bridge',
      'Avoid biting very hard objects',
      'Regular check-ups help the restoration last',
    ],
  },
  {
    slug: 'dental-fillings',
    name: 'Dental Fillings',
    short: 'Repairs cavities and small fractures to restore the tooth’s function.',
    icon: 'filling',
    seoTitle: "Dental Fillings in Janakpuri | Dr Subba's Dental Clinic",
    seoDescription:
      "Tooth-coloured and other dental fillings at Dr Subba's Dental Clinic, Janakpuri, New Delhi. Treat cavities early. Book a consultation.",
    overview:
      'A filling restores a tooth damaged by decay or minor fracture. The affected part is removed and the space is filled with a suitable material, often tooth-coloured.',
    whenNeeded: [
      'A cavity found at a check-up',
      'Sensitivity to sweet, hot or cold food',
      'A small chip or a worn old filling',
    ],
    whatToExpect: [
      'Examination to locate and assess the decay',
      'Local anaesthesia where required',
      'Removal of decay and placement of the filling',
      'Shaping and polishing for a comfortable bite',
    ],
    aftercare: [
      'Wait for numbness to wear off before eating',
      'Some sensitivity for a short while can be normal',
      'Maintain good oral hygiene to prevent new decay',
    ],
  },
  {
    slug: 'dental-laminates',
    name: 'Dental Laminates',
    short: 'Thin custom shells bonded to the front of teeth to improve their appearance.',
    icon: 'laminate',
    seoTitle: "Dental Laminates (Veneers) in Janakpuri | Dr Subba's Dental Clinic",
    seoDescription:
      "Dental laminates and veneers at Dr Subba's Dental Clinic, Janakpuri, New Delhi. Learn about the process and suitability. Book a consultation.",
    overview:
      'Laminates (veneers) are thin, custom-made shells bonded to the front surface of teeth. They can change the colour, shape or alignment appearance of front teeth.',
    whenNeeded: [
      'Discoloured teeth that do not respond to whitening',
      'Chipped, worn or uneven front teeth',
      'Small gaps between front teeth',
    ],
    whatToExpect: [
      'Smile assessment and discussion of goals',
      'Minimal preparation of the tooth surface where required',
      'Impressions or scans for custom laminates',
      'Bonding and final adjustments',
    ],
    aftercare: [
      'Avoid biting nails, pens or very hard food',
      'Continue regular brushing and flossing',
      'A night guard may be advised if you grind your teeth',
    ],
  },
  {
    slug: 'inlays-and-onlays',
    name: 'Inlays and Onlays',
    short: 'Custom-made restorations for back teeth when a filling is not enough.',
    icon: 'inlay',
    seoTitle: "Inlays and Onlays in Janakpuri | Dr Subba's Dental Clinic",
    seoDescription:
      "Inlays and onlays at Dr Subba's Dental Clinic, Janakpuri, New Delhi — conservative restorations for back teeth. Book a consultation.",
    overview:
      'Inlays and onlays are custom-made restorations that fit precisely into or over the chewing surface of a back tooth. They are often used when damage is too large for a simple filling but a full crown is not needed.',
    whenNeeded: [
      'Moderate decay or damage to back teeth',
      'Replacing a large old filling',
      'Preserving more natural tooth than a crown would',
    ],
    whatToExpect: [
      'Removal of decay or old filling material',
      'Impression or scan for the custom restoration',
      'A temporary restoration in the meantime',
      'Bonding of the final inlay or onlay',
    ],
    aftercare: [
      'Care for it like a natural tooth',
      'Attend routine check-ups',
      'Let your dentist know if your bite feels uneven',
    ],
  },
  {
    slug: 'general-dental-consultation',
    name: 'General Dental Consultation',
    short: 'A thorough check-up and a clear explanation of your options.',
    icon: 'consult',
    seoTitle: "Dental Check-up & Consultation in Janakpuri | Dr Subba's Dental Clinic",
    seoDescription:
      "Book a general dental consultation at Dr Subba's Dental Clinic, Janakpuri, New Delhi. Examination, advice and a clear treatment plan.",
    overview:
      'A consultation is the starting point for any dental care. Your dentist examines your teeth and gums, listens to your concerns and explains any treatment options clearly so you can decide with confidence.',
    whenNeeded: [
      'Routine check-up',
      'Tooth pain, sensitivity or bleeding gums',
      'Wanting advice before starting a treatment',
    ],
    whatToExpect: [
      'A conversation about your concerns and dental history',
      'Examination of teeth, gums and bite',
      'X-rays if needed',
      'A clear explanation of findings and options',
    ],
    aftercare: [
      'Follow the personalised advice you receive',
      'Book any recommended follow-up treatment',
      'Plan your next routine check-up',
    ],
  },
]

export const OTHER_TREATMENT = 'Other / Not sure'
export const treatmentOptions = [...treatments.map((t) => t.name), OTHER_TREATMENT]
export const getTreatment = (slug?: string) => treatments.find((t) => t.slug === slug)
