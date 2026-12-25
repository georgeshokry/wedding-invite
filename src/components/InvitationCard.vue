<script setup lang="ts">
import VerseQuote from './VerseQuote.vue'
import { wedding } from '../config/wedding'
import { useLocale } from '../composables/useLocale'

defineProps<{
  guestLabel: string
}>()

const { locale, tx } = useLocale()
</script>

<template>
  <section class="paper paper-frame animate-rise overflow-hidden rounded-[2rem] text-center">
    <div class="fathers-card px-4 pb-16 pt-12 sm:px-12">
      <VerseQuote class="mb-5" />
      <p class="text-center text-lg text-[#5b433c]">{{ tx('bothHonor') }}</p>
      <p class="fathers-names mt-3 flex items-baseline justify-center gap-x-3 font-display leading-8 text-ink sm:mt-4 sm:gap-x-10 sm:leading-10">
        <span class="whitespace-nowrap">{{ wedding.fathers.one[locale] }}</span>
        <span class="whitespace-nowrap">{{ wedding.fathers.two[locale] }}</span>
      </p>
      <p class="mt-5 text-lg text-[#5b433c]">{{ tx('honorInvite') }}</p>
      <p class="font-display mt-3 text-2xl break-words sm:text-3xl">{{ guestLabel }}</p>
      <p class="mt-5 text-lg text-[#5b433c]">{{ tx('attendCeremony') }}</p>
      <h1 class="font-display mt-4 text-4xl leading-tight break-words sm:text-6xl sm:leading-none md:text-7xl">
        {{ wedding.couple.one[locale] }}
        <span class="mx-2 text-3xl text-[#9a7340]">&</span>
        {{ wedding.couple.two[locale] }}
      </h1>
      <p class="mx-auto mt-6 max-w-xl leading-7 text-[#5b433c]">
        <span class="block">{{ wedding.note[locale][0] }}</span>
        <span class="block">{{ wedding.note[locale][1] }}</span>
      </p>
    </div>
  </section>
</template>
