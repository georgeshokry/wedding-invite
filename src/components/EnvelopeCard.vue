<script setup lang="ts">
import { wedding } from '../config/wedding'
import { useLocale } from '../composables/useLocale'

defineProps<{
  guestName: string
  opening: boolean
}>()

const emit = defineEmits<{
  open: []
}>()

const { locale, tx } = useLocale()
</script>

<template>
  <button
    class="envelope-scene"
    :class="{ 'is-opening': opening, 'animate-floaty': !opening }"
    type="button"
    :disabled="opening"
    :aria-label="tx('openInvite')"
    @click="emit('open')"
  >
    <span class="envelope">
      <span class="envelope-back" />
      <span class="envelope-liner" />
      <span class="envelope-letter">
        <span class="envelope-letter-frame">
          <span class="font-display text-3xl text-[#8a6a32]">
            {{ wedding.envelope[locale] }}
          </span>
          <span class="mt-3 block text-sm tracking-[0.18em] text-[#7a5a45] uppercase">{{ guestName }}</span>
        </span>
      </span>
      <span class="envelope-front">
        <svg class="envelope-lace envelope-lace-left" viewBox="0 0 120 160" aria-hidden="true">
          <path d="M4 8c16 6 22 20 18 36 12-8 26-6 34 6-14 6-18 20-12 34-16-2-28 8-30 24" />
          <path d="M2 46c14 2 22 12 22 26M8 78c16 0 26 10 28 24M6 112c18-2 30 8 32 24M10 142c14 2 24 8 28 16" />
          <circle cx="28" cy="34" r="5" /><circle cx="46" cy="62" r="4" /><circle cx="24" cy="92" r="6" /><circle cx="42" cy="122" r="4" />
          <path d="M18 22c8 10 8 20 2 30M36 78c10 8 12 18 6 28" />
        </svg>
        <svg class="envelope-lace envelope-lace-right" viewBox="0 0 120 160" aria-hidden="true">
          <path d="M116 8c-16 6-22 20-18 36-12-8-26-6-34 6 14 6 18 20 12 34 16-2 28 8 30 24" />
          <path d="M118 46c-14 2-22 12-22 26M112 78c-16 0-26 10-28 24M114 112c-18-2-30 8-32 24M110 142c-14 2-24 8-28 16" />
          <circle cx="92" cy="34" r="5" /><circle cx="74" cy="62" r="4" /><circle cx="96" cy="92" r="6" /><circle cx="78" cy="122" r="4" />
          <path d="M102 22c-8 10-8 20-2 30M84 78c-10 8-12 18-6 28" />
        </svg>
      </span>
      <span class="envelope-cast" aria-hidden="true" />
      <span class="envelope-flap">
        <span class="envelope-flap-back" />
        <span class="envelope-flap-face">
          <svg class="envelope-lace envelope-lace-flap" viewBox="0 0 240 150" aria-hidden="true">
            <path d="M10 16c24 10 36 28 34 52 16-16 38-22 62-14M230 16c-24 10-36 28-34 52-16-16-38-22-62-14" />
            <path d="M18 24c18 20 20 42 8 62M222 24c-18 20-20 42-8 62M70 18c8 16 6 30-6 42M170 18c-8 16-6 30 6 42" />
            <path d="M36 78c18-10 34-8 46 6M204 78c-18-10-34-8-46 6" />
            <circle cx="42" cy="42" r="6" /><circle cx="198" cy="42" r="6" />
            <circle cx="78" cy="30" r="4" /><circle cx="162" cy="30" r="4" />
            <circle cx="108" cy="22" r="3" /><circle cx="132" cy="22" r="3" />
            <circle cx="64" cy="68" r="3.5" /><circle cx="176" cy="68" r="3.5" />
          </svg>
          <span class="envelope-seal">
            <svg class="envelope-wax" viewBox="0 0 88 88" aria-hidden="true">
              <defs>
                <radialGradient id="envelope-wax-gold" cx="34%" cy="28%" r="72%">
                  <stop offset="0%" stop-color="#f6e2b4" />
                  <stop offset="42%" stop-color="#d4b06a" />
                  <stop offset="78%" stop-color="#9a7334" />
                  <stop offset="100%" stop-color="#6d4e22" />
                </radialGradient>
              </defs>
              <path
                fill="rgba(78, 52, 18, 0.28)"
                transform="translate(0 3)"
                d="M43 8c8-3 15 1 20 5 6 2 13 1 16 7 3 5 0 10 3 15 4 5 8 9 5 15-2 5-8 6-10 11-1 6 3 11-2 15-5 4-11 1-16 4-5 4-10 7-16 4-5-2-7-8-13-8-7 1-12 4-16-1-4-5 0-11-2-16-3-5-8-8-6-14 1-6 8-7 10-12 2-6-1-12 4-16 5-4 11-1 16-4 4-3 6-7 7-5z"
              />
              <path
                fill="url(#envelope-wax-gold)"
                d="M43 8c8-3 15 1 20 5 6 2 13 1 16 7 3 5 0 10 3 15 4 5 8 9 5 15-2 5-8 6-10 11-1 6 3 11-2 15-5 4-11 1-16 4-5 4-10 7-16 4-5-2-7-8-13-8-7 1-12 4-16-1-4-5 0-11-2-16-3-5-8-8-6-14 1-6 8-7 10-12 2-6-1-12 4-16 5-4 11-1 16-4 4-3 6-7 7-5z"
              />
              <path
                fill="#8d6930"
                d="M58 68c2 5 1 10-2 13 4-1 7-5 6-10-1-3-3-4-4-3z"
              />
              <path
                fill="none"
                stroke="rgba(255, 244, 214, 0.62)"
                stroke-width="1.6"
                d="M27 27c7-7 16-9 25-6"
              />
              <ellipse cx="33" cy="32" rx="9" ry="5.5" fill="rgba(255, 248, 230, 0.32)" />
            </svg>
            <span class="envelope-seal-letters font-display text-xl">{{ wedding.couple.one.en[0] }}{{ wedding.couple.two.en[0] }}</span>
          </span>
        </span>
      </span>
      <span class="envelope-copy">
        <span class="block text-[0.62rem] tracking-[0.28em] text-[#9a7340] uppercase">{{ tx('sealed') }}</span>
        <span class="font-display mt-1 block text-2xl leading-tight break-words text-ink sm:text-3xl">{{ guestName }}</span>
        <span class="mt-1.5 block text-[0.68rem] tracking-[0.22em] text-[#9a7340] uppercase">{{ tx('openInvite') }}</span>
      </span>
    </span>
  </button>
</template>
