import { Link } from 'react-router-dom'
import { SmileLine } from '../components/Smile'
import { useSeo } from '../lib/seo'

export default function NotFound() {
  useSeo({ title: "Page not found | Dr Subba's Dental Clinic", description: 'This page could not be found.', path: '/404', noindex: true })
  return (
    <section className="grid min-h-[80vh] place-items-center pt-[var(--nav-h)] text-center">
      <div className="container-x">
        <p className="eyebrow justify-center">Error 404</p>
        <h1 className="h-display mt-4">This page is missing a tooth.</h1>
        <SmileLine immediate className="mx-auto mt-6 w-32" />
        <p className="lede mx-auto mt-6 max-w-md">The page you&rsquo;re looking for doesn&rsquo;t exist or has moved.</p>
        <Link to="/" className="btn mt-8">Back to Home</Link>
      </div>
    </section>
  )
}
