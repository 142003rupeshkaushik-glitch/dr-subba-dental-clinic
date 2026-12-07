import { ArrowRight, CalendarPlus, CheckCircle2, Phone } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { JsonLd } from '../components/JsonLd'
import { Reveal } from '../components/motion'
import { TreatmentIcon } from '../components/Tooth'
import { clinic } from '../data/clinic'
import { getTreatment, treatments } from '../data/treatments'
import { treatmentImages } from '../data/images'
import { track } from '../lib/analytics'
import { useNav } from '../lib/navigation'
import { useSeo } from '../lib/seo'
import NotFound from './NotFound'
import { PageHero } from './PageHero'

function List({ title, items, id }: { title: string; items: string[]; id: string }) {
  return (
    <Reveal className="card p-7 sm:p-9">
      <h2 id={id} className="font-serif text-2xl sm:text-3xl">
        {title}
      </h2>
      <ul className="mt-6 space-y-3">
        {items.map((i) => (
          <li key={i} className="flex gap-3">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-sky-ink" aria-hidden="true" />
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

export default function TreatmentPage() {
  const { slug } = useParams()
  const t = getTreatment(slug)
  const { requestBooking } = useNav()

  useSeo(
    t
      ? { title: t.seoTitle, description: t.seoDescription, path: `/treatments/${t.slug}` }
      : { title: "Page not found | Dr Subba's Dental Clinic", description: 'This page could not be found.', path: '/404', noindex: true },
  )
  if (!t) return <NotFound />

  const others = treatments.filter((o) => o.slug !== t.slug).slice(0, 3)
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${clinic.siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Treatments', item: `${clinic.siteUrl}/#treatments` },
      { '@type': 'ListItem', position: 3, name: t.name, item: `${clinic.siteUrl}/treatments/${t.slug}` },
    ],
  }

  return (
    <>
      <JsonLd id={`crumbs-${t.slug}`} data={ld} />
      <PageHero
        eyebrow="Treatment · Janakpuri, New Delhi"
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Treatments', to: '/#treatments' }, { label: t.name }]}
        lines={[t.name]}
        lede={t.overview}
        aside={
          <div className="card overflow-hidden p-0">
            {treatmentImages[t.slug] && (
              <div className="relative aspect-[16/10]">
                <img
                  src={`${treatmentImages[t.slug].base}-sm.webp`}
                  srcSet={`${treatmentImages[t.slug].base}-sm.webp 640w, ${treatmentImages[t.slug].base}.webp 1280w`}
                  sizes="(min-width: 1024px) 30vw, 92vw"
                  alt={treatmentImages[t.slug].alt}
                  className="h-full w-full object-cover"
                />
                <span className="absolute -bottom-6 left-7 grid h-14 w-14 place-items-center rounded-2xl bg-sun text-ink shadow-[var(--shadow-soft)]">
                  <TreatmentIcon name={t.icon} className="h-8 w-8" />
                </span>
              </div>
            )}
            <div className="p-7 pt-9">
            <p className="mt-5 font-serif text-2xl text-secondary">Considering {t.name.toLowerCase()}?</p>
            <p className="mt-2 text-sm text-muted">Book a consultation and we&rsquo;ll explain whether it&rsquo;s right for you.</p>
            <div className="mt-6 grid gap-3">
              <button type="button" className="btn btn-sm" onClick={() => requestBooking({ treatment: t.name, source: 'treatment_page' })}>
                <CalendarPlus size={16} /> Book Consultation
              </button>
              <a href={clinic.phone.tel} className="btn btn-outline btn-sm" onClick={() => track('phone_call_click', { source: 'treatment_page' })}>
                <Phone size={16} /> Call {clinic.phone.display}
              </a>
            </div>
            </div>
          </div>
        }
      />
      <section className="pb-20" aria-label={`${t.name} details`}>
        <div className="container-x grid gap-6 lg:grid-cols-3">
          <List id="when" title="When it may be recommended" items={t.whenNeeded} />
          <List id="expect" title="What to expect" items={t.whatToExpect} />
          <List id="after" title="Aftercare" items={t.aftercare} />
        </div>
        <div className="container-x">
          <Reveal className="mt-6 rounded-[28px] bg-pale p-6 text-sm text-muted ring-1 ring-line">
            This page offers general information only. Every patient is different — your dentist will examine you and advise whether this treatment is suitable for you.
          </Reveal>
        </div>
      </section>
      <section className="bg-pale py-20" aria-labelledby="more-title">
        <div className="container-x">
          <h2 id="more-title" className="h-section">Other treatments</h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link to={`/treatments/${o.slug}`} data-cursor="card" className="group flex h-full items-center gap-5 rounded-[24px] bg-white p-6 ring-1 ring-line transition duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ice text-secondary transition group-hover:bg-secondary group-hover:text-white">
                    <TreatmentIcon name={o.icon} className="h-8 w-8" />
                  </span>
                  <span className="flex-1 font-serif text-xl text-secondary">{o.name}</span>
                  <ArrowRight size={18} className="text-secondary transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
