<script setup lang="ts">
import { computed } from 'vue'
import RingLoader from './RingLoader.vue'
import { useLocale } from '../composables/useLocale'
import type { WeddingPhotoKind } from '../lib/photos'

const props = defineProps<{
  handsSrc: string
  coupleSrc: string
  saving: WeddingPhotoKind | ''
  pendingHands: boolean
  pendingCouple: boolean
  status: string
}>()

const emit = defineEmits<{
  choose: [kind: WeddingPhotoKind, file: File]
  save: [kind: WeddingPhotoKind]
}>()

const { tx } = useLocale()
const statusIsError = computed(() => Boolean(props.status) && props.status !== tx('photoSaved'))

const photos = computed(() => [
  {
    kind: 'hands' as const,
    src: props.handsSrc,
    title: tx('handsPhoto'),
    pending: props.pendingHands,
    imageClass: 'object-top',
  },
  {
    kind: 'couple' as const,
    src: props.coupleSrc,
    title: tx('couplePhoto'),
    pending: props.pendingCouple,
    imageClass: '',
  },
])

function onChoose(kind: WeddingPhotoKind, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) emit('choose', kind, file)
}
</script>

<template>
  <section class="paper mt-6 rounded-[2rem] px-4 py-8 sm:px-6">
    <h2 class="font-display text-3xl">{{ tx('photosTitle') }}</h2>
    <div class="mt-6 grid gap-6 sm:grid-cols-2">
      <article v-for="photo in photos" :key="photo.kind">
        <p class="text-sm text-[#5b433c]">{{ photo.title }}</p>
        <img :src="photo.src" :alt="photo.title" class="mt-3 h-56 w-full rounded-2xl object-cover" :class="photo.imageClass" />
        <label class="btn btn-secondary mt-3 min-h-11 px-4 py-2 text-sm">
          {{ tx('choosePhoto') }}
          <input class="sr-only" type="file" accept="image/jpeg,image/png,image/webp" @change="onChoose(photo.kind, $event)" />
        </label>
        <button
          class="btn btn-primary mt-3 min-h-11 min-w-32 px-4 py-2 text-sm"
          type="button"
          :disabled="saving === photo.kind || !photo.pending"
          :aria-busy="saving === photo.kind"
          @click="emit('save', photo.kind)"
        >
          <RingLoader v-if="saving === photo.kind" size="sm" tone="light" />
          <span v-else>{{ tx('savePhoto') }}</span>
        </button>
      </article>
    </div>
    <p v-if="status" class="mt-4 text-sm" :class="statusIsError ? 'text-error' : 'text-wine'">{{ status }}</p>
  </section>
</template>
