/**
 * VERIFIED GOOGLE REVIEWS ONLY.
 *
 * This list is intentionally empty. Copy reviews word-for-word from the clinic's
 * Google Business listing (with the reviewer's public display name) and only
 * after confirming you're permitted to republish them. Never write or edit reviews.
 *
 * While empty, the Reviews section shows the verified rating summary with a
 * link to read all reviews on Google — no carousel, no invented content.
 */
export type Testimonial = {
  author: string // public Google display name, e.g. "Priya S."
  rating: 1 | 2 | 3 | 4 | 5
  text: string // verbatim
  relativeDate?: string // e.g. "2 months ago", as shown on Google
}

export const testimonials: Testimonial[] = []
