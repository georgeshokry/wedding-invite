<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import type { Unsubscribe } from 'firebase/firestore'
import { onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, type User } from 'firebase/auth'
import AdminAccountsCard from '../components/AdminAccountsCard.vue'
import AdminDeskCard from '../components/AdminDeskCard.vue'
import AdminInvitesCard from '../components/AdminInvitesCard.vue'
import AdminPhotosCard from '../components/AdminPhotosCard.vue'
import AdminWishesCard from '../components/AdminWishesCard.vue'
import ConfirmDeleteCard from '../components/ConfirmDeleteCard.vue'
import TopBar from '../components/TopBar.vue'
import { useLocale } from '../composables/useLocale'
import {
  addAdminAccount,
  isOwnerEmail,
  removeAdminAccount,
  userIsAdmin,
  watchAdminAccounts,
  type AdminAccount,
} from '../lib/admins'
import { wedding } from '../config/wedding'
import { auth, googleProvider } from '../lib/firebase'
import { setInvitationAvailable } from '../lib/invitationPresence'
import {
  compressWeddingPhoto,
  defaultWeddingPhoto,
  fetchWeddingPhoto,
  loadWeddingPhoto,
  saveWeddingPhoto,
  type WeddingPhotoKind,
} from '../lib/photos'
import {
  defaultWeddingDetails,
  detailsToForm,
  fetchWeddingDetails,
  formToStartsAt,
  normalizeMapsUrl,
  saveWeddingDetails,
} from '../lib/settings'
import {
  createInvite,
  ensureInviteOtp,
  inviteShareText,
  removeInvite,
  updateInvite,
  removeWish,
  setWishHidden,
  watchAllInvites,
  watchAllWishes,
  type GuestGender,
  type Invite,
  type Wish,
} from '../lib/invites'

const { locale, tx } = useLocale()
const user = ref<User | null>(null)
const admin = ref(false)
const ready = ref(false)
const error = ref('')
const admins = ref<AdminAccount[]>([{ email: wedding.adminEmail, owner: true }])
const adminsLoading = ref(false)
const adminBusy = ref(false)
const adminStatus = ref('')
const accountsCard = ref<{ clearEmail: () => void } | null>(null)
const copiedId = ref('')
const copiedOtpId = ref('')
const copyingOtpId = ref('')
const otpQueue = new Set<string>()
const invites = ref<Invite[]>([])
const wishes = ref<Wish[]>([])
const form = reactive({
  guestName: '',
  guestNameAr: '',
  gender: '' as GuestGender | '',
})
const detailsForm = reactive(detailsToForm(defaultWeddingDetails()))
const detailsStatus = ref('')
const handsPhoto = ref(defaultWeddingPhoto('hands'))
const couplePhoto = ref(defaultWeddingPhoto('couple'))
const pendingPhotos = reactive({
  hands: '',
  couple: '',
})
const savingPhoto = ref<WeddingPhotoKind | ''>('')
const photoStatus = ref('')
const pendingDelete = ref<{ kind: 'invite' | 'wish'; id: string; label: string } | null>(null)
const signingIn = ref(false)
const signingOut = ref(false)
const savingDetails = ref(false)
const creatingInvite = ref(false)
const savingInviteId = ref('')
const savedInviteId = ref('')
const invitesCard = ref<{ finishEdit: (inviteId: string) => void } | null>(null)
const detailsLoading = ref(false)
const listsLoading = ref(false)
const copyingId = ref('')
const wishBusyId = ref('')
const deleting = ref(false)

let stopAuth: (() => void) | undefined
let stopInvites: Unsubscribe | undefined
let stopWishes: Unsubscribe | undefined
let stopAdmins: Unsubscribe | undefined
let authCheck = 0
let keepUnauthorized = false

function stopLiveLists() {
  stopInvites?.()
  stopWishes?.()
  stopAdmins?.()
  stopInvites = undefined
  stopWishes = undefined
  stopAdmins = undefined
}

