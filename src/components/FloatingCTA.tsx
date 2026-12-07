import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, CalendarHeart, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { clinic, links } from '../data/clinic'
import { track } from '../lib/analytics'
import { useNav } from '../lib/navigation'

function WhatsAppIcon({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M16.04 3C8.86 3 3.05 8.8 3.05 15.97c0 2.29.6 4.52 1.74 6.49L3 29l6.72-1.76a12.9 12.9 0 0 0 6.32 1.62h.01c7.17 0 12.98-5.8 12.98-12.97C29.03 8.8 23.21 3 16.04 3Zm0 23.68h-.01a10.8 10.8 0 0 1-5.5-1.5l-.4-.24-3.99 1.04 1.07-3.88-.26-.4a10.74 10.74 0 0 1-1.65-5.73c0-5.96 4.85-10.8 10.82-10.8 2.88 0 5.6 1.12 7.64 3.17a10.73 10.73 0 0 1 3.16 7.64c0 5.96-4.85 10.7-10.88 10.7Zm5.93-8.08c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.24-.71.08-.33-.16-1.38-.51-2.62-1.62-.97-.86-1.63-1.93-1.82-2.26-.19-.33-.02-.5.14-.67.15-.14.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.26-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71s1.17 3.15 1.33 3.36c.16.22 2.3 3.5 5.56 4.91.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.13-.3-.21-.62-.38Z" />
    </svg>
  )
}

export function FloatingCTA() {
  const [show, setShow] = useState(false)
  const { requestBooking } = useNav()
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {/* Desktop/tablet floating buttons */}
      <aside aria-label="Quick actions" className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
        <AnimatePresence>
          {show && (
            <motion.button
              key="top"
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
              className="grid h-12 w-12 place-items-center rounded-full bg-white text-secondary shadow-[var(--shadow-lift)] ring-1 ring-line transition hover:bg-secondary hover:text-white active:scale-95"
              aria-label="Back to top"
              initial={{ opacity: 0, y: 12, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.8 }}
            >
              <ArrowUp size={20} />
            </motion.button>
          )}
        </AnimatePresence>
        {clinic.whatsapp.enabled && (
          <a
            href={links.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('whatsapp_click', { source: 'floating' })}
            className="anim-pulse-ring grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[var(--shadow-lift)] transition hover:scale-105 active:scale-95"
            aria-label="Enquire on WhatsApp"
          >
            <WhatsAppIcon />
          </a>
        )}
      </aside>

      {/* Mobile sticky action bar */}
      <aside aria-label="Call or book" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:hidden">
        <div className="grid grid-cols-2 gap-3">
          <a href={clinic.phone.tel} onClick={() => track('phone_call_click', { source: 'mobile_bar' })} className="btn btn-outline btn-sm">
            <Phone size={16} /> Call
          </a>
          <button type="button" onClick={() => requestBooking({ source: 'mobile_bar' })} className="btn btn-sm">
            <CalendarHeart size={16} /> Book
          </button>
        </div>
      </aside>
    </>
  )
}
