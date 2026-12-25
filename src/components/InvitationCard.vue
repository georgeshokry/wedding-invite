<script setup lang="ts">
import VerseQuote from './VerseQuote.vue'
import { wedding } from '../config/wedding'
import { useLocale } from '../composables/useLocale'

defineProps<{
  dearLabel: string
  guestLabel: string
}>()

const { locale, tx } = useLocale()
</script>

<template>
  <section class="paper paper-frame animate-rise overflow-hidden rounded-[2rem] text-center">
    <div class="px-4 pb-16 pt-12 sm:px-12">
      <VerseQuote class="mb-5" />
      <p class="text-md tracking-[0.35em] text-[#9a7340] uppercase"><span aria-hidden="true">🤍 </span>{{ tx('together') }}</p>
      <h1 class="font-display mt-4 text-4xl leading-tight break-words sm:text-6xl sm:leading-none md:text-7xl">
        {{ wedding.couple.one[locale] }}
        <span class="mx-2 text-3xl text-[#9a7340]">&</span>
        {{ wedding.couple.two[locale] }}
      </h1>
      <p class="mt-5 text-[#5b433c]">{{ tx('inviteYou') }}</p>
      <p class="font-display mt-6 text-2xl break-words sm:text-3xl">{{ dearLabel }} {{ guestLabel }}</p>
      <p class="mx-auto mt-4 max-w-xl leading-7 text-[#5b433c]">{{ wedding.note[locale] }}</p>
    </div>
  </section>
</template>
