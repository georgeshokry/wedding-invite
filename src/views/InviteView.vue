<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Unsubscribe } from 'firebase/firestore'
import ConfirmDeleteCard from '../components/ConfirmDeleteCard.vue'
import CountdownCard from '../components/CountdownCard.vue'
import EnvelopeCard from '../components/EnvelopeCard.vue'
import EventDetailsCard from '../components/EventDetailsCard.vue'
import InvitationCard from '../components/InvitationCard.vue'
import MissingInviteCard from '../components/MissingInviteCard.vue'
import InviteButtonBurst from '../components/InviteButtonBurst.vue'
import InviteControls from '../components/InviteControls.vue'
import InviteOtpCard from '../components/InviteOtpCard.vue'
import RingLoader from '../components/RingLoader.vue'
import RsvpCard from '../components/RsvpCard.vue'
import ScrollHint from '../components/ScrollHint.vue'
import WishesCard from '../components/WishesCard.vue'
import { useLocale } from '../composables/useLocale'
import type { CopyKey } from '../i18n'
import { setInvitationAvailable } from '../lib/invitationPresence'
import { isInviteUnlocked, previewInviteOtp, rememberInviteUnlock } from '../lib/inviteAccess'
import { playPaperRustle } from '../lib/music'
import {
  addWish,
  fetchInvite,
  fetchInviteIdByOtp,
  guestHasWish,
  guestOwnWishVisible,
  markInviteOpened,
  removeOwnWish,
  isInviteOtp,
  normalizeInviteOtp,
  saveRsvp,
  watchInvite,
  watchPublicWishes,
  WishAlreadySubmittedError,
  type Invite,
  type Wish,
} from '../lib/invites'
import { defaultWeddingPhoto, watchLoadedWeddingPhoto } from '../lib/photos'
import {
  defaultWeddingDetails,
  fetchWeddingDetails,
} from '../lib/settings'

const route = useRoute()
const router = useRouter()
const { locale, tx } = useLocale()

const loading = ref(true)
const needsOtp = ref(false)
const otpBusy = ref(false)
const otpInvalid = ref(false)
const otpFailed = ref(false)
const missing = ref(false)
const opened = ref(false)
const sealing = ref(false)
const invite = ref<Invite | null>(null)
const details = ref(defaultWeddingDetails())
const couplePhoto = ref(defaultWeddingPhoto('couple'))
const wishes = ref<Wish[]>([])
const status = ref('')
const rsvpBusy = ref(false)
const wishBusy = ref(false)
const wishDeleting = ref(false)
const wishDeleteOpen = ref(false)
const wishStatus = ref<CopyKey | ''>('')
const wishSaved = ref(0)
const wishLocked = ref(false)
const ownWishVisible = ref(false)
const canRewriteWish = computed(() => wishLocked.value && ownWishVisible.value)
let loadActive = true
let stopWishes: Unsubscribe | undefined
let stopCouplePhoto: Unsubscribe | undefined
let stopInvite: Unsubscribe | undefined

const guestLabel = computed(() => {
  if (!invite.value) return ''
  if (locale.value === 'ar' && invite.value.guestNameAr) return invite.value.guestNameAr
  return invite.value.guestName
})

const dearLabel = computed(() => {
  if (locale.value === 'ar' && invite.value?.gender === 'female') return tx('dearFemale')
  if (locale.value === 'ar' && invite.value?.gender === 'male') return tx('dearMale')
  return tx('dear')
})

function stopWishWatch() {
  stopWishes?.()
  stopWishes = undefined
}

function stopInviteWatch() {
  stopInvite?.()
  stopInvite = undefined
}

function closeGuestInvitation() {
  invite.value = null
  missing.value = true
  needsOtp.value = false
  opened.value = false
  sealing.value = false
  wishDeleteOpen.value = false
  wishes.value = []
  status.value = ''
  stopInviteWatch()
  stopWishWatch()
  stopPhotoWatch()
  setInvitationAvailable(false)
}

function startInviteWatch(inviteId: string) {
  stopInviteWatch()
  stopInvite = watchInvite(
    inviteId,
    (next) => {
      if (!loadActive) return
      if (!next) {
        closeGuestInvitation()
        return
      }
      invite.value = next
      if (next.rsvpStatus !== 'pending') opened.value = true
    },
    () => {
      if (loadActive) closeGuestInvitation()
    },
  )
}

function stopPhotoWatch() {
  stopCouplePhoto?.()
  stopCouplePhoto = undefined
}

function startPhotoWatch() {
  stopPhotoWatch()
  stopCouplePhoto = watchLoadedWeddingPhoto('couple', (src) => {
    couplePhoto.value = src
  })
}

