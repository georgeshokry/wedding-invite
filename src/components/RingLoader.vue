<script setup lang="ts">
import { useLocale } from '../composables/useLocale'

withDefaults(defineProps<{
  size?: 'sm' | 'lg'
  tone?: 'light' | 'dark'
}>(), {
  size: 'lg',
  tone: 'dark',
})

const { tx } = useLocale()
</script>

<template>
  <span
    class="ring-loader"
    :class="[`ring-loader-${size}`, `ring-loader-${tone}`]"
    role="status"
    :aria-label="tx('loading')"
  >
    <svg viewBox="0 0 76 48" aria-hidden="true">
      <circle class="ring-loader-band ring-loader-left" cx="28" cy="26" r="14.5" />
      <circle class="ring-loader-band ring-loader-right" cx="48" cy="26" r="14.5" />
      <path
        class="ring-loader-band ring-loader-left ring-loader-cross"
        d="M36.2 14.6a14.5 14.5 0 0 1 6.4 6.2"
      />
      <circle class="ring-loader-shine ring-loader-left" cx="28" cy="26" r="14.5" />
      <circle class="ring-loader-shine ring-loader-right" cx="48" cy="26" r="14.5" />
      <path class="ring-loader-gem" d="M48 7.2 51.1 11.4 48 15.2 44.9 11.4Z" />
      <path class="ring-loader-spark" d="M48 4.2v2.1M48 16.4v2.1M42.6 11.4h2.1M51.3 11.4h2.1" />
    </svg>
  </span>
</template>