function resetAdminData() {
  stopLiveLists()
  listsLoading.value = false
  detailsLoading.value = false
  adminsLoading.value = false
  invites.value = []
  wishes.value = []
  admins.value = [{ email: wedding.adminEmail, owner: true }]
}

function startAdminAccounts() {
  stopAdmins?.()
  adminsLoading.value = true
  stopAdmins = watchAdminAccounts(
    (next) => {
      admins.value = next
      adminsLoading.value = false
    },
    () => {
      error.value = tx('error')
      adminsLoading.value = false
    },
  )
}

function startLiveLists() {
  stopLiveLists()
  listsLoading.value = true
  let invitesSeen = false
  let wishesSeen = false
  const settle = () => {
    if (invitesSeen && wishesSeen) listsLoading.value = false
  }
  stopInvites = watchAllInvites(
    (next) => {
      invites.value = next
      invitesSeen = true
      settle()
      void fillMissingOtps(next)
    },
    () => {
      error.value = tx('error')
      invitesSeen = true
      settle()
    },
  )
  stopWishes = watchAllWishes(
    (next) => {
      wishes.value = next
      wishesSeen = true
      settle()
    },
    () => {
      error.value = tx('error')
      wishesSeen = true
      settle()
    },
  )
}

async function loadDetails(check: number) {
  if (!admin.value || check !== authCheck) return
  detailsLoading.value = true
  try {
    const details = detailsToForm(await fetchWeddingDetails())
    const hands = await loadWeddingPhoto('hands', await fetchWeddingPhoto('hands'))
    const couple = await loadWeddingPhoto('couple', await fetchWeddingPhoto('couple'))
    if (!admin.value || check !== authCheck) return
    Object.assign(detailsForm, details)
    handsPhoto.value = hands
    couplePhoto.value = couple
    pendingPhotos.hands = ''
    pendingPhotos.couple = ''
  } finally {
    if (check === authCheck) detailsLoading.value = false
  }
}

async function choosePhoto(kind: WeddingPhotoKind, file: File) {
  error.value = ''
  photoStatus.value = ''
  try {
    const src = await compressWeddingPhoto(file)
    pendingPhotos[kind] = src
    if (kind === 'hands') handsPhoto.value = src
    else couplePhoto.value = src
  } catch (caught) {
    photoStatus.value = caught instanceof Error && caught.message === 'large' ? tx('photoTooLarge') : tx('photoInvalid')
  }
}

async function savePhoto(kind: WeddingPhotoKind) {
  if (savingPhoto.value) return
  const src = pendingPhotos[kind]
  if (!src) {
    photoStatus.value = tx('photoInvalid')
    return
  }
  error.value = ''
  photoStatus.value = ''
  savingPhoto.value = kind
  try {
    await saveWeddingPhoto(kind, src)
    pendingPhotos[kind] = ''
    photoStatus.value = tx('photoSaved')
  } catch {
    error.value = tx('error')
  } finally {
    savingPhoto.value = ''
  }
}

async function signIn(action: () => Promise<unknown>) {
  error.value = ''
  signingIn.value = true
  try {
    await action()
  } catch {
    error.value = tx('error')
  } finally {
    signingIn.value = false
  }
}

function login() {
  return signIn(() => signInWithPopup(auth, googleProvider))
}

function loginEmail(payload: { email: string; password: string }) {
  return signIn(() => signInWithEmailAndPassword(auth, payload.email.trim(), payload.password))
}

async function submitAdmin(email: string) {
  if (adminBusy.value || !isOwnerEmail(user.value?.email)) return
  error.value = ''
  adminStatus.value = ''
  adminBusy.value = true
  try {
    await addAdminAccount(email)
    accountsCard.value?.clearEmail()
    adminStatus.value = tx('adminAdded')
  } catch {
    error.value = tx('error')
  } finally {
    adminBusy.value = false
  }
}

