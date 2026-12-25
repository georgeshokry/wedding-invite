<script setup lang="ts">
export type AdminIconName =
  | 'desk'
  | 'calendar'
  | 'clock'
  | 'pin'
  | 'map'
  | 'mail'
  | 'lock'
  | 'login'
  | 'logout'
  | 'google'
  | 'save'
  | 'plus'
  | 'user'
  | 'users'
  | 'image'
  | 'upload'
  | 'link'
  | 'external'
  | 'copy'
  | 'check'
  | 'key'
  | 'share'
  | 'edit'
  | 'trash'
  | 'eye'
  | 'eyeOff'
  | 'cancel'
  | 'male'
  | 'female'
  | 'envelope'
  | 'heart'
  | 'note'
  | 'pending'
  | 'language'

defineProps<{
  name: AdminIconName
}>()
</script>

<template>
  <svg class="shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <template v-if="name === 'desk'">
      <rect x="3.5" y="4.5" width="17" height="12" rx="2" />
      <path d="M8 20.5h8M12 16.5v4" />
    </template>
    <template v-else-if="name === 'calendar'">
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
    </template>
    <template v-else-if="name === 'clock'">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5l3 1.8" />
    </template>
    <template v-else-if="name === 'pin'">
      <path d="M12 20.5s6-5.2 6-9.2a6 6 0 1 0-12 0c0 4 6 9.2 6 9.2Z" />
      <circle cx="12" cy="11.2" r="1.8" />
    </template>
    <template v-else-if="name === 'map'">
      <path d="M9 4.5 3.5 6.5v13l5.5-2 6 2 5.5-2v-13L15 6.5 9 4.5Z" />
      <path d="M9 4.5v13M15 6.5v13" />
    </template>
    <template v-else-if="name === 'mail'">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4.5 7.5 7.5 6 7.5-6" />
    </template>
    <template v-else-if="name === 'lock'">
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </template>
    <template v-else-if="name === 'login'">
      <path d="M10 4.5H6.5A2 2 0 0 0 4.5 6.5v11a2 2 0 0 0 2 2H10" />
      <path d="M10 12h9.5M16.5 8.5 20 12l-3.5 3.5" />
    </template>
    <template v-else-if="name === 'logout'">
      <path d="M14 4.5h3.5A2 2 0 0 1 19.5 6.5v11a2 2 0 0 1-2 2H14" />
      <path d="M14 12H4.5M8 8.5 4.5 12 8 15.5" />
    </template>
    <template v-else-if="name === 'google'">
      <path d="M12 11.2h7.2A7.2 7.2 0 1 1 16.6 6" />
      <path d="M12 11.2h7.4" />
    </template>
    <template v-else-if="name === 'save'">
      <path d="M5 4.5h11.5L19.5 8v11.5H5V4.5Z" />
      <path d="M8 4.5v5h7v-5M8 19.5v-6h8v6" />
    </template>
    <template v-else-if="name === 'plus'">
      <path d="M12 5v14M5 12h14" />
    </template>
    <template v-else-if="name === 'user'">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19.2c.8-3.2 3.2-5 6.5-5s5.7 1.8 6.5 5" />
    </template>
    <template v-else-if="name === 'users'">
      <circle cx="9" cy="8.2" r="2.8" />
      <path d="M3.8 18.8c.7-2.8 2.7-4.3 5.2-4.3s4.5 1.5 5.2 4.3" />
      <circle cx="16.4" cy="8.6" r="2.2" />
      <path d="M15.2 14.7c2 .3 3.6 1.6 4.3 4.1" />
    </template>
    <template v-else-if="name === 'image'">
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="m7 16.5 3.2-3.4 2.3 2.3 2.2-2.6 3.8 3.7" />
    </template>
    <template v-else-if="name === 'upload'">
      <path d="M12 15.5V5.5M8.5 9 12 5.5 15.5 9" />
      <path d="M5 16.5v2A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-2" />
    </template>
    <template v-else-if="name === 'link'">
      <path d="M9.5 14.5 8 16a3.2 3.2 0 0 1-4.5-4.5l2.2-2.2A3.2 3.2 0 0 1 10.2 9" />
      <path d="M14.5 9.5 16 8a3.2 3.2 0 0 1 4.5 4.5l-2.2 2.2A3.2 3.2 0 0 1 13.8 15" />
      <path d="m9.2 14.8 5.6-5.6" />
    </template>
    <template v-else-if="name === 'external'">
      <path d="M10 5.5H6.5A2 2 0 0 0 4.5 7.5v10A2 2 0 0 0 6.5 19.5h10a2 2 0 0 0 2-2V14" />
      <path d="M13.5 4.5H19.5V10.5M19.2 4.8 11 13" />
    </template>
    <template v-else-if="name === 'copy'">
      <rect x="8" y="8" width="11" height="11" rx="2" />
      <path d="M6 15.5H5.5A2 2 0 0 1 3.5 13.5v-8A2 2 0 0 1 5.5 3.5h8A2 2 0 0 1 15.5 5.5V6" />
    </template>
    <template v-else-if="name === 'check'">
      <path d="m5 12.5 4.2 4.2L19 7" />
    </template>
    <template v-else-if="name === 'key'">
      <circle cx="8.2" cy="12" r="3.4" />
      <path d="M11.4 12H20l-1.6 1.8M16.2 12v2.4" />
    </template>
    <template v-else-if="name === 'share'">
      <circle cx="6.5" cy="12" r="2.2" />
      <circle cx="17.2" cy="6.5" r="2.2" />
      <circle cx="17.2" cy="17.5" r="2.2" />
      <path d="m8.5 11 6.6-3.4M8.5 13l6.6 3.4" />
    </template>
    <template v-else-if="name === 'edit'">
      <path d="M4.5 19.5h4L19 9a2.1 2.1 0 0 0-3-3L5.5 16.5v3Z" />
      <path d="m14.2 7.2 2.6 2.6" />
    </template>
    <template v-else-if="name === 'trash'">
      <path d="M5 7.5h14M9.5 7.5V5.5h5v2M8 7.5l.7 12h6.6l.7-12" />
    </template>
    <template v-else-if="name === 'eye'">
      <path d="M2.8 12S6.2 6.5 12 6.5 21.2 12 21.2 12 17.8 17.5 12 17.5 2.8 12 2.8 12Z" />
      <circle cx="12" cy="12" r="2.4" />
    </template>
    <template v-else-if="name === 'eyeOff'">
      <path d="M4 5.5 20 18.5" />
      <path d="M9.2 7.2A8.6 8.6 0 0 1 12 6.5c5.8 0 9.2 5.5 9.2 5.5a14 14 0 0 1-3.2 3.6" />
      <path d="M6.4 8.8A13 13 0 0 0 2.8 12S6.2 17.5 12 17.5c1.3 0 2.5-.3 3.6-.8" />
    </template>
    <template v-else-if="name === 'cancel'">
      <path d="M7 7 17 17M17 7 7 17" />
    </template>
    <template v-else-if="name === 'male'">
      <circle cx="10" cy="14" r="4.2" />
      <path d="M13.2 10.8 19 5M15.2 5H19v3.8" />
    </template>
    <template v-else-if="name === 'female'">
      <circle cx="12" cy="9" r="4.2" />
      <path d="M12 13.2V20M9.2 17.2h5.6" />
    </template>
    <template v-else-if="name === 'envelope'">
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      <path d="m4.5 8 7.5 5.5L19.5 8" />
    </template>
    <template v-else-if="name === 'heart'">
      <path d="M12 19.2S4.8 14.6 4.8 9.8A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7.2 1.8c0 4.8-7.2 9.4-7.2 9.4Z" />
    </template>
    <template v-else-if="name === 'note'">
      <path d="M6 4.5h9.5L19.5 8.5V19.5H6V4.5Z" />
      <path d="M15.5 4.5V8.5H19.5M8.5 12h7M8.5 15.5h5" />
    </template>
    <template v-else-if="name === 'pending'">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.2l2.6 1.6" />
    </template>
    <template v-else-if="name === 'language'">
      <circle cx="12" cy="12" r="8" />
      <path d="M4.5 12h15M12 4.5c2.4 2.4 3.6 5 3.6 7.5s-1.2 5.1-3.6 7.5C9.6 17.1 8.4 14.5 8.4 12S9.6 6.9 12 4.5Z" />
    </template>
  </svg>
</template>
