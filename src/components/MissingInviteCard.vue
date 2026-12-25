<script setup lang="ts">
import { useLocale } from '../composables/useLocale'

const { tx } = useLocale()
</script>

<template>
  <section class="paper animate-rise mx-auto rounded-[2rem] px-5 py-10 text-center sm:px-6 sm:py-12">
    <h1 class="font-display text-3xl break-words sm:text-4xl">{{ tx('missingTitle') }}</h1>
    <p class="mt-4 leading-7 text-error">{{ tx('missingBody') }}</p>
  </section>
</template>