async function deleteAdmin(email: string) {
  if (adminBusy.value || !isOwnerEmail(user.value?.email)) return
  error.value = ''
  adminStatus.value = ''
  adminBusy.value = true
  try {
    await removeAdminAccount(email)
    adminStatus.value = tx('adminRemoved')
  } catch {
    error.value = tx('error')
  } finally {
    adminBusy.value = false
  }
}

async function logout() {
  signingOut.value = true
  try {
    await signOut(auth)
  } catch {
    error.value = tx('error')
  } finally {
    signingOut.value = false
  }
}

async function submitDetails() {
  if (savingDetails.value) return
  error.value = ''
  detailsStatus.value = ''
  savingDetails.value = true
  try {
    const mapsUrl = normalizeMapsUrl(detailsForm.mapsUrl)
    if (mapsUrl === null) {
      error.value = tx('mapsUrlInvalid')
      return
    }
    detailsForm.mapsUrl = mapsUrl
    await saveWeddingDetails({
      startsAt: formToStartsAt(detailsForm.date, detailsForm.time),
      venueEn: detailsForm.venueEn,
      venueAr: detailsForm.venueAr,
      addressEn: detailsForm.addressEn,
      addressAr: detailsForm.addressAr,
      mapsUrl,
    })
    detailsStatus.value = tx('detailsSaved')
  } catch {
    error.value = tx('error')
  } finally {
    savingDetails.value = false
  }
}

async function submitInvite() {
  if (creatingInvite.value) return
  error.value = ''
  try {
    if (form.gender !== 'male' && form.gender !== 'female') return
    creatingInvite.value = true
    await createInvite({
      guestName: form.guestName,
      guestNameAr: form.guestNameAr,
      gender: form.gender,
      maxGuests: 1,
    })
    form.guestName = ''
    form.guestNameAr = ''
    form.gender = ''
  } catch {
    error.value = tx('error')
  } finally {
    creatingInvite.value = false
  }
}

async function saveInvite(
  invite: Invite,
  payload: { guestName: string; guestNameAr: string; gender: GuestGender },
) {
  if (savingInviteId.value) return
  error.value = ''
  savedInviteId.value = ''
  savingInviteId.value = invite.id
  try {
    await updateInvite(invite, payload)
    invitesCard.value?.finishEdit(invite.id)
    savedInviteId.value = invite.id
  } catch {
    error.value = tx('error')
  } finally {
    savingInviteId.value = ''
  }
}

async function copyLink(invite: Invite) {
  copyingId.value = invite.id
  try {
    await navigator.clipboard.writeText(inviteShareText(invite, locale.value))
    copiedId.value = invite.id
  } catch {
    error.value = tx('error')
  } finally {
    copyingId.value = ''
  }
}

async function copyOtp(invite: Invite) {
  if (!invite.otp) return
  copyingOtpId.value = invite.id
  try {
    await navigator.clipboard.writeText(invite.otp)
    copiedOtpId.value = invite.id
  } catch {
    error.value = tx('error')
  } finally {
    copyingOtpId.value = ''
  }
}

async function fillMissingOtps(next: Invite[]) {
  const pending = next.filter((invite) => !otpQueue.has(invite.id))
  for (const invite of pending) {
    otpQueue.add(invite.id)
    try {
      await ensureInviteOtp(invite.id)
    } catch {
      error.value = tx('error')
    } finally {
      otpQueue.delete(invite.id)
    }
  }
}

function askDeleteInvite(invite: Invite) {
  pendingDelete.value = { kind: 'invite', id: invite.id, label: invite.guestName }
}

function askDeleteWish(wish: Wish) {
  pendingDelete.value = { kind: 'wish', id: wish.id, label: wish.guestName }
}

function cancelDelete() {
  if (deleting.value) return
  pendingDelete.value = null
}

async function confirmDelete() {
  const pending = pendingDelete.value
  if (!pending || deleting.value) return
  deleting.value = true
  try {
    if (pending.kind === 'invite') await removeInvite(pending.id)
    else {
      const wish = wishes.value.find((item) => item.id === pending.id)
      await removeWish(pending.id, wish?.inviteId || pending.id)
    }
    pendingDelete.value = null
  } catch {
    error.value = tx('error')
  } finally {
    deleting.value = false
  }
}

