import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CalendarCheck, CheckCircle2, Loader2, Phone, PlugZap, RotateCcw } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { clinic } from '../data/clinic'
import { treatmentOptions } from '../data/treatments'
import { track } from '../lib/analytics'
import { useNav } from '../lib/navigation'
import { SubmissionError, isSupabaseConfigured, submitAppointmentLead } from '../lib/supabase'
import { emptyForm, isSunday, maxBookingDate, normaliseIndianMobile, timeSlots, todayIST, validate, type FormErrors, type FormValues } from '../lib/validation'
import { LineReveal, Reveal, ease } from './motion'
import { OpenStatus } from './OpenStatus'
import { SmartImage } from './SmartImage'
import { resolveImage } from '../data/images'

const consultImage = resolveImage('consultation')

type Status = 'idle' | 'submitting' | 'success' | 'error'

const ERROR_COPY: Record<SubmissionError['kind'], string> = {
  not_configured: 'Online booking isn’t connected yet. Please call the clinic to book.',
  rate_limited: 'We’ve already received several requests from this number recently. Please call the clinic and we’ll help you directly.',
  invalid: 'Some details couldn’t be accepted. Please check the date (Mon–Sat, within 90 days) and your details, then try again.',
  network: 'We couldn’t reach our booking system — please check your internet connection and try again.',
  unknown: 'Something went wrong while sending your request. Your details are still here — please try again, or call us.',
}

