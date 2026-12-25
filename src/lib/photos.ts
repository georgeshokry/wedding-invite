import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, type Unsubscribe } from 'firebase/firestore'
import { wedding } from '../config/wedding'
import { db } from './firebase'

export type WeddingPhotoKind = 'hands' | 'couple'

const MAX_SRC = 850_000

export function defaultWeddingPhoto(kind: WeddingPhotoKind) {
  return kind === 'hands' ? wedding.coverPhoto.src : wedding.detailPhoto.src
}

function fallbackWeddingPhoto(kind: WeddingPhotoKind) {
  return kind === 'hands' ? wedding.coverPhoto.fallback : wedding.detailPhoto.fallback
}

function nextWeddingPhoto(kind: WeddingPhotoKind, current: string) {
  const primary = defaultWeddingPhoto(kind)
  const fallback = fallbackWeddingPhoto(kind)
  if (current !== primary && current !== fallback) return primary
  return fallback
}

export function loadWeddingPhoto(kind: WeddingPhotoKind, src: string) {
  return new Promise<string>((resolve) => {
    const image = new Image()
    image.onload = () => resolve(src)
    image.onerror = () => {
      const next = nextWeddingPhoto(kind, src)
      if (!next || next === src) {
        resolve(fallbackWeddingPhoto(kind))
        return
      }
      void loadWeddingPhoto(kind, next).then(resolve)
    }
    image.src = src
  })
}

function photoDoc(kind: WeddingPhotoKind) {
  return doc(db, 'settings', kind)
}

function readPhoto(data: Record<string, unknown> | undefined, kind: WeddingPhotoKind) {
  const src = typeof data?.src === 'string' ? data.src : ''
  return src || defaultWeddingPhoto(kind)
}

export async function fetchWeddingPhoto(kind: WeddingPhotoKind) {
  const snapshot = await getDoc(photoDoc(kind))
  if (!snapshot.exists()) return defaultWeddingPhoto(kind)
  return readPhoto(snapshot.data(), kind)
}

function watchWeddingPhoto(kind: WeddingPhotoKind, onChange: (src: string) => void, onError: () => void): Unsubscribe {
  return onSnapshot(
    photoDoc(kind),
    (snapshot) => {
      onChange(snapshot.exists() ? readPhoto(snapshot.data(), kind) : defaultWeddingPhoto(kind))
    },
    () => onError(),
  )
}

export function watchLoadedWeddingPhoto(kind: WeddingPhotoKind, onPhoto: (src: string) => void): Unsubscribe {
  let active = true
  let request = 0

  const showPhoto = (src: string) => {
    const current = ++request
    void loadWeddingPhoto(kind, src).then((loaded) => {
      if (active && current === request) onPhoto(loaded)
    })
  }

  const stop = watchWeddingPhoto(kind, showPhoto, () => {
    showPhoto(defaultWeddingPhoto(kind))
  })

  return () => {
    active = false
    stop()
  }
}

export async function saveWeddingPhoto(kind: WeddingPhotoKind, src: string) {
  await setDoc(photoDoc(kind), {
    src,
    updatedAt: serverTimestamp(),
  })
}

function loadImage(file: File) {
  return createImageBitmap(file)
}

export async function compressWeddingPhoto(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('invalid')
  }

  const bitmap = await loadImage(file)
  let edge = 1800
  let quality = 0.84
  let src = ''

  try {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('invalid')
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      src = canvas.toDataURL('image/jpeg', quality)
      if (src.length <= MAX_SRC) break
      quality = Math.max(0.55, quality - 0.08)
      edge = Math.round(edge * 0.85)
    }
  } finally {
    bitmap.close()
  }

  if (!src || src.length > MAX_SRC) throw new Error('large')
  return src
}
