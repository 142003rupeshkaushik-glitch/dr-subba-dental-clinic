# Image assets: sources and licences

## Clinic photographs (preferred)

Real photos of the clinic and doctors go in `public/images/clinic/` under the names listed in
[`public/images/clinic/README.md`](public/images/clinic/README.md).

The build finds them automatically through the `virtual:clinic-images` Vite plugin, and they replace the
temporary images below. No code change is needed. Doctor portraits and the clinic exterior have
**no stock fallback**: doctors show a monogram, and the exterior photo is hidden until a real one exists.

None of the current images show Dr Subba's Dental Clinic, its staff or its doctors. At the clinic's
request they are shown without an on-image "Representative image" label, so swap them for real
clinic photos as soon as possible.

## Temporary stock photographs (`public/images/stock/`)

Each image was downloaded from the Pexels CDN (`images.pexels.com`) and converted to WebP at 1280–1600 px
wide (the `-sm` variant is 640–800 px wide).

| File (`.webp` + `-sm.webp`) | Pexels photo ID | Photo page | Used for |
|---|---|---|---|
| hero-temporary | — (supplied by the clinic, 9 Dec 2026) | Source not recorded | Home hero |
| dental-consultation | 4269204 | https://www.pexels.com/photo/4269204/ | Appointment aside, "General Consultation" card, About gallery |
| treatment-temporary | 287237 | https://www.pexels.com/photo/287237/ | About inset (treatment room) |
| doctor-patient | — (supplied by the clinic, 9 Dec 2026; 735 × 1103 px original, upscaled 4× with the EDSR super-resolution model and served at 1400/700 px) | Source not recorded | Why Choose Us |
| clinic-interior | 4269276 | https://www.pexels.com/photo/4269276/ | About section main image |
| treatment-root-canal | 6529217 | https://www.pexels.com/photo/6529217/ | Root Canal card/page |
| treatment-implants | 4687905 | https://www.pexels.com/photo/4687905/ | Dental Implants card/page |
| treatment-crowns | 7422519 | https://www.pexels.com/photo/7422519/ | Crowns & Bridges card/page |
| treatment-fillings | 6627660 | https://www.pexels.com/photo/6627660/ | Dental Fillings card/page |
| treatment-laminates | 12746003 | https://www.pexels.com/photo/12746003/ | Laminates card/page |
| treatment-inlays | 305566 | https://www.pexels.com/photo/305566/ | Inlays & Onlays card/page, equipment fallback |

**Hero photo:** supplied by the clinic owner. Its source and licence were not provided; confirm the
clinic has the right to use it. Replaced with an HD copy (1024 × 1536 px) on 9 Dec 2026, served at 1024 px and 640 px wide.

### Licence status: VERIFY BEFORE LAUNCH

These photos were chosen because they are published on Pexels. The
[Pexels License](https://www.pexels.com/license/) allows free commercial use without attribution, but it
does not allow presenting identifiable people as endorsing a product or service.

**The individual photo pages and photographer names could not be checked from the build environment,
because pexels.com was unreachable from it.** Before launch, someone should:

1. Open each photo page above and confirm that the photo is still listed on Pexels under the Pexels License.
2. Record the photographer's name in this table. Credit is optional under the licence, but it is good practice.
3. Swap out any image that cannot be confirmed. The best replacement is a real clinic photograph.

No images were taken from Pinterest or from any source without a stated licence.

## Illustrations and icons

- The logo, favicon, floating tooth and smile-line graphics are original SVGs drawn in this codebase.
- Icons come from [Lucide](https://lucide.dev), which is ISC-licensed.
- `public/og-image.png` was rendered from an HTML template that uses the site's own fonts and SVGs.
  It contains no photography.
