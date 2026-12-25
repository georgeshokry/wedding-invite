<script setup lang="ts">
import RingLoader from './RingLoader.vue'
import type { Wish } from '../lib/invites'
import { useLocale } from '../composables/useLocale'

defineProps<{
  wishes: Wish[]
  loading: boolean
  busyId: string
}>()

const emit = defineEmits<{
  toggle: [wish: Wish]
  remove: [wish: Wish]
}>()

const { tx } = useLocale()
</script>

<template>
  <section class="paper mt-6 rounded-[2rem] px-4 py-8 sm:px-6">
    <h2 class="font-display text-3xl">{{ tx('wishes') }}</h2>
    <div v-if="loading" class="mt-6 flex justify-center">
      <RingLoader />
    </div>
    <div v-else class="mt-5 space-y-4">
      <article v-for="wish in wishes" :key="wish.id" class="rounded-2xl bg-white/55 px-4 py-4">
        <p class="font-display text-xl">{{ wish.guestName }}</p>
        <p class="mt-1 text-[#5b433c]">{{ wish.message }}</p>
        <div class="mt-3 flex gap-2">
          <button class="btn btn-secondary min-h-9 min-w-20 px-3 py-1.5 text-sm" type="button" :disabled="busyId === wish.id" :aria-busy="busyId === wish.id" @click="emit('toggle', wish)">
            <RingLoader v-if="busyId === wish.id" size="sm" tone="dark" />
            <span v-else>{{ wish.hidden ? tx('show') : tx('hide') }}</span>
          </button>
          <button class="btn btn-secondary px-3 py-1.5 text-sm" type="button" @click="emit('remove', wish)">
            {{ tx('delete') }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>
