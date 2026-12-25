<script setup lang="ts">
import { computed, ref } from 'vue'
import HeartBurst from './HeartBurst.vue'
import RingLoader from './RingLoader.vue'
import { useLocale } from '../composables/useLocale'

defineProps<{
  busy: boolean
  invalid: boolean
  failed: boolean
}>()

const emit = defineEmits<{
  submit: [otp: string]
}>()

const { tx } = useLocale()
const otp = ref('')
const typedCount = computed(() => otp.value.replace(/\D/g, '').length)
const closeness = computed(() => Math.min(typedCount.value, 6) / 6)
const complete = computed(() => typedCount.value === 6)

function onInput() {
  otp.value = otp.value.replace(/\D/g, '').slice(0, 6)
}

function onSubmit() {
  emit('submit', otp.value)
}
</script>

<template>
  <section class="relative mx-auto w-full max-w-md overflow-visible rounded-[2rem] bg-[#fbf6ee] px-5 pt-10 pb-5 text-center shadow-[0_18px_40px_rgba(74,52,32,0.08)] sm:px-8">
    <span class="otp-lock-icon" aria-hidden="true">
      <svg viewBox="0 0 160 196">
        <defs>
          <linearGradient id="otp-lock-shackle" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f7e7bc" />
            <stop offset="28%" stop-color="#d4b06a" />
            <stop offset="62%" stop-color="#8d6930" />
            <stop offset="100%" stop-color="#e6cf96" />
          </linearGradient>
          <linearGradient id="otp-lock-shackle-inner" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7a5a28" />
            <stop offset="100%" stop-color="#c4a36a" />
          </linearGradient>
          <linearGradient id="otp-lock-body" x1="0" y1="0" x2="0.15" y2="1">
            <stop offset="0%" stop-color="#f0d7a0" />
            <stop offset="38%" stop-color="#c9a45c" />
            <stop offset="100%" stop-color="#8a6730" />
          </linearGradient>
          <linearGradient id="otp-lock-edge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#6f5224" />
            <stop offset="18%" stop-color="#e8cf96" />
            <stop offset="82%" stop-color="#a7843f" />
            <stop offset="100%" stop-color="#6a4d22" />
          </linearGradient>
          <radialGradient id="otp-lock-hole" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stop-color="#5c431c" />
            <stop offset="100%" stop-color="#2f220f" />
          </radialGradient>
          <filter id="otp-lock-shadow" x="-20%" y="-10%" width="140%" height="140%">
            <feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#5c431c" flood-opacity="0.38" />
          </filter>
        </defs>
        <g filter="url(#otp-lock-shadow)">
          <path
            d="M46 86V60a34 34 0 0 1 68 0v26"
            fill="none"
            stroke="url(#otp-lock-shackle)"
            stroke-width="16"
            stroke-linecap="round"
          />
          <path
            d="M54 86V62a26 26 0 0 1 52 0v24"
            fill="none"
            stroke="url(#otp-lock-shackle-inner)"
            stroke-width="4"
            stroke-linecap="round"
            opacity="0.55"
          />
          <rect x="24" y="80" width="112" height="92" rx="20" fill="url(#otp-lock-edge)" />
          <rect x="30" y="86" width="100" height="80" rx="16" fill="url(#otp-lock-body)" />
          <path d="M38 94h84" stroke="#f8ebc8" stroke-width="3" stroke-linecap="round" opacity="0.55" />
          <circle cx="46" cy="104" r="3.4" fill="#7a5a28" />
          <circle cx="114" cy="104" r="3.4" fill="#7a5a28" />
          <circle cx="46" cy="150" r="3.4" fill="#7a5a28" />
          <circle cx="114" cy="150" r="3.4" fill="#7a5a28" />
          <circle cx="45.2" cy="103.2" r="1.1" fill="#f3e0b0" />
          <circle cx="113.2" cy="103.2" r="1.1" fill="#f3e0b0" />
          <circle cx="80" cy="118" r="12" fill="url(#otp-lock-hole)" />
          <path d="M80 126.5 73.5 150h13Z" fill="#2f220f" />
          <ellipse cx="76" cy="114" rx="3.2" ry="2.2" fill="#f6e7c2" opacity="0.35" />
        </g>
      </svg>
    </span>
    <h1 class="relative z-10 font-display text-3xl">{{ tx('gateTitle') }}</h1>
    <p class="relative z-10 mt-2 leading-6 text-[#5b433c]">{{ tx('gateBody') }}</p>
    <form class="relative z-10 mt-4 text-start" @submit.prevent="onSubmit">
      <div>
        <div
          class="otp-rings"
          :class="{ 'is-complete': complete }"
          dir="ltr"
          aria-hidden="true"
          :style="{ '--otp-close': String(closeness) }"
        >
          <svg class="otp-ring otp-ring-male" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="14" />
            <circle class="otp-ring-inner" cx="24" cy="24" r="10.2" />
          </svg>
          <svg class="otp-ring otp-ring-female" viewBox="0 0 48 48">
            <circle cx="24" cy="27" r="12.4" />
            <path class="otp-ring-gem" d="M24 6.2 28.4 11.8 24 16.8 19.6 11.8Z" />
          </svg>
          <HeartBurst v-if="complete" />
        </div>
        <input
          v-model="otp"
          class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/80 px-4 py-3 text-center text-lg"
          @input="onInput"
          dir="ltr"
          inputmode="numeric"
          autocomplete="one-time-code"
          maxlength="6"
          :placeholder="tx('otpPlaceholder')"
          :aria-label="tx('otpLabel')"
          :aria-invalid="invalid"
        />
      </div>
      <button class="btn btn-primary mt-3 min-h-12 w-full px-5 py-3" type="submit" data-otp-submit :disabled="busy" :aria-busy="busy">
        <RingLoader v-if="busy" size="sm" tone="light" />
        <span v-else>{{ tx('openWithOtp') }}</span>
      </button>
      <p v-if="invalid" class="mt-3 text-center text-sm text-error">{{ tx('otpInvalid') }}</p>
      <p v-else-if="failed" class="mt-3 text-center text-sm text-error">{{ tx('error') }}</p>
    </form>
  </section>
</template>
