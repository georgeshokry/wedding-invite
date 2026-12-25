<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import HeartBurst from './HeartBurst.vue'

const burst = ref<{ id: number; x: number; y: number } | null>(null)
let clearTimer = 0

function clearBurst() {
  burst.value = null
}

function glowButton(button: HTMLButtonElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  button.getAnimations().forEach((animation) => {
    if (animation.id === 'btn-heart-glow') animation.cancel()
  })
  const glow = button.animate(
    [
      { filter: 'drop-shadow(0 0 0 rgba(224, 192, 138, 0))' },
      { filter: 'drop-shadow(0 0 10px rgba(255, 232, 176, 0.95)) drop-shadow(0 0 20px rgba(198, 163, 106, 0.75))' },
      { filter: 'drop-shadow(0 0 0 rgba(224, 192, 138, 0))' },
    ],
    { duration: 1150, easing: 'ease-in-out', id: 'btn-heart-glow' },
  )
  void glow.finished.catch(() => undefined)
}

function onClick(event: MouseEvent) {
  const target = event.target
  if (!(target instanceof Element)) return
  const button = target.closest('button')
  if (!(button instanceof HTMLButtonElement) || button.disabled || button.hasAttribute('data-otp-submit') || button.classList.contains('envelope-scene')) return

  const rect = button.getBoundingClientRect()
  clearBurst()
  glowButton(button)
  burst.value = {
    id: Date.now(),
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  }
  window.clearTimeout(clearTimer)
  clearTimer = window.setTimeout(clearBurst, 1800)
}

onMounted(() => {
  document.addEventListener('click', onClick, true)
})

onUnmounted(() => {
  document.removeEventListener('click', onClick, true)
  window.clearTimeout(clearTimer)
  clearBurst()
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="burst"
      :key="burst.id"
      class="heart-burst-fixed"
      :style="{ left: `${burst.x}px`, top: `${burst.y}px` }"
    >
      <HeartBurst />
    </div>
  </Teleport>
</template>
