<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import RingLoader from './RingLoader.vue'
import { useLocale } from '../composables/useLocale'
import type { CopyKey } from '../i18n'
import type { Wish } from '../lib/invites'

const props = defineProps<{
  wishes: Wish[]
  ownInviteId: string
  status: CopyKey | ''
  saved: number
  locked: boolean
  canRewrite: boolean
  busy: boolean
  deleting: boolean
}>()

const emit = defineEmits<{
  submit: [message: string]
  remove: []
}>()

const { tx } = useLocale()
const wish = ref('')
const showForm = computed(() => !props.locked || props.canRewrite)
const canSend = computed(() => wish.value.trim().length > 0 && !props.busy)
const statusIsError = computed(() => props.status === 'error' || props.status === 'wishAlready')

function onSubmit() {
  const message = wish.value.trim()
  if (!message || props.busy || (props.locked && !props.canRewrite)) return
  emit('submit', message)
}

function isOwnWish(item: Wish) {
  return item.inviteId === props.ownInviteId && item.id === props.ownInviteId
}

watch(
  () => props.saved,
  () => {
    wish.value = ''
  },
)
</script>

<template>
  <section class="paper animate-rise rounded-[2rem] px-4 py-8 sm:px-6">
    <h2 class="font-display text-center text-3xl"><span aria-hidden="true">💐 </span>{{ tx('wishesTitle') }}</h2>
    <form v-if="showForm" class="mx-auto mt-6 max-w-lg space-y-3" @submit.prevent="onSubmit">
      <p v-if="locked && canRewrite" class="text-center text-sm leading-7 text-[#5b433c]">{{ tx('wishReplaceHint') }}</p>
      <textarea
        v-model="wish"
        class="min-h-24 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3"
        maxlength="400"
        :placeholder="`💐 ${tx('wishPlaceholder')}`"
      />
      <button class="btn btn-secondary min-h-12 w-full px-5 py-3" type="submit" :disabled="!canSend" :aria-busy="busy">
        <RingLoader v-if="busy" size="sm" tone="dark" />
        <span v-else><span aria-hidden="true">💐 </span>{{ locked && canRewrite ? tx('writeNewWish') : tx('sendWish') }}</span>
      </button>
      <p v-if="status" class="text-center text-sm" :class="statusIsError ? 'text-error' : 'text-wine'">{{ tx(status) }}</p>
    </form>
    <p
      v-else
      class="mx-auto mt-6 max-w-lg text-center leading-7"
      :class="statusIsError || !status ? 'text-error' : 'text-[#5b433c]'"
    >{{ tx(status || 'wishAlready') }}</p>
    <div class="mt-8 space-y-4">
      <p v-if="!wishes.length" class="text-center text-[#5b433c]">{{ tx('noWishes') }}</p>
      <article v-for="item in wishes" :key="item.id" class="rounded-2xl bg-white/55 px-4 py-4">
        <p class="font-display text-xl">{{ item.guestName }}</p>
        <p class="mt-1 leading-7 text-[#5b433c]">{{ item.message }}</p>
        <button
          v-if="isOwnWish(item)"
          class="btn btn-secondary mt-3 min-h-9 min-w-24 px-3 py-1.5 text-sm"
          type="button"
          :disabled="deleting"
          :aria-busy="deleting"
          @click="emit('remove')"
        >
          <RingLoader v-if="deleting" size="sm" tone="dark" />
          <span v-else>{{ tx('deleteWish') }}</span>
        </button>
      </article>
    </div>
  </section>
</template>
