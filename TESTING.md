# Functional testing report

## Redesign re-test (brand refresh, 7 Dec 2026)
The full suite was re-run after the palette, hero, image-system and section redesign:
- **E2E:** 58/58 passed (`tests/functional.e2e.cjs`). The "Learn More" test now starts with a fresh document load, because a bare hash change on the same page never reaches `networkidle`.
- **axe-core:** 0 violations on `/`, `/about`, `/treatments/dental-implants`, `/contact` and `/privacy-policy`.
- **Lighthouse (home):**
  - Mobile: performance 95, accessibility 100, best practices 100, SEO 100. LCP 0.8 s, CLS 0.
  - Desktop: performance 99, accessibility 100, best practices 100, SEO 100. LCP 0.4 s, CLS 0.07.
- **Overflow:** none at 1440, 1280, 1024, 768, 390 or 360 px on `/`, `/about`, a treatment page or `/contact`.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, no heading, text, image or control is left at zero opacity, and every clip-path reveal ends fully open.
- **Stock images:** shown without an on-image label (removed at the clinic's request, 9 Dec 2026). Doctor portraits fall back to a monogram, and the exterior photo is hidden until a real one is supplied.

The original report follows.

Run on 7 Dec 2026 against production builds served with `vite preview`, using Chromium (Playwright).

## How the booking flow was tested end-to-end
Supabase REST calls from the browser were intercepted and executed against **PostgreSQL 16 with the
real migration applied, as the `anon` role**. This exercised the actual client payload, CHECK
constraints, validation trigger, rate limits, column grants and RLS. The one part not covered is
Supabase's hosted PostgREST gateway: **run one live test submission after configuring credentials.**

Two builds were tested:
- **Configured**: Supabase env set, WhatsApp enabled, and 3 clearly-labelled *test-fixture* reviews to exercise the carousel. Fixtures exist only in the test build and are verified absent from `dist/`.
- **Production default**: no credentials, no WhatsApp, no reviews.

## Results: automated suite (`tests/functional.e2e.cjs`)
```
✔ Nav "About" scrolls to #about 
✔ Nav "Our Doctors" scrolls to #doctors 
✔ Nav "Treatments" scrolls to #treatments 
✔ Nav "Reviews" scrolls to #reviews 
✔ Nav "Contact" scrolls to #contact 
✔ Nav "Home" scrolls to #home 
✔ Logo navigates to top of homepage 
✔ Navbar "Book Appointment" opens booking section 
✔ Hero "Book Your Appointment" opens booking section 
✔ Hero "Explore Our Treatments" scrolls to treatments 
✔ Treatment "Book Consultation" opens form with treatment preselected 
✔ Doctor "View Profile" opens real profile dialog; Escape closes 
✔ Doctor dialog close button works 
✔ Unconfirmed doctor (Dr. Sachin Deep Singh) is not published 
✔ Carousel next/previous/dots change slide 
✔ Carousel pauses on hover (no auto-advance for 7.5s) 
✔ Carousel auto-rotates when not hovered 
✔ FAQ items expand/collapse (mouse + keyboard) 
✔ Phone links use tel:+919871753343 
✔ Get Directions opens Google Maps directions to clinic coordinates (new tab) 
✔ WhatsApp button opens wa.me with prefilled message (when enabled) 
✔ Back to Top scrolls to top 
✔ No href="#", empty hrefs, or javascript: links anywhere 
✔ Every button has an accessible name 
✔ "Learn More" opens the treatment detail page 
✔ Treatment page "Book Consultation" → home form with treatment prefilled 
✔ Nav item from a sub-page returns home to that section 
✔ "Get to Know Us" opens About page 
✔ Footer Privacy Policy link opens policy page 
✔ All footer treatment links resolve to real treatment pages 
✔ Unknown URL shows 404 with noindex 
✔ Contact page has map, form and FAQ 
✔ Form: empty submit shows required errors and focuses first invalid field 
✔ Form: rejects invalid Indian mobile numbers, accepts valid formats 
✔ Form: rejects Sunday and invalid email 
✔ Form: network failure shows error and preserves entered data 
✔ Form: loading state + duplicate-submit prevention, then success only after DB confirms 
✔ Form: resets after confirmed success ("Make another request") 
✔ Form: server-side rate limit (3/phone/24h) surfaces a helpful error 
✔ Form: server rejects past dates even if client is bypassed 
✔ Form: anon role cannot read leads (RLS / grants) 
✔ Analytics payloads contain no personal data 
✔ Without Supabase env: "integration required" shown; never fakes success 
✔ Without WhatsApp confirmation, no WhatsApp button is rendered 
✔ Without verified reviews, no carousel/fake reviews; Google link shown 
✔ Mobile: hamburger opens drawer; Escape closes 
✔ Mobile: drawer link navigates and closes drawer 
✔ Mobile: drawer "Book Appointment" closes drawer and opens form 
✔ Mobile: sticky bar Call + Book work 
✔ Mobile: carousel swipe changes slide 
✔ No horizontal overflow at 1440px (home + treatment + about + contact) 
✔ No horizontal overflow at 1280px (home + treatment + about + contact) 
✔ No horizontal overflow at 1024px (home + treatment + about + contact) 
✔ No horizontal overflow at 768px (home + treatment + about + contact) 
✔ No horizontal overflow at 390px (home + treatment + about + contact) 
✔ No horizontal overflow at 360px (home + treatment + about + contact) 
✔ SEO: unique titles/descriptions, single h1, JSON-LD Dentist present 
✔ No console errors across the run 

58/58 passed
```

## Results: database migration (direct SQL as `anon`)
| Check | Result |
|---|---|
| Valid insert | ✔ accepted; name whitespace normalised, email lower-cased, `status = new` |
| SELECT / UPDATE / DELETE as anon | ✔ `permission denied` |
| Client-supplied `status` | ✔ `permission denied` (column grant) |
| Invalid phone, unknown treatment | ✔ rejected by CHECK constraint |
| Past date, Sunday, links in message | ✔ rejected by trigger |
| 4th enquiry from same phone in 24 h | ✔ `rate_limited` |

## Accessibility
- **axe-core** (WCAG 2.0/2.1 A + AA + best-practice) on `/`, `/about`, `/treatments/dental-implants`, `/contact`, `/privacy-policy`: **0 violations**.
- Keyboard: skip link; focus-visible rings; drawer and dialogs trap focus, close on Escape and restore focus; FAQ toggles with Enter/Space; carousel works with arrow keys.
- Form: labelled fields, `aria-invalid` + `aria-describedby` errors, focus moves to the first invalid field, and errors/success are announced (`role="alert"` / `role="status"`).
- `prefers-reduced-motion`: Framer Motion `reducedMotion="user"`, CSS animations disabled, custom cursor off, smooth scroll off; verified no content is left hidden.
- Text contrast: the brand MUTED `#647786` measures 4.4:1 on pale/ice backgrounds, just under AA. Text therefore uses `#5B6E7D` (≥4.6:1), and small blue text and buttons use the derived `#0F67C6` (brand `#2391FF` is 3.2:1 on white). Headings use `#0B2E57`.

## Lighthouse (home page)
| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Mobile | 94 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

## Responsiveness
There is no horizontal overflow at 1440, 1280, 1024, 768, 390 or 360 px on any page. Every touch target is at least 44 px. On mobile there is a sticky Call / Book bar.

## Known limitations in this test environment
- The sandbox blocks Google domains, so the **embedded map** iframe couldn't render here. The Directions test therefore asserts the exact URL the new tab requests: `google.com/maps/dir/?api=1&destination=28.6221157,77.0831671`.
- `tel:` and `wa.me` links were verified by their exact href. Opening a dialler or WhatsApp needs a real device.

## Manual checks to do after launch
- [ ] Submit one real enquiry on the live site and confirm the row appears in Supabase.
- [ ] Tap Call on a phone (dialler opens with +91 98717 53343).
- [ ] Tap WhatsApp on a phone once enabled.
- [ ] Confirm the map embed and Directions on the live domain.
- [ ] Submit `sitemap.xml` in Google Search Console; validate JSON-LD with Google's Rich Results Test.
