import { doc, getDoc, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore'
import { wedding, type Locale } from '../config/wedding'
import { db } from './firebase'

export type WeddingDetails = {
  startsAt: Date
  venueEn: string
  venueAr: string
  addressEn: string
  addressAr: string
  mapsUrl: string
}

const cairo = 'Africa/Cairo'

export function defaultWeddingDetails(): WeddingDetails {
  return {
    startsAt: new Date(wedding.dateIso),
    venueEn: wedding.venue.en,
    venueAr: wedding.venue.ar,
    addressEn: wedding.address.en,
    addressAr: wedding.address.ar,
    mapsUrl: wedding.mapsUrl,
  }
}

function cairoParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: cairo,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''
  return {
    date: `${value('year')}-${value('month')}-${value('day')}`,
    time: `${value('hour')}:${value('minute')}`,
  }
}

export function detailsToForm(details: WeddingDetails) {
  const parts = cairoParts(details.startsAt)
  return {
    date: parts.date,
    time: parts.time,
    venueEn: details.venueEn,
    venueAr: details.venueAr,
    addressEn: details.addressEn,
    addressAr: details.addressAr,
    mapsUrl: details.mapsUrl,
  }
}

export function formToStartsAt(date: string, time: string) {
  return new Date(`${date}T${time}:00+03:00`)
}

export function formatWeddingDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: cairo,
  }).format(date)
}

export function formatWeddingTime(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: cairo,
  }).format(date)
}

export function normalizeMapsUrl(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ''
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed.replace(/^http:\/\//i, 'https://') : `https://${trimmed}`
  let url: URL
  try {
    url = new URL(withProtocol)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' || url.href.length > 1000) return null
  const host = url.hostname.toLowerCase()
  const path = url.pathname
  if (host === 'maps.google.com') return url.href
  if ((host === 'google.com' || host === 'www.google.com') && (path === '/maps' || path.startsWith('/maps/'))) return url.href
  if ((host === 'maps.app.goo.gl' || host === 'goo.gl' || host === 'g.co') && path.length > 1) return url.href
  return null
}

export function weddingMapsUrl(details: WeddingDetails) {
  const saved = normalizeMapsUrl(details.mapsUrl)
  if (saved) return saved
  const query = [details.venueEn, details.addressEn].filter(Boolean).join(', ')
  return `https://maps.google.com/?q=${encodeURIComponent(query || 'Cairo, Egypt')}`
}

function readStartsAt(value: unknown) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }
  if (value instanceof Timestamp) return value.toDate()
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    const date = value.toDate()
    return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null
  }
  if (value && typeof value === 'object' && 'seconds' in value && typeof value.seconds === 'number') {
    const date = new Date(value.seconds * 1000)
    return Number.isNaN(date.getTime()) ? null : date
  }
  return null
}

function asDetails(data: Record<string, unknown>): WeddingDetails | null {
  const startsAt = readStartsAt(data.startsAt)
  if (!startsAt) return null
  return {
    startsAt,
    venueEn: String(data.venueEn ?? ''),
    venueAr: String(data.venueAr ?? ''),
    addressEn: String(data.addressEn ?? ''),
    addressAr: String(data.addressAr ?? ''),
    mapsUrl: String(data.mapsUrl ?? ''),
  }
}

export async function fetchWeddingDetails() {
  const snapshot = await getDoc(doc(db, 'settings', 'wedding'))
  if (!snapshot.exists()) return defaultWeddingDetails()
  return asDetails(snapshot.data()) ?? defaultWeddingDetails()
}

export async function saveWeddingDetails(details: WeddingDetails) {
  await setDoc(doc(db, 'settings', 'wedding'), {
    startsAt: Timestamp.fromDate(details.startsAt),
    venueEn: details.venueEn.trim(),
    venueAr: details.venueAr.trim(),
    addressEn: details.addressEn.trim(),
    addressAr: details.addressAr.trim(),
    mapsUrl: details.mapsUrl.trim(),
    updatedAt: serverTimestamp(),
  })
}
