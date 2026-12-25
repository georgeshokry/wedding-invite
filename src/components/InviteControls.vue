<script setup lang="ts">
import LocaleToggle from './LocaleToggle.vue'
import MusicToggle from './MusicToggle.vue'
import { invitationAvailable } from '../lib/invitationPresence'
</script>

<template>
  <div class="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-40 flex max-w-[calc(100vw-2rem)] items-center gap-2">
    <MusicToggle
      v-if="invitationAvailable"
      button-class="btn btn-soft h-11 w-11 shadow-[0_8px_20px_rgba(74,52,32,0.16)] backdrop-blur-sm"
    />
    <LocaleToggle button-class="btn btn-soft px-3 py-2 text-xs tracking-wide shadow-[0_8px_20px_rgba(74,52,32,0.16)] backdrop-blur-sm" />
  </div>
</template>
