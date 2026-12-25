<script setup lang="ts">
import { reactive } from 'vue'
import type { User } from 'firebase/auth'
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
    <h1 class="font-display text-3xl break-words sm:text-4xl">{{ tx('adminTitle') }}</h1>
    <p class="mt-3 text-[#5b433c]">{{ tx('adminBody') }}</p>

    <div v-if="!ready" class="mt-8 flex justify-center">
      <RingLoader />
    </div>

    <div v-else-if="!user" class="mt-8">
      <form class="grid max-w-md gap-3" @submit.prevent="submitEmail">
        <label class="block">
          <span class="text-sm">{{ tx('email') }}</span>
          <input v-model="emailForm.email" required type="email" maxlength="120" dir="ltr" autocomplete="username" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
        </label>
        <label class="block">
          <span class="text-sm">{{ tx('password') }}</span>
          <input v-model="emailForm.password" required type="password" maxlength="120" dir="ltr" autocomplete="current-password" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
        </label>
        <button class="btn btn-secondary min-h-12 min-w-48 px-5 py-3" type="submit" :disabled="signingIn" :aria-busy="signingIn">
          <RingLoader v-if="signingIn" size="sm" tone="dark" />
          <span v-else>{{ tx('signInEmail') }}</span>
        </button>
      </form>
    </div>

    <p v-else class="mt-6 text-sm text-[#5b433c]">{{ user.email }}</p>

    <p v-if="error" class="mt-4 text-sm text-error">{{ error }}</p>

    <div v-if="admin && detailsLoading" class="mt-8 flex justify-center">
      <RingLoader />
    </div>

    <form v-else-if="admin" class="mt-8 grid gap-4 sm:grid-cols-2" @submit.prevent="emit('saveDetails')">
      <h2 class="font-display text-3xl sm:col-span-2">{{ tx('eventDetails') }}</h2>
      <label class="block">
        <span class="text-sm">{{ tx('eventDate') }}</span>
        <input v-model="detailsForm.date" required type="date" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="text-sm">{{ tx('eventTime') }}</span>
        <input v-model="detailsForm.time" required type="time" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="text-sm">{{ tx('venueEn') }}</span>
        <input v-model="detailsForm.venueEn" required maxlength="80" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="text-sm">{{ tx('venueAr') }}</span>
        <input v-model="detailsForm.venueAr" required maxlength="80" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="text-sm">{{ tx('addressEn') }}</span>
        <input v-model="detailsForm.addressEn" required maxlength="120" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block">
        <span class="text-sm">{{ tx('addressAr') }}</span>
        <input v-model="detailsForm.addressAr" required maxlength="120" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <label class="block sm:col-span-2">
        <span class="text-sm">{{ tx('mapsUrl') }}</span>
        <input v-model="detailsForm.mapsUrl" maxlength="1000" dir="ltr" inputmode="url" class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3" />
      </label>
      <div class="sm:col-span-2">
        <button class="btn btn-primary min-h-12 min-w-48 px-5 py-3" type="submit" :disabled="savingDetails" :aria-busy="savingDetails">
          <RingLoader v-if="savingDetails" size="sm" tone="light" />
          <span v-else>{{ tx('saveDetails') }}</span>
        </button>
        <p v-if="detailsStatus" class="mt-3 text-sm text-[#5b433c]">{{ detailsStatus }}</p>
      </div>
    </form>
  </section>
</template>