function Field({
  id,
  label,
  error,
  required,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {required ? <span className="text-danger" aria-hidden="true">*</span> : <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-danger"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export function AppointmentForm() {
  const uid = useId()
  const fid = (k: keyof FormValues) => `${uid}-${k}`
  const [values, setValues] = useState<FormValues>(emptyForm)
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [submitError, setSubmitError] = useState('')
  const [highlight, setHighlight] = useState(false)
  const started = useRef(false)
  const startedAt = useRef<number>(0)
  const inFlight = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const { prefill } = useNav()

  // Prefill treatment when a "Book Consultation" CTA is used
  useEffect(() => {
    if (!prefill.nonce) return
    if (status === 'success') setStatus('idle')
    if (prefill.treatment && treatmentOptions.includes(prefill.treatment)) {
      setValues((v) => ({ ...v, treatment: prefill.treatment! }))
      setErrors((e) => ({ ...e, treatment: undefined }))
      setHighlight(true)
      const t = setTimeout(() => setHighlight(false), 1800)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill.nonce])

  // Also accept ?treatment=<name|slug> deep links
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('treatment')
    if (p) {
      const match = treatmentOptions.find((o) => o === p || o.toLowerCase().replace(/[^a-z]+/g, '-') === p.toLowerCase())
      if (match) setValues((v) => ({ ...v, treatment: match }))
    }
  }, [])

  const markStarted = () => {
    if (!started.current) {
      started.current = true
      startedAt.current = Date.now()
      track('appointment_form_start', { source: 'appointment_form' })
    }
  }

  const set = (k: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    markStarted()
    const next = { ...values, [k]: e.target.value }
    setValues(next)
    if (touched[k] || errors[k]) setErrors((prev) => ({ ...prev, [k]: validate(next)[k] }))
    if (status === 'error') setStatus('idle')
  }
  const blur = (k: keyof FormValues) => () => {
    setTouched((t) => ({ ...t, [k]: true }))
    setErrors((prev) => ({ ...prev, [k]: validate(values)[k] }))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (inFlight.current) return // prevent duplicate submissions
    const errs = validate(values)
    setErrors(errs)
    setTouched(Object.fromEntries(Object.keys(values).map((k) => [k, true])))
    const firstInvalid = (Object.keys(errs) as (keyof FormValues)[]).find((k) => errs[k])
    if (firstInvalid) {
      document.getElementById(fid(firstInvalid))?.focus()
      return
    }

    if (!isSupabaseConfigured) {
      setSubmitError(ERROR_COPY.not_configured)
      setStatus('error')
      requestAnimationFrame(() => errorRef.current?.focus())
      return
    }

    // Spam protection (client side): honeypot + implausibly fast fill. Server enforces rate limits.
    if (values.company_website || (startedAt.current && Date.now() - startedAt.current < 2500)) {
      setSubmitError('Please take a moment to check your details, then submit again.')
      setStatus('error')
      startedAt.current = Date.now() - 2500
      return
    }

    inFlight.current = true
    setStatus('submitting')
    setSubmitError('')
    try {
      await submitAppointmentLead({
        full_name: values.full_name.trim().replace(/\s+/g, ' '),
        phone: normaliseIndianMobile(values.phone)!,
        email: values.email.trim() || null,
        treatment: values.treatment,
        preferred_date: values.preferred_date,
        preferred_time: values.preferred_time,
        message: values.message.trim() || null,
      })
      // Only reached after the database confirms the insert
      track('appointment_form_submit', { source: 'appointment_form' })
      setStatus('success')
      setValues(emptyForm)
      setErrors({})
      setTouched({})
      started.current = false
      requestAnimationFrame(() => successRef.current?.focus())
    } catch (err) {
      const kind = err instanceof SubmissionError ? err.kind : 'unknown'
      setSubmitError(ERROR_COPY[kind])
      setStatus('error') // values preserved
      requestAnimationFrame(() => errorRef.current?.focus())
    } finally {
      inFlight.current = false
    }
  }

  const describedBy = (k: keyof FormValues, hint = false) =>
    [errors[k] ? `${fid(k)}-error` : '', hint && !errors[k] ? `${fid(k)}-hint` : ''].filter(Boolean).join(' ') || undefined

  const submitting = status === 'submitting'
  const sundayPicked = values.preferred_date && isSunday(values.preferred_date)

  return (
    <section id="appointment" aria-labelledby="appointment-title" className="section-y relative overflow-hidden bg-gradient-to-b from-white via-pale to-white">
      <div className="pointer-events-none absolute -left-40 top-20 h-[480px] w-[480px] rounded-full bg-[radial-gradient(closest-side,rgba(101,208,244,.25),transparent)]" aria-hidden="true" />
      <div className="container-x grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:self-start">
          <Reveal>
            <p className="eyebrow">Appointments</p>
          </Reveal>
          <LineReveal id="appointment-title" className="h-section mt-4" lines={['Let’s Make Your', 'Next Smile', <em key="3" className="italic text-sky-ink">Appointment.</em>]} />
          <Reveal delay={0.1}>
            <p className="lede mt-6">Share a few details and your preferred time. The clinic will call you to confirm your appointment.</p>
          </Reveal>
          <Reveal delay={0.15} className="mt-8 hidden lg:block">
            <SmartImage image={consultImage} sizes="34vw" position="50% 40%" className="aspect-[16/10] w-full rounded-[24px_80px_24px_24px]" />
          </Reveal>
          <Reveal delay={0.2} className="mt-6 space-y-4">
            <div className="flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-line">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ice text-secondary">
                <CalendarCheck size={22} />
              </span>
              <span className="text-sm">
                <span className="block font-semibold text-secondary">Clinic hours</span>
                <span className="block text-muted">{clinic.hours.summary}</span>
                <span className="mt-1 block">
                  <OpenStatus className="font-medium text-body" />
                </span>
              </span>
            </div>
            <a href={clinic.phone.tel} onClick={() => track('phone_call_click', { source: 'appointment_aside' })} className="group flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-line transition hover:ring-primary">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-secondary text-white transition group-hover:bg-primary">
                <Phone size={20} />
              </span>
              <span className="text-sm">
                <span className="block font-semibold text-secondary">Prefer to call?</span>
                <span className="text-muted group-hover:text-secondary">{clinic.phone.display}</span>
              </span>
            </a>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="card relative p-6 sm:p-10">
            <AnimatePresence mode="wait" initial={false}>
              {status === 'success' ? (
                <motion.div
                  key="success"
                  ref={successRef}
                  tabIndex={-1}
                  role="status"
                  className="py-10 text-center outline-none"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease }}
                >
                  <motion.span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-success/10 text-success" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}>
                    <CheckCircle2 size={40} />
                  </motion.span>
                  <h3 className="mt-6 font-serif text-3xl">Request received — thank you!</h3>
                  <p className="mx-auto mt-3 max-w-md text-muted">
                    Your appointment request has been sent to {clinic.name}. The clinic will call you to confirm a time. This is a request, not a confirmed booking.
                  </p>
                  <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus('idle')}>
                      <RotateCcw size={16} /> Make another request
                    </button>
                    <a href={clinic.phone.tel} className="btn btn-sm" onClick={() => track('phone_call_click', { source: 'form_success' })}>
                      <Phone size={16} /> Call the clinic
                    </a>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  ref={formRef}
                  noValidate
                  onSubmit={onSubmit}
                  aria-labelledby="appointment-title"
                  aria-busy={submitting}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {!isSupabaseConfigured && (
                    <div className="mb-7 flex gap-3 rounded-2xl border border-dashed border-[#E3A008] bg-[#FFFBEB] p-4 text-sm text-[#713F12]" role="note">
                      <PlugZap size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
                      <p>
                        <strong>Integration required:</strong> online booking isn&rsquo;t connected to the database yet, so requests can&rsquo;t be sent from this page. Please call{' '}
                        <a className="font-semibold underline" href={clinic.phone.tel}>
                          {clinic.phone.display}
                        </a>{' '}
                        to book.
                      </p>
                    </div>
                  )}
                  <p className="mb-6 text-sm text-muted">
                    Fields marked <span className="text-danger">*</span> are required.
                  </p>
                  <fieldset disabled={submitting} className="grid gap-5 sm:grid-cols-2">
                    <legend className="sr-only">Your details</legend>
                    <Field id={fid('full_name')} label="Full Name" required error={errors.full_name}>
                      <input id={fid('full_name')} name="full_name" className="field" autoComplete="name" value={values.full_name} onChange={set('full_name')} onBlur={blur('full_name')} onFocus={markStarted} aria-invalid={!!errors.full_name} aria-required="true" aria-describedby={describedBy('full_name')} maxLength={80} placeholder="e.g. Ananya Sharma" />
                    </Field>
                    <Field id={fid('phone')} label="Mobile Number" required error={errors.phone} hint="10-digit Indian mobile number">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-medium text-muted" aria-hidden="true">+91</span>
                        <input id={fid('phone')} name="phone" type="tel" inputMode="tel" autoComplete="tel-national" className="field pl-14" value={values.phone} onChange={set('phone')} onBlur={blur('phone')} aria-invalid={!!errors.phone} aria-required="true" aria-describedby={describedBy('phone', true)} maxLength={16} placeholder="98765 43210" />
                      </div>
                    </Field>
                    <Field id={fid('email')} label="Email" error={errors.email}>
                      <input id={fid('email')} name="email" type="email" autoComplete="email" className="field" value={values.email} onChange={set('email')} onBlur={blur('email')} aria-invalid={!!errors.email} aria-describedby={describedBy('email')} maxLength={120} placeholder="you@example.com" />
                    </Field>
                    <Field id={fid('treatment')} label="Preferred Treatment" required error={errors.treatment}>
                      <select
                        id={fid('treatment')}
                        name="treatment"
                        className={`field transition-shadow ${highlight ? 'ring-4 ring-primary/40' : ''}`}
                        value={values.treatment}
                        onChange={set('treatment')}
                        onBlur={blur('treatment')}
                        aria-invalid={!!errors.treatment}
                        aria-required="true"
                        aria-describedby={describedBy('treatment')}
                      >
                        <option value="" disabled>
                          Select a treatment
                        </option>
                        {treatmentOptions.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field id={fid('preferred_date')} label="Preferred Date" required error={errors.preferred_date} hint="Monday to Saturday">
                      <input id={fid('preferred_date')} name="preferred_date" type="date" className="field" min={todayIST()} max={maxBookingDate()} value={values.preferred_date} onChange={set('preferred_date')} onBlur={blur('preferred_date')} aria-invalid={!!errors.preferred_date || !!sundayPicked} aria-required="true" aria-describedby={describedBy('preferred_date', true)} />
                    </Field>
                    <Field id={fid('preferred_time')} label="Preferred Time" required error={errors.preferred_time}>
                      <select id={fid('preferred_time')} name="preferred_time" className="field" value={values.preferred_time} onChange={set('preferred_time')} onBlur={blur('preferred_time')} aria-invalid={!!errors.preferred_time} aria-required="true" aria-describedby={describedBy('preferred_time')}>
                        <option value="" disabled>
                          Select a time
                        </option>
                        <optgroup label="Morning (10:00 AM – 1:30 PM)">
                          {timeSlots.slice(0, 7).map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Evening (5:00 PM – 8:00 PM)">
                          {timeSlots.slice(7).map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </optgroup>
                      </select>
                    </Field>
                    <div className="sm:col-span-2">
                      <Field id={fid('message')} label="Additional Message" error={errors.message}>
                        <textarea id={fid('message')} name="message" className="field" rows={4} value={values.message} onChange={set('message')} onBlur={blur('message')} aria-invalid={!!errors.message} aria-describedby={describedBy('message')} maxLength={1000} placeholder="Anything you'd like the clinic to know (please avoid sharing detailed medical history here)" />
                      </Field>
                    </div>
                    {/* Honeypot: hidden from people and assistive tech */}
                    <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                      <label htmlFor={fid('company_website')}>Company website</label>
                      <input id={fid('company_website')} name="company_website" tabIndex={-1} autoComplete="off" value={values.company_website} onChange={set('company_website')} />
                    </div>
                  </fieldset>

                  <AnimatePresence>
                    {status === 'error' && submitError && (
                      <motion.div
                        ref={errorRef}
                        tabIndex={-1}
                        role="alert"
                        className="mt-6 flex gap-3 rounded-2xl border border-danger/25 bg-[#FFF5F4] p-4 text-sm text-danger outline-none"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        <AlertCircle size={20} className="shrink-0" aria-hidden="true" />
                        <p>
                          {submitError}{' '}
                          <a href={clinic.phone.tel} className="font-semibold underline">
                            Call {clinic.phone.display}
                          </a>
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-muted sm:max-w-xs">
                      By submitting, you agree to be contacted by the clinic about your request. See our{' '}
                      <Link to="/privacy-policy" className="underline hover:text-secondary">
                        Privacy Policy
                      </Link>
                      .
                    </p>
                    <button type="submit" className="btn w-full shrink-0 sm:w-auto" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 size={18} className="animate-spin" aria-hidden="true" /> Sending…
                        </>
                      ) : (
                        <>
                          <CalendarCheck size={18} /> Request an Appointment
                        </>
                      )}
                    </button>
                  </div>
                  <p className="sr-only" aria-live="polite">
                    {submitting ? 'Sending your request…' : ''}
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
