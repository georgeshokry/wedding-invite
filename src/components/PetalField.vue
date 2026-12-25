<script setup lang="ts">
const emoji = ['🌸', '💮', '🌷', '🤍', '✨', '💐', '💍', '🕊️']

const petals = Array.from({ length: 18 }, (_, index) => ({
  id: `petal-${index}`,
  left: `${(index * 17) % 100}%`,
  delay: `${(index % 9) * 0.7}s`,
  duration: `${10 + (index % 6)}s`,
  size: `${10 + (index % 5) * 2}px`,
}))

const charms = Array.from({ length: 14 }, (_, index) => ({
  id: `charm-${index}`,
  emoji: emoji[index % emoji.length],
  left: `${(index * 29 + 6) % 94}%`,
  delay: `${(index % 6) * 0.9}s`,
  duration: `${12 + (index % 5)}s`,
  size: `${15 + (index % 3) * 2}px`,
}))
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
    <span
      v-for="petal in petals"
      :key="petal.id"
      class="petal"
      :style="{
        left: petal.left,
        animationDelay: petal.delay,
        animationDuration: petal.duration,
        width: petal.size,
        height: `calc(${petal.size} * 1.3)`,
      }"
    />
    <span
      v-for="charm in charms"
      :key="charm.id"
      class="petal petal-emoji"
      :style="{
        left: charm.left,
        animationDelay: charm.delay,
        animationDuration: charm.duration,
        fontSize: charm.size,
      }"
    >{{ charm.emoji }}</span>
  </div>
</template>
