# Dr Subba's Dental Clinic — Website

Premium, interactive marketing site and appointment-enquiry system for **Dr Subba's Dental Clinic**, Janakpuri, New Delhi.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · Lucide · Supabase

---

## Quick start

```bash
npm install
cp .env.example .env.local     # then fill in values (see below)
npm run dev                    # http://localhost:5173
npm run build                  # type-check + production build → dist/
npm run preview                # serve dist/ locally
```

Without Supabase credentials the site runs fully, and the appointment form shows an
**"Integration required"** notice and refuses to submit. It never shows a false success.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | for bookings | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | for bookings | Supabase **anon / publishable** key. **Never** the `service_role` key: every `VITE_` variable ships to the browser. |
| `VITE_SITE_URL` | for SEO | Production origin with no trailing slash. Used for canonical URLs, Open Graph tags, `sitemap.xml` and `robots.txt`. |
| `VITE_WHATSAPP_ENABLED` | optional | `true` only after confirming +91 98717 53343 is on WhatsApp. Shows the floating WhatsApp button. |
| `VITE_GA4_ID` | optional | GA4 measurement ID (`G-XXXX`). Blank = not loaded. |
| `VITE_META_PIXEL_ID` | optional | Meta Pixel ID. Blank = not loaded. |

## Supabase setup (appointment leads)

1. Create a project at supabase.com (region: Mumbai `ap-south-1` is closest).
2. Open **SQL Editor**, paste `supabase/migrations/20261207000000_appointment_leads.sql` and run it.
   With the Supabase CLI you can run `supabase db push` instead.
3. Go to **Project Settings → API** and copy the **Project URL** and **anon public** key into
   `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, both locally and in your hosting provider.
4. Rebuild and deploy. Submit a test enquiry and check that it appears under **Table Editor → appointment_leads**.

**What the migration enforces (server-side, so it can't be bypassed from the browser):**
- RLS enabled and forced. Anonymous visitors can **INSERT only**. No SELECT, UPDATE or DELETE.
  Patient enquiries can't be read through the public API.
- Column-level grants: clients can only supply name, phone, email, treatment, date, time and message.
  `id`, `status` (`new`) and `created_at` are set by the server.
- Validation: Indian mobile format (`+91[6-9]XXXXXXXXX`), name length, email format, known treatment,
  known time slot, a date from today to +90 days (IST) and not a Sunday, message ≤ 1000 characters.
- Spam protection: rejects links in the name or message; at most **3 enquiries per phone per 24 h** and
  **30 site-wide per 10 min**. The client also uses a honeypot field and a minimum fill-time check.

**Staff workflow:** view leads in the Supabase Table Editor and update `status`
(`new → contacted → booked / closed / spam`). For instant alerts, add a **Database Webhook** on
INSERT to an email or WhatsApp-Business service (optional; not included).

## Editing content

All business facts live in **one place**, so the page, footer and structured data stay consistent:

| File | What |
|---|---|
| `src/data/clinic.ts` | Name, phone, address, hours, coordinates, rating, social links, WhatsApp |
| `src/data/doctors.ts` | Doctor profiles (`published: false` hides a profile; portrait via `imageKey` → `public/images/clinic/doctor-*.jpg`) |
| `src/data/treatments.ts` | Treatment list, card copy and detail-page copy (SEO title/description per page) |
| `src/data/testimonials.ts` | **Verified Google reviews only**, copied verbatim. Empty = no carousel. |
| `src/data/images.ts` | Image slots, alt text and stock fallbacks (see Images below) |
| `index.html` | Static `Dentist` JSON-LD. Keep it in sync with `clinic.ts`. |

If you add or rename a treatment, update `src/data/treatments.ts`, the `TREATMENT_SLUGS` list in
`vite.config.ts` (sitemap), and the `appointment_leads_treatment_chk` constraint in SQL.

## Images

- **Clinic photos**: put real photos in `public/images/clinic/` using the filenames in that folder's README,
  for example `hero-clinic.jpg` or `doctor-neelam.jpg`. The `clinicImagesPlugin.ts` Vite plugin detects them
  at build time, and in dev it watches the folder. `src/data/images.ts` (`resolveImage`) prefers a real photo
  and falls back to temporary stock.
- **Stock**: the images in `public/images/stock/` are temporary stand-ins (no on-image label, at the clinic's request). Their sources
  and licence status are listed in [`IMAGE_CREDITS.md`](IMAGE_CREDITS.md). Doctors and the exterior have no
  stock fallback.

## Brand palette

The colours are defined in `src/styles/globals.css` (`:root` and `@theme`):

- Primary `#2391FF` and secondary `#65D0F4`.
- Yellow accent `#FFF83F`, used only for highlights and under dark text.
- Background `#F2F8FF`, surface `#EAF6FF`, text `#263746`, border `#DCEAF1`.

For WCAG AA contrast, small text and buttons use derived deep tones: `--primary-deep #0F67C6`,
`--ink #0B2E57` for headings and `--muted-aa #5B6E7D`.

## Deploy

Any static host works. SPA fallback is pre-configured for **Vercel** (`vercel.json`, which also sets
security headers and long-term asset caching) and **Netlify** (`public/_redirects`).
Set the environment variables in the host's dashboard, then build with `npm run build` and publish `dist/`.

## Project structure

```
src/
  components/   Navbar, Hero, TrustStrip, About, Doctors, Treatments, WhyChooseUs, Testimonials,
                AppointmentForm, Location, FAQ, Footer, FloatingCTA, CustomCursor,
                FloatingTooth, Smile (signature smile line), Tooth (logo + treatment icons), Modal, …
  pages/        Home, AboutPage, TreatmentPage, ContactPage, PrivacyPolicy, NotFound
  lib/          supabase.ts, analytics.ts, validation.ts, navigation.tsx (section scroll + booking), seo.ts
  data/         clinic.ts, doctors.ts, treatments.ts, testimonials.ts, images.ts
  styles/       globals.css (brand tokens, components), animations.css
supabase/migrations/   SQL migration for appointment_leads
tests/functional.e2e.cjs   Functional test suite (see TESTING.md)
```

## Analytics (optional, privacy-safe)

Events: `appointment_cta_click`, `phone_call_click`, `whatsapp_click`, `appointment_form_start`,
`appointment_form_submit` (fires only after the database confirms), `treatment_enquiry`, `directions_click`.
The only parameter sent is a short non-identifying `source` label such as `hero` or `navbar`.
Names, phone numbers, emails, treatments, dates and messages are **never** sent to GA4 or Meta.
