<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useLocale } from '../composables/useLocale'

const { tx } = useLocale()
const visible = ref(true)

function onScroll() {
  visible.value = window.scrollY < 28
}

function scrollDown() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollBy({
    top: Math.round(window.innerHeight * 0.72),
    behavior: reduceMotion ? 'auto' : 'smooth',
  })
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <button
    v-if="visible"
    class="btn btn-soft fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex h-14 w-9 -translate-x-1/2 shadow-[0_8px_20px_rgba(74,52,32,0.16)] backdrop-blur-sm"
    type="button"
    :aria-label="tx('scrollDown')"
    :title="tx('scrollDown')"
    @click="scrollDown"
  >
    <svg class="h-9 w-5" viewBox="0 0 28 46" fill="none" aria-hidden="true">
      <rect x="3.2" y="2.2" width="21.6" height="34" rx="10.8" stroke="currentColor" stroke-width="1.8" />
      <path d="M14 2.4v11.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
      <rect class="scroll-hint" x="12.1" y="8.2" width="3.8" height="7.2" rx="1.9" fill="currentColor" />
      <path d="M9.2 40.2 14 44.4 18.8 40.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </button>
</template>
