<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import AdminIcon from './AdminIcon.vue'
import RingLoader from './RingLoader.vue'
import { invitePath, inviteShareText, inviteUrl, type GuestGender, type Invite } from '../lib/invites'
import { useLocale } from '../composables/useLocale'

const props = defineProps<{
  invites: Invite[]
  copiedId: string
  copyingId: string
  copiedOtpId: string
  copyingOtpId: string
  savingId: string
  savedId: string
  creating: boolean
  loading: boolean
}>()

const form = defineModel<{
  guestName: string
  guestNameAr: string
  gender: GuestGender | ''
  requireOtp: boolean
}>('form', { required: true })

const statusCounts = computed(() => ({
  pending: props.invites.filter((invite) => invite.rsvpStatus === 'pending').length,
  attending: props.invites.filter((invite) => invite.rsvpStatus === 'attending').length,
  declined: props.invites.filter((invite) => invite.rsvpStatus === 'declined').length,
}))

const emit = defineEmits<{
  copy: [invite: Invite]
  copyOtp: [invite: Invite]
  remove: [invite: Invite]
  create: []
  save: [invite: Invite, payload: {
    guestName: string
    guestNameAr: string
    gender: GuestGender
  }]
}>()

const { locale, tx } = useLocale()
const editingId = ref('')

function statusLabel(invite: Invite) {
  if (invite.rsvpStatus === 'attending') return tx('attendingShort')
  if (invite.rsvpStatus === 'declined') return tx('declinedShort')
  return tx('pending')
}

function statusClass(invite: Invite) {
  if (invite.rsvpStatus === 'attending') return 'bg-[#e7f0e4] text-[#2f5a34]'
  if (invite.rsvpStatus === 'declined') return 'bg-[#f6e4e1] text-[#7a3030]'
  return 'bg-[#f4ead7] text-[#7a5a28]'
}

const draft = reactive({
  guestName: '',
  guestNameAr: '',
  gender: '' as GuestGender | '',
})

function startEdit(invite: Invite) {
  editingId.value = invite.id
  draft.guestName = invite.guestName
  draft.guestNameAr = invite.guestNameAr
  draft.gender = invite.gender
}

function cancelEdit() {
  editingId.value = ''
}

function submitEdit(invite: Invite) {
  if (draft.gender !== 'male' && draft.gender !== 'female') return
  emit('save', invite, {
    guestName: draft.guestName,
    guestNameAr: draft.guestNameAr,
    gender: draft.gender,
  })
}

function finishEdit(inviteId: string) {
  if (editingId.value === inviteId) editingId.value = ''
}

defineExpose({ finishEdit })
</script>