async function load() {
  loading.value = true
  needsOtp.value = false
  otpInvalid.value = false
  otpFailed.value = false
  missing.value = false
  invite.value = null
  wishLocked.value = false
  ownWishVisible.value = false
  wishDeleteOpen.value = false
  wishStatus.value = ''
  wishes.value = []
  stopInviteWatch()
  stopWishWatch()
  stopPhotoWatch()
  couplePhoto.value = defaultWeddingPhoto('couple')
  setInvitationAvailable(false)
  const inviteId = String(route.params.inviteId || '')
  try {
    if (import.meta.env.DEV && inviteId === 'previewguest') {
      if (!isInviteUnlocked(inviteId)) {
        needsOtp.value = true
        return
      }
      invite.value = {
        id: 'previewguest',
        guestName: 'Ahmed Hassan',
        guestNameAr: 'أحمد حسن',
        gender: 'male',
        slug: 'ahmed-hassan',
        maxGuests: 1,
        rsvpStatus: 'pending',
        attendingCount: 0,
        note: '',
        opened: false,
        wished: false,
        otp: '',
      }
      try {
        details.value = await fetchWeddingDetails()
      } catch {
        details.value = defaultWeddingDetails()
      }
      if (loadActive) {
        setInvitationAvailable(true)
        startPhotoWatch()
      }
      return
    }
    const found = await fetchInvite(inviteId)
    if (!loadActive) return
    if (!found) {
      missing.value = true
      return
    }
    if (isInviteOtp(found.otp) && !isInviteUnlocked(inviteId)) {
      needsOtp.value = true
      return
    }
    try {
      details.value = await fetchWeddingDetails()
    } catch {
      details.value = defaultWeddingDetails()
    }
    if (!loadActive) return
    invite.value = found
    if (found.rsvpStatus !== 'pending') opened.value = true
    setInvitationAvailable(true)
    startPhotoWatch()
    if (route.path !== `/invite/${found.id}`) {
      await router.replace(`/invite/${found.id}`)
    }
    try {
      wishLocked.value = await guestHasWish(found)
    } catch {
      wishLocked.value = found.wished
    }
    if (!loadActive) return
    if (wishLocked.value) {
      ownWishVisible.value = await guestOwnWishVisible(found.id)
      if (!ownWishVisible.value) wishStatus.value = 'wishAlready'
    }
    stopWishes = watchPublicWishes(
      (next) => {
        wishes.value = next
        ownWishVisible.value = next.some((item) => item.id === found.id && item.inviteId === found.id)
      },
      () => {
        wishStatus.value = 'error'
      },
    )
    startInviteWatch(found.id)
  } catch {
    if (loadActive) missing.value = true
  } finally {
    if (loadActive) loading.value = false
  }
}

async function unlockInvitation(value: string) {
  if (otpBusy.value) return
  otpInvalid.value = false
  otpFailed.value = false
  const code = normalizeInviteOtp(value)
  const inviteId = String(route.params.inviteId || '')
  if (!code) {
    otpInvalid.value = true
    return
  }
  otpBusy.value = true
  try {
    if (import.meta.env.DEV && inviteId === 'previewguest') {
      if (code !== previewInviteOtp) {
        otpInvalid.value = true
        return
      }
      rememberInviteUnlock(inviteId)
      await load()
      return
    }
    const matchedId = await fetchInviteIdByOtp(code)
    if (matchedId !== inviteId) {
      otpInvalid.value = true
      return
    }
    rememberInviteUnlock(inviteId)
    await load()
  } catch {
    otpFailed.value = true
  } finally {
    otpBusy.value = false
  }
}

async function openInvitation() {
  if (!invite.value || sealing.value) return
  sealing.value = true
  playPaperRustle()
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.setTimeout(() => {
    opened.value = true
    sealing.value = false
  }, reduceMotion ? 120 : 6000)
  if (invite.value.id === 'previewguest') return
  try {
    await markInviteOpened(invite.value.id)
  } catch {
    // Opening animation should still continue if the open marker fails.
  }
}

async function submitRsvp(payload: { rsvpStatus: 'attending' | 'declined'; note: string }) {
  if (!invite.value || rsvpBusy.value) return
  status.value = ''
  rsvpBusy.value = true
  try {
    await saveRsvp(invite.value.id, {
      rsvpStatus: payload.rsvpStatus,
      attendingCount: payload.rsvpStatus === 'declined' ? 0 : 1,
      note: payload.note,
    })
    invite.value.rsvpStatus = payload.rsvpStatus
    invite.value.note = payload.note.trim()
    status.value = tx('rsvpSaved')
  } catch {
    status.value = tx('error')
  } finally {
    rsvpBusy.value = false
  }
}

