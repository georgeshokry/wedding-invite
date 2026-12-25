type MusicListener = (state: { playing: boolean; muted: boolean }) => void

const tracks = ['/music/beautiful-wedding.mp3', '/music/leberch-wedding.mp3']

let audio: HTMLAudioElement | null = null
let trackIndex = 0
let playing = false
let muted = false
let enabled = true
let unlockArmed = false
let switching = false
const listeners = new Set<MusicListener>()

function emit() {
  const state = { playing, muted }
  listeners.forEach((listener) => listener(state))
}

function trackUrl(index: number) {
  return tracks[index] ?? tracks[0]
}

function ensureAudio() {
  if (!audio) {
    audio = new Audio(trackUrl(trackIndex))
    audio.loop = false
    audio.preload = 'auto'
    audio.volume = 0.55
    audio.hidden = true
    audio.setAttribute('aria-hidden', 'true')
    document.body.appendChild(audio)
    audio.addEventListener('play', () => {
      playing = true
      emit()
    })
    audio.addEventListener('pause', () => {
      if (switching) return
      playing = false
      emit()
    })
    audio.addEventListener('ended', () => {
      if (muted || !enabled) return
      void playTrack((trackIndex + 1) % tracks.length)
    })
  }
  return audio
}

async function playTrack(index: number) {
  const track = ensureAudio()
  trackIndex = index
  const nextUrl = trackUrl(trackIndex)
  if (!track.src.endsWith(nextUrl)) {
    switching = true
    track.src = nextUrl
  }
  track.muted = false
  try {
    await track.play()
    playing = true
    emit()
    return true
  } catch {
    playing = false
    emit()
    armUnlock()
    return false
  } finally {
    switching = false
  }
}

function armUnlock() {
  if (unlockArmed || typeof window === 'undefined') return
  unlockArmed = true
  const unlock = () => {
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    unlockArmed = false
    if (!muted && enabled) void startMusic()
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}

export function getMusicState() {
  return { playing, muted }
}

export function subscribeMusic(listener: MusicListener) {
  listeners.add(listener)
  listener({ playing, muted })
  return () => listeners.delete(listener)
}

export function setMusicEnabled(next: boolean) {
  enabled = next
  if (!enabled) {
    if (audio) audio.pause()
    playing = false
    emit()
  }
}

export async function startMusic() {
  if (muted || !enabled) return false
  return playTrack(trackIndex)
}

export function muteMusic() {
  muted = true
  playing = false
  if (audio) audio.pause()
  emit()
}

export async function unmuteMusic() {
  muted = false
  emit()
  return startMusic()
}

export async function toggleMute() {
  if (muted || !playing) {
    await unmuteMusic()
    return getMusicState()
  }
  muteMusic()
  return getMusicState()
}

let rustle: HTMLAudioElement | null = null

export function playPaperRustle() {
  if (muted || typeof window === 'undefined') return
  if (!rustle) {
    rustle = new Audio('/sounds/paper-rustle.mp3')
    rustle.preload = 'auto'
    rustle.volume = 0.72
  }
  rustle.pause()
  rustle.currentTime = 0
  void rustle.play().catch(() => {
    // The envelope still opens if the browser blocks the sound.
  })
}

export async function startMusicByDefault() {
  if (!enabled) return false
  muted = false
  const started = await startMusic()
  if (!started) armUnlock()
  return started
}
