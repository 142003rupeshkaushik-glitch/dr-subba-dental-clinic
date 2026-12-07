import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LineReveal, Reveal } from '../components/motion'
import { SmileLine } from '../components/Smile'

export function PageHero({ eyebrow, lines, lede, crumbs, aside }: { eyebrow: string; lines: ReactNode[]; lede?: ReactNode; crumbs: { label: string; to?: string }[]; aside?: ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-[calc(var(--nav-h)+3rem)] sm:pb-20">
      <div className="absolute inset-0 -z-10 grain-bg" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 dot-grid opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
      <div className="container-x grid items-end gap-10 lg:grid-cols-[1.3fr_.7fr]">
        <div>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  {c.to ? (
                    <Link to={c.to} className="link-underline hover:text-secondary">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-secondary">
                      {c.label}
                    </span>
                  )}
                  {i < crumbs.length - 1 && <span aria-hidden="true">/</span>}
                </li>
              ))}
            </ol>
          </nav>
          <Reveal>
            <p className="eyebrow mt-8">{eyebrow}</p>
          </Reveal>
          <LineReveal as="h1" immediate delay={0.1} className="h-display mt-4" lines={lines} />
          <SmileLine immediate delay={0.7} className="mt-5 w-28" width={6} />
          {lede && (
            <Reveal delay={0.25}>
              <p className="lede mt-6 max-w-2xl">{lede}</p>
            </Reveal>
          )}
        </div>
        {aside && <Reveal delay={0.3}>{aside}</Reveal>}
      </div>
    </section>
  )
}
