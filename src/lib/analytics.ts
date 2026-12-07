/**
 * Optional, privacy-safe analytics. GA4 and Meta Pixel load ONLY when their
 * IDs are set via env. Event payloads are restricted to a non-identifying
 * `source` label — never names, phone numbers, emails, treatments, dates or messages.
 */
type SafeParams = { source?: string }

export type TrackEvent =
  | 'appointment_cta_click'
  | 'phone_call_click'
  | 'whatsapp_click'
  | 'appointment_form_start'
  | 'appointment_form_submit'
  | 'treatment_enquiry'
  | 'directions_click'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    fbq?: ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown }
    _fbq?: unknown
  }
}

const GA4_ID = import.meta.env.VITE_GA4_ID?.trim()
const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID?.trim()
let initialised = false

export function initAnalytics() {
  if (initialised || typeof window === 'undefined') return
  initialised = true

  if (GA4_ID && /^G-[A-Z0-9]+$/.test(GA4_ID)) {
    const s = document.createElement('script')
    s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`
    document.head.appendChild(s)
    window.dataLayer = window.dataLayer || []
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments)
    }
    window.gtag('js', new Date())
    window.gtag('config', GA4_ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false })
  }

  if (PIXEL_ID && /^\d+$/.test(PIXEL_ID)) {
    const fbq = function (...args: unknown[]) {
      const f = fbq as unknown as { callMethod?: (...a: unknown[]) => void; queue: unknown[] }
      if (f.callMethod) f.callMethod(...args)
      else f.queue.push(args)
    } as NonNullable<Window['fbq']>
    Object.assign(fbq, { queue: [], loaded: true, version: '2.0', push: fbq })
    window.fbq = fbq
    window._fbq = fbq
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(s)
    window.fbq('init', PIXEL_ID)
    window.fbq('track', 'PageView')
  }
}

const PIXEL_MAP: Partial<Record<TrackEvent, string>> = {
  appointment_form_submit: 'Lead',
  phone_call_click: 'Contact',
  whatsapp_click: 'Contact',
}

export function track(event: TrackEvent, params: SafeParams = {}) {
  // Whitelist: only `source`, and only short slug-like values.
  const safe: SafeParams = {}
  if (params.source && /^[a-z0-9_-]{1,40}$/i.test(params.source)) safe.source = params.source

  if (import.meta.env.DEV) console.debug('[analytics]', event, safe)
  window.gtag?.('event', event, safe)
  const pixelEvent = PIXEL_MAP[event]
  if (window.fbq) {
    if (pixelEvent) window.fbq('track', pixelEvent)
    else window.fbq('trackCustom', event)
  }
}

export function trackPageView(path: string) {
  if (GA4_ID) window.gtag?.('event', 'page_view', { page_path: path })
  window.fbq?.('track', 'PageView')
}
