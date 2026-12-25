<script setup lang="ts">
import { wedding } from '../config/wedding'
import { useLocale } from '../composables/useLocale'

const { locale } = useLocale()
</script>

<template>
  <blockquote class="mx-auto mt-8 w-full">
    <p class="verse-line font-display text-ink mb-5" :lang="locale">
      {{ wedding.verse[locale] }}
    </p>
    <p class="verse-line font-display text-ink mb-5" :lang="locale">
      {{ wedding.verseBeloved[locale] }}
    </p>
    <footer class="mt-3 text-md tracking-[0.22em] text-[#9a7340] uppercase">
      {{ wedding.verse.ref[locale] }}
    </footer>
  </blockquote>
</template>
