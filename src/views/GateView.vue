<script setup lang="ts">
import { onMounted } from 'vue'
import GateCard from '../components/GateCard.vue'
import TopBar from '../components/TopBar.vue'
import { setInvitationAvailable } from '../lib/invitationPresence'

onMounted(() => {
  setInvitationAvailable(false)
})
</script>

<template>
  <div class="relative z-10 min-h-svh">
    <TopBar />
    <main class="mx-auto flex min-h-[calc(100svh-7.5rem)] max-w-3xl flex-col items-center justify-center px-4 pb-10 pt-6 sm:min-h-[calc(100svh-5.25rem)] sm:px-5 sm:pt-10">
      <GateCard />
    </main>
  </div>
</template>