<template>
  <section class="paper mt-6 rounded-[2rem] px-4 py-8 sm:px-6">
    <h2 class="flex items-center gap-3 font-display text-3xl">
      <AdminIcon name="envelope" class="h-7 w-7 shrink-0 text-[#9a7340]" />
      {{ tx('invites') }}
    </h2>
    <form class="mt-6 grid gap-4 sm:grid-cols-2" @submit.prevent="emit('create')">
      <label class="block">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="user" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('guestName') }}
        </span>
        <input v-model="form.guestName" required maxlength="80" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="user" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('guestNameAr') }}
        </span>
        <input v-model="form.guestNameAr" maxlength="80" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <fieldset class="block">
        <legend class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="users" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('gender') }}
        </legend>
        <div class="mt-2 grid grid-cols-2 gap-3">
          <label class="flex items-center gap-2 rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3">
            <input v-model="form.gender" required type="radio" name="new-invite-gender" value="male" />
            <AdminIcon name="male" class="h-4 w-4 text-[#9a7340]" />
            {{ tx('male') }}
          </label>
          <label class="flex items-center gap-2 rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3">
            <input v-model="form.gender" required type="radio" name="new-invite-gender" value="female" />
            <AdminIcon name="female" class="h-4 w-4 text-[#9a7340]" />
            {{ tx('female') }}
          </label>
        </div>
      </fieldset>
      <label class="flex items-center gap-2 rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3 sm:col-span-2">
        <input v-model="form.requireOtp" type="checkbox" />
        <AdminIcon name="lock" class="h-4 w-4 text-[#9a7340]" />
        {{ tx('requireOtp') }}
      </label>
      <div class="flex items-end sm:col-span-2">
        <button class="btn btn-primary min-h-12 w-full px-5 py-3" type="submit" :disabled="creating" :aria-busy="creating">
          <RingLoader v-if="creating" size="sm" tone="light" />
          <template v-else>
            <AdminIcon name="plus" class="h-4 w-4" />
            <span>{{ tx('createInvite') }}</span>
          </template>
        </button>
      </div>
    </form>
    <div v-if="loading" class="mt-6 flex justify-center">
      <RingLoader />
    </div>
    <p v-else-if="!invites.length" class="mt-4 text-[#5b433c]">{{ tx('noInvites') }}</p>
    <div v-if="!loading && invites.length" class="mt-5 grid gap-3 sm:grid-cols-3">
      <div class="rounded-2xl bg-[#f4ead7] px-4 py-3">
        <p class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#7a5a28] uppercase">
          <AdminIcon name="pending" class="h-4 w-4" />
          {{ tx('pending') }}
        </p>
        <p class="font-display mt-1 text-3xl text-[#7a5a28]">{{ statusCounts.pending }}</p>
      </div>
      <div class="rounded-2xl bg-[#e7f0e4] px-4 py-3">
        <p class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#2f5a34] uppercase">
          <AdminIcon name="check" class="h-4 w-4" />
          {{ tx('attendingShort') }}
        </p>
        <p class="font-display mt-1 text-3xl text-[#2f5a34]">{{ statusCounts.attending }}</p>
      </div>
      <div class="rounded-2xl bg-[#f6e4e1] px-4 py-3">
        <p class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#7a3030] uppercase">
          <AdminIcon name="cancel" class="h-4 w-4" />
          {{ tx('declinedShort') }}
        </p>
        <p class="font-display mt-1 text-3xl text-[#7a3030]">{{ statusCounts.declined }}</p>
      </div>
    </div>
    <div v-if="!loading" class="mt-5 space-y-4">
      <article v-for="invite in invites" :key="invite.id" class="rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-4">
        <form v-if="editingId === invite.id" class="grid gap-4 sm:grid-cols-2" @submit.prevent="submitEdit(invite)">
          <label class="block">
            <span class="inline-flex items-center gap-1.5 text-sm">
              <AdminIcon name="user" class="h-4 w-4 text-[#9a7340]" />
              {{ tx('guestName') }}
            </span>
            <input v-model="draft.guestName" required maxlength="80" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
          </label>
          <label class="block">
            <span class="inline-flex items-center gap-1.5 text-sm">
              <AdminIcon name="user" class="h-4 w-4 text-[#9a7340]" />
              {{ tx('guestNameAr') }}
            </span>
            <input v-model="draft.guestNameAr" maxlength="80" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
          </label>
          <fieldset class="block">
            <legend class="inline-flex items-center gap-1.5 text-sm">
              <AdminIcon name="users" class="h-4 w-4 text-[#9a7340]" />
              {{ tx('gender') }}
            </legend>
            <div class="mt-2 grid grid-cols-2 gap-3">
              <label class="flex items-center gap-2 rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3">
                <input v-model="draft.gender" required type="radio" :name="`gender-${invite.id}`" value="male" />
                <AdminIcon name="male" class="h-4 w-4 text-[#9a7340]" />
                {{ tx('male') }}
              </label>
              <label class="flex items-center gap-2 rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3">
                <input v-model="draft.gender" required type="radio" :name="`gender-${invite.id}`" value="female" />
                <AdminIcon name="female" class="h-4 w-4 text-[#9a7340]" />
                {{ tx('female') }}
              </label>
            </div>
          </fieldset>
          <div class="sm:col-span-2">
            <p class="inline-flex items-center gap-1.5 text-sm">
              <AdminIcon name="link" class="h-4 w-4 text-[#9a7340]" />
              {{ tx('inviteLink') }}
            </p>
            <div class="mt-2 flex flex-wrap items-center gap-2">
              <p class="text-sm break-all text-[#5b433c]" dir="ltr">{{ invitePath(invite) }}</p>
              <a
                class="btn btn-secondary min-h-9 px-3 py-1.5 text-sm"
                :href="inviteUrl(invite)"
                target="_blank"
                rel="noopener noreferrer"
              >
                <AdminIcon name="external" class="h-4 w-4" />
                {{ tx('openInviteTab') }}
              </a>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 sm:col-span-2">
            <button class="btn btn-primary min-h-11 min-w-36 px-4 py-2 text-sm" type="submit" :disabled="savingId === invite.id" :aria-busy="savingId === invite.id">
              <RingLoader v-if="savingId === invite.id" size="sm" tone="light" />
              <template v-else>
                <AdminIcon name="save" class="h-4 w-4" />
                <span>{{ tx('saveInvite') }}</span>
              </template>
            </button>
            <button class="btn btn-secondary px-4 py-2 text-sm" type="button" :disabled="savingId === invite.id" @click="cancelEdit">
              <AdminIcon name="cancel" class="h-4 w-4" />
              {{ tx('cancel') }}
            </button>
          </div>
        </form>

        <div v-else>
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0">
              <p class="flex items-center gap-2 font-display text-2xl break-words">
                <AdminIcon name="user" class="h-6 w-6 shrink-0 text-[#9a7340]" />
                {{ invite.guestName }}
              </p>
              <p v-if="invite.guestNameAr" class="mt-0.5 text-[#5b433c]">{{ invite.guestNameAr }}</p>
            </div>
            <div class="text-end">
              <p class="text-md tracking-[0.16em] text-[#9a7340] uppercase">{{ tx('rsvpLabel') }}</p>
              <span class="mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm" :class="statusClass(invite)">
                <AdminIcon :name="invite.rsvpStatus === 'attending' ? 'check' : invite.rsvpStatus === 'declined' ? 'cancel' : 'pending'" class="h-4 w-4" />
                {{ statusLabel(invite) }}
              </span>
            </div>
          </div>

          <dl class="mt-4 grid gap-3 sm:grid-cols-3">
            <div class="rounded-2xl bg-[#fbf6ee] px-3 py-3">
              <dt class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#9a7340] uppercase">
                <AdminIcon :name="invite.gender === 'female' ? 'female' : 'male'" class="h-4 w-4" />
                {{ tx('gender') }}
              </dt>
              <dd class="mt-1 text-[#2a181c]">{{ invite.gender === 'female' ? tx('female') : invite.gender === 'male' ? tx('male') : '—' }}</dd>
            </div>
            <div class="rounded-2xl bg-[#fbf6ee] px-3 py-3">
              <dt class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#9a7340] uppercase">
                <AdminIcon :name="invite.opened ? 'eye' : 'envelope'" class="h-4 w-4" />
                {{ tx('inviteVisit') }}
              </dt>
              <dd class="mt-1 text-[#2a181c]">{{ invite.opened ? tx('inviteOpened') : tx('inviteNotOpened') }}</dd>
            </div>
            <div class="rounded-2xl bg-[#fbf6ee] px-3 py-3">
              <dt class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#9a7340] uppercase">
                <AdminIcon name="heart" class="h-4 w-4" />
                {{ tx('wishesTitle') }}
              </dt>
              <dd class="mt-1 text-[#2a181c]">{{ invite.wished ? tx('inviteWished') : tx('inviteNotWished') }}</dd>
            </div>
            <div class="rounded-2xl bg-[#fbf6ee] px-3 py-3 sm:col-span-3">
              <dt class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#9a7340] uppercase">
                <AdminIcon name="key" class="h-4 w-4" />
                {{ tx('inviteOtp') }}
              </dt>
              <dd class="mt-2 flex flex-wrap items-center justify-between gap-3">
                <span class="font-display text-3xl tracking-[0.28em] text-[#2a181c]" dir="ltr">{{ invite.otp || tx('otpNotRequired') }}</span>
                <button
                  class="btn btn-secondary min-h-9 min-w-24 px-3 py-1.5 text-sm"
                  type="button"
                  :disabled="!invite.otp || copyingOtpId === invite.id"
                  :aria-busy="copyingOtpId === invite.id"
                  @click="emit('copyOtp', invite)"
                >
                  <RingLoader v-if="copyingOtpId === invite.id" size="sm" tone="dark" />
                  <template v-else>
                    <AdminIcon :name="copiedOtpId === invite.id ? 'check' : 'copy'" class="h-4 w-4" />
                    <span>{{ copiedOtpId === invite.id ? tx('copied') : tx('copyOtp') }}</span>
                  </template>
                </button>
              </dd>
            </div>
            <div class="rounded-2xl bg-[#fbf6ee] px-3 py-3 sm:col-span-3">
              <dt class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#9a7340] uppercase">
                <AdminIcon name="link" class="h-4 w-4" />
                {{ tx('inviteLink') }}
              </dt>
              <dd class="mt-2 flex flex-wrap items-center justify-between gap-3">
                <span class="break-all text-sm text-[#5b433c]" dir="ltr">{{ invitePath(invite) }}</span>
                <a
                  class="btn btn-secondary min-h-9 px-3 py-1.5 text-sm"
                  :href="inviteUrl(invite)"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <AdminIcon name="external" class="h-4 w-4" />
                  {{ tx('openInviteTab') }}
                </a>
              </dd>
            </div>
            <div class="rounded-2xl bg-[#fbf6ee] px-3 py-3 sm:col-span-3">
              <dt class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#9a7340] uppercase">
                <AdminIcon name="share" class="h-4 w-4" />
                {{ tx('inviteShare') }}
              </dt>
              <dd class="mt-1 whitespace-pre-wrap break-words text-sm leading-7 text-[#5b433c]" dir="auto">{{ inviteShareText(invite, locale) }}</dd>
              <button
                class="btn btn-secondary mt-3 min-h-9 min-w-24 px-3 py-1.5 text-sm"
                type="button"
                :disabled="copyingId === invite.id"
                :aria-busy="copyingId === invite.id"
                @click="emit('copy', invite)"
              >
                <RingLoader v-if="copyingId === invite.id" size="sm" tone="dark" />
                <template v-else>
                  <AdminIcon :name="copiedId === invite.id ? 'check' : 'copy'" class="h-4 w-4" />
                  <span>{{ copiedId === invite.id ? tx('copied') : tx('copyLink') }}</span>
                </template>
              </button>
            </div>
            <div class="rounded-2xl bg-[#fbf6ee] px-3 py-3 sm:col-span-3">
              <dt class="inline-flex items-center gap-1.5 text-md tracking-[0.16em] text-[#9a7340] uppercase">
                <AdminIcon name="note" class="h-4 w-4" />
                {{ tx('guestNote') }}
              </dt>
              <dd class="mt-1 leading-7 text-[#5b433c]">{{ invite.note || tx('noGuestNote') }}</dd>
            </div>
          </dl>

          <p v-if="savedId === invite.id" class="mt-3 text-sm text-wine">{{ tx('inviteSaved') }}</p>

          <div class="mt-4 flex flex-wrap gap-2">
            <button class="btn btn-secondary min-h-9 px-3 py-1.5 text-sm" type="button" @click="startEdit(invite)">
              <AdminIcon name="edit" class="h-4 w-4" />
              {{ tx('editInvite') }}
            </button>
            <button class="btn btn-secondary min-h-9 px-3 py-1.5 text-sm" type="button" @click="emit('remove', invite)">
              <AdminIcon name="trash" class="h-4 w-4" />
              {{ tx('delete') }}
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
