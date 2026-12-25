<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import type { Unsubscribe } from 'firebase/firestore'
import PetalField from './components/PetalField.vue'
import { invitationAvailable } from './lib/invitationPresence'
import { setMusicEnabled, startMusic, startMusicByDefault } from './lib/music'
import { defaultWeddingPhoto, watchLoadedWeddingPhoto } from './lib/photos'

const route = useRoute()
const coverPhoto = ref(defaultWeddingPhoto('hands'))
let musicStarted = false
let stopPhoto: Unsubscribe | undefined

watch(
  [() => route.name, invitationAvailable],
  ([name, available]) => {
    const allowMusic = name === 'invite' && available
    setMusicEnabled(allowMusic)
    if (!allowMusic) return
    if (!musicStarted) {
      musicStarted = true
      void startMusicByDefault()
      return
    }
    void startMusic()
  },
  { immediate: true },
)

watch(
  invitationAvailable,
  (available) => {
    stopPhoto?.()
    stopPhoto = undefined
    if (!available) {
      coverPhoto.value = defaultWeddingPhoto('hands')
      return
    }
    stopPhoto = watchLoadedWeddingPhoto('hands', (src) => {
      coverPhoto.value = src
    })
  },
  { immediate: true },
)

onUnmounted(() => {
  stopPhoto?.()
})
</script>

<template>
  <div class="relative min-h-svh overflow-x-hidden text-ink">
    <div
      v-if="invitationAvailable"
      class="pointer-events-none fixed inset-0 z-0 bg-[url('/photos/wedding-backdrop.jpg')] bg-cover bg-center bg-no-repeat opacity-40 [mask-image:linear-gradient(to_bottom,transparent_0%,black_50%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_50%,transparent_100%)]"
      aria-hidden="true"
    />
    <div v-if="invitationAvailable" class="site-photo" aria-hidden="true">
      <div class="site-photo-frame">
        <img
          :src="coverPhoto"
          alt=""
          class="block h-auto max-h-svh w-auto max-w-[100vw] opacity-100 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent_0%,black_38%,black_62%,transparent_100%),linear-gradient(to_bottom,transparent_0%,black_16%,black_84%,transparent_100%)] [-webkit-mask-composite:source-in] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_38%,black_62%,transparent_100%),linear-gradient(to_bottom,transparent_0%,black_16%,black_84%,transparent_100%)]"
        />
      </div>
    </div>
    <PetalField v-if="invitationAvailable" />
    <RouterView />
  </div>
</template>
