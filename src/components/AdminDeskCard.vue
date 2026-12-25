<script setup lang="ts">
import { reactive } from 'vue'
import type { User } from 'firebase/auth'
import AdminIcon from './AdminIcon.vue'
import RingLoader from './RingLoader.vue'
import { useLocale } from '../composables/useLocale'

defineProps<{
  ready: boolean
  user: User | null
  error: string
  admin: boolean
  signingIn: boolean
  savingDetails: boolean
  detailsLoading: boolean
  detailsStatus: string
}>()

const detailsForm = defineModel<{
  date: string
  time: string
  venueEn: string
  venueAr: string
  addressEn: string
  addressAr: string
  mapsUrl: string
}>('detailsForm', { required: true })

const emit = defineEmits<{
  loginEmail: [payload: { email: string; password: string }]
  saveDetails: []
}>()

const { tx } = useLocale()
const emailForm = reactive({ email: '', password: '' })

function submitEmail() {
  emit('loginEmail', { email: emailForm.email, password: emailForm.password })
}
</script>

<template>
  <section class="paper animate-rise rounded-[2rem] px-4 py-8 sm:px-6 sm:py-10">
    <h1 class="flex items-center gap-3 font-display text-3xl break-words sm:text-4xl">
      <AdminIcon name="desk" class="h-8 w-8 shrink-0 text-[#9a7340]" />
      {{ tx('adminTitle') }}
    </h1>
    <p class="mt-3 text-[#5b433c]">{{ tx('adminBody') }}</p>

    <div v-if="!ready" class="mt-8 flex justify-center">
      <RingLoader />
    </div>

    <div v-else-if="!user" class="mt-8">
      <form class="grid max-w-md gap-3" @submit.prevent="submitEmail">
        <label class="block">
          <span class="inline-flex items-center gap-1.5 text-sm">
            <AdminIcon name="mail" class="h-4 w-4 text-[#9a7340]" />
            {{ tx('email') }}
          </span>
          <input v-model="emailForm.email" required type="email" maxlength="120" dir="ltr" autocomplete="username" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
        </label>
        <label class="block">
          <span class="inline-flex items-center gap-1.5 text-sm">
            <AdminIcon name="lock" class="h-4 w-4 text-[#9a7340]" />
            {{ tx('password') }}
          </span>
          <input v-model="emailForm.password" required type="password" maxlength="120" dir="ltr" autocomplete="current-password" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
        </label>
        <button class="btn btn-secondary min-h-12 min-w-48 px-5 py-3" type="submit" :disabled="signingIn" :aria-busy="signingIn">
          <RingLoader v-if="signingIn" size="sm" tone="dark" />
          <template v-else>
            <AdminIcon name="login" class="h-4 w-4" />
            <span>{{ tx('signInEmail') }}</span>
          </template>
        </button>
      </form>
    </div>

    <p v-else class="mt-6 inline-flex items-center gap-2 text-sm text-[#5b433c]">
      <AdminIcon name="user" class="h-4 w-4 text-[#9a7340]" />
      {{ user.email }}
    </p>

    <p v-if="error" class="mt-4 text-sm text-error">{{ error }}</p>

    <div v-if="admin && detailsLoading" class="mt-8 flex justify-center">
      <RingLoader />
    </div>

    <form v-else-if="admin" class="mt-8 grid gap-4 sm:grid-cols-2" @submit.prevent="emit('saveDetails')">
      <h2 class="flex items-center gap-3 font-display text-3xl sm:col-span-2">
        <AdminIcon name="calendar" class="h-7 w-7 shrink-0 text-[#9a7340]" />
        {{ tx('eventDetails') }}
      </h2>
      <label class="block">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="calendar" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('eventDate') }}
        </span>
        <input v-model="detailsForm.date" required type="date" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="clock" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('eventTime') }}
        </span>
        <input v-model="detailsForm.time" required type="time" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="pin" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('venueEn') }}
        </span>
        <input v-model="detailsForm.venueEn" required maxlength="80" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="pin" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('venueAr') }}
        </span>
        <input v-model="detailsForm.venueAr" required maxlength="80" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="map" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('addressEn') }}
        </span>
        <input v-model="detailsForm.addressEn" required maxlength="120" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="map" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('addressAr') }}
        </span>
        <input v-model="detailsForm.addressAr" required maxlength="120" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block sm:col-span-2">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="link" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('mapsUrl') }}
        </span>
        <input v-model="detailsForm.mapsUrl" maxlength="1000" dir="ltr" inputmode="url" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <div class="sm:col-span-2">
        <button class="btn btn-primary min-h-12 min-w-48 px-5 py-3" type="submit" :disabled="savingDetails" :aria-busy="savingDetails">
          <RingLoader v-if="savingDetails" size="sm" tone="light" />
          <template v-else>
            <AdminIcon name="save" class="h-4 w-4" />
            <span>{{ tx('saveDetails') }}</span>
          </template>
        </button>
        <p v-if="detailsStatus" class="mt-3 text-sm text-[#5b433c]">{{ detailsStatus }}</p>
      </div>
    </form>
  </section>
</template>
