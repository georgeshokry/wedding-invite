import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from './firebase'

export type RsvpStatus = 'pending' | 'attending' | 'declined'
export type GuestGender = 'male' | 'female'

export type Invite = {
  id: string
  guestName: string
  guestNameAr: string
  gender: GuestGender | ''
  slug: string
  maxGuests: number
  rsvpStatus: RsvpStatus
  attendingCount: number
  note: string
  opened: boolean
  wished: boolean
  otp: string
  createdAt?: Timestamp
  updatedAt?: Timestamp
}

export class WishAlreadySubmittedError extends Error {
  constructor() {
    super('This invitation already has a guestbook wish.')
    this.name = 'WishAlreadySubmittedError'
  }
}

export type Wish = {
  id: string
  inviteId: string
  guestName: string
  message: string
  hidden: boolean
  createdAt?: Timestamp
}

const alphabet = 'abcdefghijkmnopqrstuvwxyz23456789'
const otpPattern = /^[0-9]{6}$/

export function createInviteId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')
}

export function createInviteOtp() {
  const limit = 1_000_000
  const max = Math.floor(0x100000000 / limit) * limit
  const bytes = new Uint32Array(1)
  do {
    crypto.getRandomValues(bytes)
  } while (bytes[0] >= max)
  return String(bytes[0] % limit).padStart(6, '0')
}

export function normalizeInviteOtp(value: string) {
  const otp = value.replace(/\D/g, '')
  return otpPattern.test(otp) ? otp : ''
}

export function isInviteOtp(value: unknown): value is string {
  return typeof value === 'string' && otpPattern.test(value)
}

export function slugify(name: string) {
  const slug = name
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || 'guest'
}

export function invitePath(invite: Pick<Invite, 'id'>) {
  return `/invite/${invite.id}`
}

export function inviteUrl(invite: Pick<Invite, 'id'>) {
  return `${window.location.origin}${invitePath(invite)}`
}

export function inviteShareText(invite: Pick<Invite, 'id' | 'otp'>, locale: 'en' | 'ar') {
  const url = inviteUrl(invite)
  if (locale === 'ar') {
    return `دعوة زفاف جورج ونانسي\n${url}\nرمز الدعوة: ${invite.otp}`
  }
  return `George & Nancy wedding invitation\n${url}\nInvitation code: ${invite.otp}`
}

function asTimestamp(value: unknown) {
  return value && typeof value === 'object' && 'toDate' in value ? value as Timestamp : undefined
}

function asRsvpStatus(value: unknown): RsvpStatus {
  return value === 'attending' || value === 'declined' ? value : 'pending'
}

function asInvite(id: string, data: Record<string, unknown>): Invite {
  return {
    id,
    guestName: String(data.guestName ?? ''),
    guestNameAr: String(data.guestNameAr ?? ''),
    gender: data.gender === 'female' || data.gender === 'male' ? data.gender : '',
    slug: String(data.slug ?? ''),
    maxGuests: Number(data.maxGuests ?? 1),
    rsvpStatus: asRsvpStatus(data.rsvpStatus),
    attendingCount: Number(data.attendingCount ?? 0),
    note: String(data.note ?? ''),
    opened: Boolean(data.opened),
    wished: data.wished === true,
    otp: isInviteOtp(data.otp) ? data.otp : '',
    createdAt: asTimestamp(data.createdAt),
    updatedAt: asTimestamp(data.updatedAt),
  }
}

function asWish(id: string, data: Record<string, unknown>): Wish {
  return {
    id,
    inviteId: String(data.inviteId ?? ''),
    guestName: String(data.guestName ?? ''),
    message: String(data.message ?? ''),
    hidden: Boolean(data.hidden),
    createdAt: asTimestamp(data.createdAt),
  }
}

export async function fetchInvite(inviteId: string) {
  const snapshot = await getDoc(doc(db, 'invites', inviteId))
  if (!snapshot.exists()) return null
  return asInvite(snapshot.id, snapshot.data())
}

export function watchInvite(
  inviteId: string,
  onChange: (invite: Invite | null) => void,
  onError: () => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'invites', inviteId),
    (snapshot) => {
      onChange(snapshot.exists() ? asInvite(snapshot.id, snapshot.data()) : null)
    },
    () => onError(),
  )
}

export async function fetchInviteIdByOtp(value: string) {
  const otp = normalizeInviteOtp(value)
  if (!otp) return null
  const snapshot = await getDoc(doc(db, 'inviteCodes', otp))
  if (!snapshot.exists()) return null
  const inviteId = String(snapshot.data().inviteId ?? '')
  return inviteId.length === 12 ? inviteId : null
}

async function unusedInviteOtp() {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const otp = createInviteOtp()
    const snapshot = await getDoc(doc(db, 'inviteCodes', otp))
    if (!snapshot.exists()) return otp
  }
  throw new Error('Could not create a unique invitation code.')
}

