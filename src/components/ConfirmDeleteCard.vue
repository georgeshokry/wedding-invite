<script setup lang="ts">
import AdminIcon from './AdminIcon.vue'
import RingLoader from './RingLoader.vue'
import { useLocale } from '../composables/useLocale'

defineProps<{
  kind: 'invite' | 'wish' | 'ownWish'
  label: string
  busy: boolean
}>()

const emit = defineEmits<{
  cancel: []
  confirm: []
}>()

const { tx } = useLocale()
</script>

<template>
  <div
    class="fixed inset-0 z-40 flex items-center justify-center bg-night/70 px-5"
    role="dialog"
    aria-modal="true"
    aria-labelledby="confirm-delete-title"
    @click.self="emit('cancel')"
  >
    <div class="paper w-full max-w-md rounded-[1.6rem] px-6 py-6 text-center">
      <h2 id="confirm-delete-title" class="flex items-center justify-center gap-2 font-display text-3xl">
        <AdminIcon name="trash" class="h-7 w-7 text-[#9a7340]" />
        {{ tx('delete') }}
      </h2>
      <p class="mt-3 leading-7 text-[#5b433c]">
        {{ kind === 'invite' ? tx('confirmDeleteInvite') : kind === 'ownWish' ? tx('confirmDeleteOwnWish') : tx('confirmDeleteWish') }}
      </p>
      <p class="mt-2 font-display text-2xl">{{ label }}</p>
      <div class="mt-6 flex justify-center gap-3">
        <button class="btn btn-secondary px-4 py-2 text-sm" type="button" :disabled="busy" @click="emit('cancel')">
          <AdminIcon name="cancel" class="h-4 w-4" />
          {{ tx('cancel') }}
        </button>
        <button class="btn btn-primary min-h-10 min-w-24 px-4 py-2 text-sm" type="button" :disabled="busy" :aria-busy="busy" @click="emit('confirm')">
          <RingLoader v-if="busy" size="sm" tone="light" />
          <template v-else>
            <AdminIcon name="trash" class="h-4 w-4" />
            <span>{{ tx('delete') }}</span>
          </template>
        </button>
      </div>
    </div>
  </div>
</template>
