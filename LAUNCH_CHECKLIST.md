# Launch checklist — items needing clinic confirmation or credentials

Nothing below has been invented. Each item is either shown with information the clinic supplied
(and marked **verify**), or kept **hidden until confirmed**.

## Needs credentials or configuration
- [ ] **Supabase**: create the project, run the migration, and set `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (README → Supabase setup). *Until then the form shows "Integration required".*
- [ ] **Domain**: set `VITE_SITE_URL` to the real domain. The default `https://www.drsubbasdentalclinic.com` is a placeholder used only in canonical/OG/sitemap tags.
- [ ] **Google listing link**: replace `links.googleReviews` in `src/data/clinic.ts` with the clinic's exact Google Business share link. It currently uses a Maps search for the clinic name and address.
- [ ] **Analytics** (optional): `VITE_GA4_ID`, `VITE_META_PIXEL_ID`. If enabled, add a cookie-consent banner if required.
- [ ] **Lead alerts** (optional): Supabase Database Webhook → email/WhatsApp so staff see new enquiries promptly.

## Shown now, verify before launch
- [ ] Google rating **4.9 / 43 reviews**: `clinic.rating` (set `show: false` to hide).
- [ ] Dr. Neelam Subba: **"Approximately 28 years of experience"**, plus Fellowship wording "Academy of General Education".
- [ ] Doctor introduction paragraphs in `src/data/doctors.ts` are **draft copy** describing approach, not achievements. The clinic should approve them.
- [ ] Treatment list (7 services) and the general patient-education copy on each treatment page.
- [ ] FAQ answer "Is an appointment required?" currently says *"we recommend booking ahead… call to check availability"*.
- [ ] Opening hours, address and landmark (also in `index.html` JSON-LD).
- [ ] Privacy Policy text: have it reviewed for the clinic's actual data practices and retention period.

## Hidden until confirmed
- [ ] **Dr. Sachin Deep Singh**: set `published: true` and add qualifications and intro in `src/data/doctors.ts`.
- [ ] **WhatsApp**: set `VITE_WHATSAPP_ENABLED=true` once the number is confirmed on WhatsApp.
- [ ] **Patient reviews carousel**: add verified Google reviews verbatim to `src/data/testimonials.ts`.
- [ ] **Social icons**: add verified profile URLs to `clinic.social`.
- [ ] **Photography**: real doctor portraits (`doctors.ts → photo`) and clinic photos (`src/data/media.ts`). Monograms and illustrated panels are used meanwhile. No stock or AI faces are presented as the clinic.
- [ ] **Consultation fees**: intentionally not published.