export async function ensureInviteOtp(inviteId: string) {
  const inviteRef = doc(db, 'invites', inviteId)
  const current = await getDoc(inviteRef)
  if (!current.exists()) return ''
  const existing = isInviteOtp(current.data().otp) ? current.data().otp : ''
  if (existing) {
    const codeRef = doc(db, 'inviteCodes', existing)
    const code = await getDoc(codeRef)
    if (code.exists() && code.data().inviteId === inviteId) return existing
  }

  const otp = await unusedInviteOtp()
  await runTransaction(db, async (transaction) => {
    const inviteSnap = await transaction.get(inviteRef)
    const codeRef = doc(db, 'inviteCodes', otp)
    const codeSnap = await transaction.get(codeRef)
    if (!inviteSnap.exists()) throw new Error('Invitation not found.')
    if (isInviteOtp(inviteSnap.data().otp)) {
      const saved = inviteSnap.data().otp
      const savedRef = doc(db, 'inviteCodes', saved)
      const savedSnap = await transaction.get(savedRef)
      if (!savedSnap.exists()) {
        transaction.set(savedRef, { inviteId, createdAt: serverTimestamp() })
      }
      return
    }
    if (codeSnap.exists()) throw new Error('Invitation code already exists.')
    transaction.update(inviteRef, {
      otp,
      updatedAt: serverTimestamp(),
    })
    transaction.set(codeRef, {
      inviteId,
      createdAt: serverTimestamp(),
    })
  })

  const saved = await getDoc(inviteRef)
  return isInviteOtp(saved.data()?.otp) ? String(saved.data()?.otp) : otp
}

export async function markInviteOpened(inviteId: string) {
  await updateDoc(doc(db, 'invites', inviteId), {
    opened: true,
    updatedAt: serverTimestamp(),
  })
}

export async function saveRsvp(
  inviteId: string,
  payload: { rsvpStatus: Exclude<RsvpStatus, 'pending'>; attendingCount: number; note: string },
) {
  await updateDoc(doc(db, 'invites', inviteId), {
    rsvpStatus: payload.rsvpStatus,
    attendingCount: payload.attendingCount,
    note: payload.note.trim(),
    opened: true,
    updatedAt: serverTimestamp(),
  })
}

function publicWishesQuery() {
  return query(
    collection(db, 'wishes'),
    where('hidden', '==', false),
    orderBy('createdAt', 'desc'),
  )
}

export function watchPublicWishes(onChange: (wishes: Wish[]) => void, onError: () => void): Unsubscribe {
  return onSnapshot(
    publicWishesQuery(),
    (snapshot) => {
      onChange(snapshot.docs.map((item) => asWish(item.id, item.data())))
    },
    () => onError(),
  )
}

export async function guestOwnWishVisible(inviteId: string) {
  try {
    const ownWish = await getDoc(doc(db, 'wishes', inviteId))
    return ownWish.exists() && ownWish.data().hidden !== true
  } catch {
    return false
  }
}

async function clearMissingWishLock(invite: Invite) {
  const inviteRef = doc(db, 'invites', invite.id)
  const wishRef = doc(db, 'wishes', invite.id)

  await runTransaction(db, async (transaction) => {
    const inviteSnap = await transaction.get(inviteRef)
    const wishSnap = await transaction.get(wishRef)
    if (!inviteSnap.exists()) throw new Error('Invitation not found.')
    if (wishSnap.exists()) throw new Error('This wish is still in the guestbook.')
    if (inviteSnap.data().wished === true) {
      transaction.update(inviteRef, {
        wished: false,
        opened: true,
        updatedAt: serverTimestamp(),
      })
    }
  })
}

export async function guestHasWish(invite: Invite) {
  try {
    const ownWish = await getDoc(doc(db, 'wishes', invite.id))
    if (ownWish.exists()) return true
  } catch {
    // A hidden wish is unreadable to the guest. The invite stays locked.
    return true
  }

  const legacy = await getDocs(query(
    collection(db, 'wishes'),
    where('inviteId', '==', invite.id),
    where('hidden', '==', false),
  ))
  if (!legacy.empty) return true

  if (invite.wished) {
    try {
      await clearMissingWishLock(invite)
      invite.wished = false
    } catch {
      return true
    }
  }
  return false
}

export async function removeOwnWish(invite: Invite) {
  const inviteRef = doc(db, 'invites', invite.id)
  const wishRef = doc(db, 'wishes', invite.id)

  await runTransaction(db, async (transaction) => {
    const inviteSnap = await transaction.get(inviteRef)
    const wishSnap = await transaction.get(wishRef)
    if (!inviteSnap.exists()) throw new Error('Invitation not found.')
    if (wishSnap.exists()) {
      if (wishSnap.data().hidden === true) throw new Error('This wish cannot be deleted.')
      transaction.delete(wishRef)
    }
    if (inviteSnap.data().wished === true || wishSnap.exists()) {
      transaction.update(inviteRef, {
        wished: false,
        opened: true,
        updatedAt: serverTimestamp(),
      })
    }
  })
}

