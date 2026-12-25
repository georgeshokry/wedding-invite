<script setup lang="ts">
import { useLocale } from '../composables/useLocale'
import { useMusicControls } from '../composables/useMusicControls'

defineProps<{
  buttonClass: string
}>()

const { tx } = useLocale()
const { musicOff, onToggleMute } = useMusicControls()
</script>

<template>
  <button
    :class="buttonClass"
    type="button"
    :aria-pressed="musicOff"
    :aria-label="musicOff ? tx('unmute') : tx('mute')"
    :title="musicOff ? tx('unmute') : tx('mute')"
    @click="onToggleMute"
  >
    <svg v-if="musicOff" viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M4.5 9.2v5.6h3.1L12 19.2V4.8L7.6 9.2H4.5Z" />
      <path d="M15.1 9.1 16.5 10.5 17.9 9.1 19.1 10.3 17.7 11.7 19.1 13.1 17.9 14.3 16.5 12.9 15.1 14.3 13.9 13.1 15.3 11.7 13.9 10.3Z" />
    </svg>
    <svg v-else viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M4.5 9.2v5.6h3.1L12 19.2V4.8L7.6 9.2H4.5Z" />
      <path d="M15.2 8.4a5 5 0 0 1 0 7.2l-1.1-1.1a3.4 3.4 0 0 0 0-5Z" />
      <path d="M17.6 6.2a8 8 0 0 1 0 11.6l-1.1-1.1a6.4 6.4 0 0 0 0-9.4Z" />
    </svg>
  </button>
</template>
