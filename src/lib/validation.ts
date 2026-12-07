import { clinic } from '../data/clinic'
import { treatmentOptions } from '../data/treatments'

export type FormValues = {
  full_name: string
  phone: string
  email: string
  treatment: string
  preferred_date: string
  preferred_time: string
  message: string
  company_website: string // honeypot — must stay empty
}

export type FormErrors = Partial<Record<keyof FormValues, string>>

export const emptyForm: FormValues = {
  full_name: '',
  phone: '',
  email: '',
  treatment: '',
  preferred_date: '',
  preferred_time: '',
  message: '',
  company_website: '',
}

/** Appointment request time slots (match DB constraint in the migration). */
export const timeSlots = [
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM',
  '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM',
]

/** Normalises Indian mobile to +91XXXXXXXXXX or returns null if invalid. */
export function normaliseIndianMobile(raw: string): string | null {
  const digits = raw.replace(/[\s\-().]/g, '')
  const m = digits.match(/^(?:\+?91|0)?([6-9]\d{9})$/)
  return m ? `+91${m[1]}` : null
}

/** Today's date in IST as YYYY-MM-DD */
export function todayIST(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
}

export function maxBookingDate(): string {
  const d = new Date(todayIST() + 'T00:00:00')
  d.setDate(d.getDate() + 90)
  return d.toISOString().slice(0, 10)
}

export function isSunday(isoDate: string): boolean {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 0
}

export function validate(v: FormValues): FormErrors {
  const e: FormErrors = {}
  const name = v.full_name.trim()
  if (!name) e.full_name = 'Please enter your full name.'
  else if (name.length < 2) e.full_name = 'Name looks too short.'
  else if (name.length > 80) e.full_name = 'Please keep the name under 80 characters.'
  else if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(name)) e.full_name = 'Please use letters only.'

  if (!v.phone.trim()) e.phone = 'Please enter your mobile number.'
  else if (!normaliseIndianMobile(v.phone)) e.phone = 'Enter a valid 10-digit Indian mobile number (starting 6–9).'

  if (v.email.trim()) {
    if (v.email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()))
      e.email = 'Please enter a valid email address, or leave it blank.'
  }

  if (!v.treatment) e.treatment = 'Please choose a treatment.'
  else if (!treatmentOptions.includes(v.treatment)) e.treatment = 'Please choose a treatment from the list.'

  if (!v.preferred_date) e.preferred_date = 'Please choose a preferred date.'
  else if (v.preferred_date < todayIST()) e.preferred_date = 'Please choose today or a future date.'
  else if (v.preferred_date > maxBookingDate()) e.preferred_date = 'Please choose a date within the next 90 days.'
  else if (isSunday(v.preferred_date)) e.preferred_date = 'The clinic is closed on Sundays. Please pick Monday–Saturday.'

  if (!v.preferred_time) e.preferred_time = 'Please choose a preferred time.'
  else if (!timeSlots.includes(v.preferred_time)) e.preferred_time = 'Please choose a time from the list.'

  if (v.message.length > 1000) e.message = 'Please keep the message under 1000 characters.'
  return e
}

export const clinicHoursHint = clinic.hours.summary