async function toggleWish(wish: Wish) {
  if (wishBusyId.value) return
  wishBusyId.value = wish.id
  try {
    await setWishHidden(wish.id, !wish.hidden)
  } catch {
    error.value = tx('error')
  } finally {
    wishBusyId.value = ''
  }
}

onMounted(() => {
  setInvitationAvailable(false)
  stopAuth = onAuthStateChanged(auth, async (next) => {
    const check = ++authCheck
    ready.value = false
    admin.value = false
    if (!keepUnauthorized) error.value = ''
    keepUnauthorized = false
    if (!next) {
      user.value = null
      ready.value = true
      resetAdminData()
      return
    }

    let allowed = false
    try {
      allowed = await userIsAdmin(next)
    } catch {
      allowed = false
    }
    if (check !== authCheck) return

    if (!allowed) {
      user.value = null
      error.value = tx('unauthorized')
      keepUnauthorized = true
      resetAdminData()
      ready.value = true
      try {
        await signOut(auth)
      } catch {
        error.value = tx('unauthorized')
      }
      return
    }

    user.value = next
    admin.value = true
    ready.value = true
    startLiveLists()
    startAdminAccounts()
    try {
      await loadDetails(check)
    } catch {
      if (check === authCheck) error.value = tx('error')
    }
  })
})

onUnmounted(() => {
  stopAuth?.()
  stopLiveLists()
})
</script>

<template>
  <div class="relative z-10 min-h-svh">
    <TopBar
      show-auth
      :auth-ready="ready"
      :signed-in="Boolean(user)"
      :signing-in="signingIn"
      :signing-out="signingOut"
      @login="login"
      @logout="logout"
    />
    <main class="mx-auto max-w-5xl px-5 pb-20">
      <AdminDeskCard
        :ready="ready"
        :user="user"
        :error="error"
        :admin="admin"
        :signing-in="signingIn"
        :saving-details="savingDetails"
        :details-loading="detailsLoading"
        v-model:details-form="detailsForm"
        :details-status="detailsStatus"
        @login-email="loginEmail"
        @save-details="submitDetails"
      />

      <AdminAccountsCard
        v-if="admin"
        ref="accountsCard"
        :admins="admins"
        :loading="adminsLoading"
        :busy="adminBusy"
        :status="adminStatus"
        :owner="isOwnerEmail(user?.email)"
        @add="submitAdmin"
        @remove="deleteAdmin"
      />

      <AdminPhotosCard
        v-if="admin"
        :hands-src="handsPhoto"
        :couple-src="couplePhoto"
        :saving="savingPhoto"
        :pending-hands="Boolean(pendingPhotos.hands)"
        :pending-couple="Boolean(pendingPhotos.couple)"
        :status="photoStatus"
        @choose="choosePhoto"
        @save="savePhoto"
      />

      <AdminInvitesCard
        v-if="admin"
        ref="invitesCard"
        :invites="invites"
        :copied-id="copiedId"
        :copying-id="copyingId"
        :copied-otp-id="copiedOtpId"
        :copying-otp-id="copyingOtpId"
        :saving-id="savingInviteId"
        :saved-id="savedInviteId"
        :creating="creatingInvite"
        :loading="listsLoading"
        v-model:form="form"
        @create="submitInvite"
        @copy="copyLink"
        @copy-otp="copyOtp"
        @remove="askDeleteInvite"
        @save="saveInvite"
      />

      <AdminWishesCard
        v-if="admin"
        :wishes="wishes"
        :loading="listsLoading"
        :busy-id="wishBusyId"
        @toggle="toggleWish"
        @remove="askDeleteWish"
      />
    </main>

    <ConfirmDeleteCard
      v-if="pendingDelete"
      :kind="pendingDelete.kind"
      :label="pendingDelete.label"
      :busy="deleting"
      @cancel="cancelDelete"
      @confirm="confirmDelete"
    />
  </div>
</template>
