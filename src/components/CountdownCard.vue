<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useLocale } from '../composables/useLocale'

const props = defineProps<{
  startsAt: Date
}>()

const { tx } = useLocale()
const now = ref(Date.now())
let timer = 0

const countdown = computed(() => {
  const target = props.startsAt.getTime()
  const delta = Number.isFinite(target) ? Math.max(0, target - now.value) : 0
  return {
    days: Math.floor(delta / 86400000),
    hours: Math.floor((delta % 86400000) / 3600000),
    minutes: Math.floor((delta % 3600000) / 60000),
    seconds: Math.floor((delta % 60000) / 1000),
  }
})

const units = computed(() => [
  { value: countdown.value.days, label: tx('days') },
  { value: countdown.value.hours, label: tx('hours') },
  { value: countdown.value.minutes, label: tx('minutes') },
  { value: countdown.value.seconds, label: tx('seconds') },
])

onMounted(() => {
  now.value = Date.now()
  timer = window.setInterval(() => {
    now.value = Date.now()
  }, 1000)
})

onUnmounted(() => {
  window.clearInterval(timer)
})
</script>

<template>
  <section class="paper animate-rise rounded-[2rem] px-4 py-8 sm:px-6">
    <h2 class="font-display text-center text-3xl"><span aria-hidden="true">💍 </span>{{ tx('countdown') }}</h2>
    <div class="mt-6 grid grid-cols-2 gap-2 text-center sm:grid-cols-4 sm:gap-3">
      <div
        v-for="item in units"
        :key="item.label"
        class="min-w-0 rounded-2xl bg-white/50 px-2 py-4"
      >
        <p class="font-display text-3xl tabular-nums">{{ item.value }}</p>
        <p class="mt-1 text-xs tracking-wide text-[#7a5a45] uppercase">{{ item.label }}</p>
      </div>
    </div>
  </section>
</template>
