<script setup lang="ts">
import { computed } from 'vue'
import AdminIcon from './AdminIcon.vue'
import LocaleToggle from './LocaleToggle.vue'
import RingLoader from './RingLoader.vue'
import { useLocale } from '../composables/useLocale'

const props = withDefaults(defineProps<{
  showAuth?: boolean
  authReady?: boolean
  signedIn?: boolean
  signingIn?: boolean
  signingOut?: boolean
}>(), {
  showAuth: false,
  authReady: false,
  signedIn: false,
  signingIn: false,
  signingOut: false,
})

const emit = defineEmits<{
  login: []
  logout: []
}>()

const showLogin = computed(() => props.showAuth && props.authReady && !props.signedIn)
const showLogout = computed(() => props.showAuth && props.authReady && props.signedIn)
const { tx } = useLocale()
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-30 border-b border-[#e2d0b6] bg-[#f6efe4]/88 backdrop-blur-md">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-5">
      <p class="inline-flex items-center gap-2 font-display text-base tracking-[0.22em] text-[#9a7340] uppercase sm:text-lg sm:tracking-[0.28em]">
        <AdminIcon v-if="showAuth" name="desk" class="h-5 w-5" />
        {{ tx('brand') }}
      </p>
      <div class="flex items-center gap-2">
        <LocaleToggle
          :show-icon="showAuth"
          button-class="btn btn-soft bg-white/55 px-3 py-1.5 text-md tracking-wide backdrop-blur-sm"
        />
        <button
          v-if="showLogin"
          class="btn btn-primary min-h-10 min-w-28 px-4 py-1.5 text-sm"
          type="button"
          :disabled="signingIn"
          :aria-busy="signingIn"
          @click="emit('login')"
        >
          <RingLoader v-if="signingIn" size="sm" tone="light" />
          <template v-else>
            <AdminIcon name="google" class="h-4 w-4" />
            <span>{{ tx('signIn') }}</span>
          </template>
        </button>
        <button
          v-if="showLogout"
          class="btn btn-secondary min-h-10 min-w-24 px-4 py-1.5 text-sm"
          type="button"
          :disabled="signingOut"
          :aria-busy="signingOut"
          @click="emit('logout')"
        >
          <RingLoader v-if="signingOut" size="sm" tone="dark" />
          <template v-else>
            <AdminIcon name="logout" class="h-4 w-4" />
            <span>{{ tx('signOut') }}</span>
          </template>
        </button>
      </div>
    </div>
  </header>
  <div :class="showAuth ? 'h-[8.5rem] sm:h-[5.25rem]' : 'h-[7.5rem] sm:h-[5.25rem]'" aria-hidden="true" />
</template>
