<script setup lang="ts">
import { useLocale } from '../composables/useLocale'

defineProps<{
  buttonClass: string
}>()

const { locale, setLocale } = useLocale()
</script>

<template>
  <button
    :class="buttonClass"
    type="button"
    @click="setLocale(locale === 'en' ? 'ar' : 'en')"
  >
    {{ locale === 'en' ? 'العربية' : 'English' }}
  </button>
</template>