async function submitWish(message: string) {
  if (!invite.value || !message.trim() || wishBusy.value) return
  if (wishLocked.value && !canRewriteWish.value) return
  wishStatus.value = ''
  wishBusy.value = true
  if (invite.value.id === 'previewguest') {
    wishes.value = [{
      id: 'previewguest',
      inviteId: 'previewguest',
      guestName: invite.value.guestName,
      message: message.trim(),
      hidden: false,
    }, ...wishes.value.filter((item) => item.inviteId !== 'previewguest')]
    invite.value.wished = true
    wishLocked.value = true
    ownWishVisible.value = true
    wishSaved.value += 1
    wishStatus.value = 'wishSaved'
    wishBusy.value = false
    return
  }
  try {
    if (wishLocked.value) {
      await removeOwnWish(invite.value)
      invite.value.wished = false
      wishes.value = wishes.value.filter((item) => item.inviteId !== invite.value?.id)
      wishLocked.value = false
      ownWishVisible.value = false
    }
    await addWish(invite.value, message)
    invite.value.wished = true
    wishLocked.value = true
    ownWishVisible.value = true
    wishSaved.value += 1
    wishStatus.value = 'wishSaved'
  } catch (error) {
    if (error instanceof WishAlreadySubmittedError) {
      wishLocked.value = true
      ownWishVisible.value = await guestOwnWishVisible(invite.value.id)
      wishStatus.value = ownWishVisible.value ? '' : 'wishAlready'
      return
    }
    wishStatus.value = 'error'
  } finally {
    wishBusy.value = false
  }
}

function askDeleteWish() {
  if (!invite.value || !wishLocked.value || wishDeleting.value) return
  wishDeleteOpen.value = true
}

function cancelDeleteWish() {
  if (wishDeleting.value) return
  wishDeleteOpen.value = false
}

async function confirmDeleteWish() {
  if (!invite.value || wishDeleting.value) return
  wishDeleting.value = true
  wishStatus.value = ''
  if (invite.value.id === 'previewguest') {
    wishes.value = wishes.value.filter((item) => item.inviteId !== invite.value?.id)
    invite.value.wished = false
    wishLocked.value = false
    ownWishVisible.value = false
    wishDeleteOpen.value = false
    wishStatus.value = 'wishDeleted'
    wishDeleting.value = false
    return
  }
  try {
    await removeOwnWish(invite.value)
    invite.value.wished = false
    wishes.value = wishes.value.filter((item) => item.inviteId !== invite.value?.id)
    wishLocked.value = false
    ownWishVisible.value = false
    wishDeleteOpen.value = false
    wishStatus.value = 'wishDeleted'
  } catch {
    wishStatus.value = 'error'
    wishDeleteOpen.value = false
  } finally {
    wishDeleting.value = false
  }
}

onMounted(() => {
  void load()
})

watch(
  () => route.params.inviteId,
  () => {
    opened.value = false
    sealing.value = false
    needsOtp.value = false
    void load()
  },
)

onUnmounted(() => {
  loadActive = false
  stopInviteWatch()
  stopWishWatch()
  stopPhotoWatch()
  setInvitationAvailable(false)
})
</script>

<template>
  <div class="relative z-10 min-h-svh">
    <InviteButtonBurst />
    <InviteControls />
    <ScrollHint v-if="invite && opened" />
    <main class="mx-auto max-w-3xl">
      <div v-if="loading" class="flex min-h-svh items-center justify-center">
        <RingLoader tone="dark" />
      </div>

      <div v-else-if="needsOtp" class="flex min-h-svh items-center justify-center px-4 py-10">
        <InviteOtpCard :busy="otpBusy" :invalid="otpInvalid" :failed="otpFailed" @submit="unlockInvitation" />
      </div>

      <div v-else-if="missing" class="px-4 pb-24 pt-8 sm:px-6">
        <MissingInviteCard />
      </div>

      <section v-else-if="invite && !opened" class="flex min-h-svh items-center justify-center px-3 py-5">
        <EnvelopeCard :guest-name="guestLabel" :opening="sealing" @open="openInvitation" />
      </section>

      <div v-else-if="invite" class="space-y-5 px-4 pt-[32vh] pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:space-y-6 sm:px-6 sm:pt-[40vh]">
        <InvitationCard :dear-label="dearLabel" :guest-label="guestLabel" />
        <CountdownCard :starts-at="details.startsAt" />
        <EventDetailsCard :details="details" :photo-src="couplePhoto" />
        <RsvpCard :invite="invite" :status="status" :busy="rsvpBusy" @submit="submitRsvp" />
        <WishesCard
          :wishes="wishes"
          :own-invite-id="invite.id"
          :status="wishStatus"
          :saved="wishSaved"
          :locked="wishLocked"
          :can-rewrite="canRewriteWish"
          :busy="wishBusy"
          :deleting="wishDeleting"
          @submit="submitWish"
          @remove="askDeleteWish"
        />
      </div>
    </main>
    <ConfirmDeleteCard
      v-if="wishDeleteOpen && invite"
      kind="ownWish"
      :label="guestLabel"
      :busy="wishDeleting"
      @cancel="cancelDeleteWish"
      @confirm="confirmDeleteWish"
    />
  </div>
</template>