export async function addWish(invite: Invite, message: string) {
  const inviteRef = doc(db, 'invites', invite.id)
  const wishRef = doc(db, 'wishes', invite.id)
  const text = message.trim()

  await runTransaction(db, async (transaction) => {
    const inviteSnap = await transaction.get(inviteRef)
    const wishSnap = await transaction.get(wishRef)
    if (!inviteSnap.exists()) throw new Error('Invitation not found.')
    if (inviteSnap.data().wished === true || wishSnap.exists()) throw new WishAlreadySubmittedError()

    transaction.set(wishRef, {
      inviteId: invite.id,
      guestName: String(inviteSnap.data().guestName ?? invite.guestName),
      message: text,
      hidden: false,
      createdAt: serverTimestamp(),
    })
    transaction.update(inviteRef, {
      wished: true,
      opened: true,
      updatedAt: serverTimestamp(),
    })
  })
}

export async function updateInvite(
  invite: Invite,
  input: {
    guestName: string
    guestNameAr: string
    gender: GuestGender
  },
) {
  await updateDoc(doc(db, 'invites', invite.id), {
    guestName: input.guestName.trim(),
    guestNameAr: input.guestNameAr.trim(),
    gender: input.gender,
    updatedAt: serverTimestamp(),
  })
}

export async function createInvite(input: {
  guestName: string
  guestNameAr: string
  gender: GuestGender
  maxGuests: number
}) {
  const id = createInviteId()
  const otp = await unusedInviteOtp()
  const invite: Omit<Invite, 'id' | 'createdAt' | 'updatedAt'> = {
    guestName: input.guestName.trim(),
    guestNameAr: input.guestNameAr.trim(),
    gender: input.gender,
    slug: slugify(input.guestName),
    maxGuests: input.maxGuests,
    rsvpStatus: 'pending',
    attendingCount: 0,
    note: '',
    opened: false,
    wished: false,
    otp,
  }
  const inviteRef = doc(db, 'invites', id)
  const codeRef = doc(db, 'inviteCodes', otp)
  await runTransaction(db, async (transaction) => {
    const codeSnap = await transaction.get(codeRef)
    if (codeSnap.exists()) throw new Error('Invitation code already exists.')
    transaction.set(inviteRef, {
      ...invite,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    transaction.set(codeRef, {
      inviteId: id,
      createdAt: serverTimestamp(),
    })
  })
  return { id, ...invite }
}

export function watchAllInvites(onChange: (invites: Invite[]) => void, onError: () => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, 'invites'), orderBy('createdAt', 'desc')),
    (snapshot) => {
      onChange(snapshot.docs.map((item) => asInvite(item.id, item.data())))
    },
    () => onError(),
  )
}

export function watchAllWishes(onChange: (wishes: Wish[]) => void, onError: () => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, 'wishes'), orderBy('createdAt', 'desc')),
    (snapshot) => {
      onChange(snapshot.docs.map((item) => asWish(item.id, item.data())))
    },
    () => onError(),
  )
}

export async function setWishHidden(wishId: string, hidden: boolean) {
  await updateDoc(doc(db, 'wishes', wishId), { hidden })
}

export async function removeInvite(inviteId: string) {
  const inviteRef = doc(db, 'invites', inviteId)
  await runTransaction(db, async (transaction) => {
    const inviteSnap = await transaction.get(inviteRef)
    if (!inviteSnap.exists()) return
    const otp = inviteSnap.data().otp
    const codeRef = isInviteOtp(otp) ? doc(db, 'inviteCodes', otp) : null
    const codeSnap = codeRef ? await transaction.get(codeRef) : null
    transaction.delete(inviteRef)
    if (codeRef && codeSnap?.exists() && codeSnap.data().inviteId === inviteId) {
      transaction.delete(codeRef)
    }
  })
}

export async function removeWish(wishId: string, inviteId = wishId) {
  const wishRef = doc(db, 'wishes', wishId)
  const inviteRef = inviteId.length === 12 ? doc(db, 'invites', inviteId) : null

  await runTransaction(db, async (transaction) => {
    const wishSnap = await transaction.get(wishRef)
    const inviteSnap = inviteRef ? await transaction.get(inviteRef) : null
    if (wishSnap.exists()) transaction.delete(wishRef)
    if (inviteRef && inviteSnap?.exists() && inviteSnap.data().wished === true) {
      transaction.update(inviteRef, {
        wished: false,
        updatedAt: serverTimestamp(),
      })
    }
  })
}
