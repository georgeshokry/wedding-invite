import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { wedding } from '../config/wedding'
import { db } from './firebase'

export type AdminAccount = {
  email: string
  owner: boolean
}

export function normalizeAdminEmail(value: string) {
  const email = value.trim().toLowerCase()
  return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email) && email.length <= 120 ? email : ''
}

export function isOwnerEmail(email: string | null | undefined) {
  return Boolean(email && email.trim().toLowerCase() === wedding.adminEmail)
}

function usesPassword(user: User) {
  return user.providerData.some((provider) => provider.providerId === 'password')
}

export function canUseAdminAccount(user: User | null) {
  if (!user?.email) return false
  return user.emailVerified || usesPassword(user)
}

export async function userIsAdmin(user: User | null) {
  if (!canUseAdminAccount(user) || !user?.email) return false
  const email = normalizeAdminEmail(user.email)
  if (!email) return false
  if (isOwnerEmail(email)) return true
  const snapshot = await getDoc(doc(db, 'admins', email))
  return snapshot.exists()
}

export function watchAdminAccounts(onChange: (admins: AdminAccount[]) => void, onError: () => void): Unsubscribe {
  return onSnapshot(
    query(collection(db, 'admins'), orderBy('email')),
    (snapshot) => {
      const extras = snapshot.docs
        .map((item) => normalizeAdminEmail(String(item.data().email || item.id)))
        .filter((email) => email && !isOwnerEmail(email))
        .map((email) => ({ email, owner: false }))
      onChange([{ email: wedding.adminEmail, owner: true }, ...extras])
    },
    () => onError(),
  )
}

export async function addAdminAccount(emailValue: string) {
  const email = normalizeAdminEmail(emailValue)
  if (!email || isOwnerEmail(email)) throw new Error('invalid')
  await setDoc(doc(db, 'admins', email), {
    email,
    createdAt: serverTimestamp(),
  })
}

export async function removeAdminAccount(emailValue: string) {
  const email = normalizeAdminEmail(emailValue)
  if (!email || isOwnerEmail(email)) throw new Error('invalid')
  await deleteDoc(doc(db, 'admins', email))
}
