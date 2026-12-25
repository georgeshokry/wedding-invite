<script setup lang="ts">
import AdminIcon from './AdminIcon.vue'
import { useLocale } from '../composables/useLocale'

withDefaults(defineProps<{
  buttonClass: string
  showIcon?: boolean
}>(), {
  showIcon: false,
})

const { locale, setLocale } = useLocale()
</script>

<template>
  <button
    :class="buttonClass"
    type="button"
    @click="setLocale(locale === 'en' ? 'ar' : 'en')"
  >
    <AdminIcon v-if="showIcon" name="language" class="h-4 w-4" />
    {{ locale === 'en' ? 'العربية' : 'English' }}
  </button>
</template>
