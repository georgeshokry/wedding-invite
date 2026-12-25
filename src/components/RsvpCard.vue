<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import RingLoader from './RingLoader.vue'
import { useLocale } from '../composables/useLocale'
import type { Invite } from '../lib/invites'

const props = defineProps<{
  invite: Invite
  status: string
  busy: boolean
}>()

const emit = defineEmits<{
  submit: [payload: { rsvpStatus: 'attending' | 'declined'; note: string }]
}>()

const { tx, locale } = useLocale()
const editing = ref(false)
const missingChoice = ref(false)
const form = reactive({
  rsvpStatus: '' as '' | 'attending' | 'declined',
  note: '',
})

const replied = computed(() => props.invite.rsvpStatus === 'attending' || props.invite.rsvpStatus === 'declined')
const showForm = computed(() => !replied.value || editing.value)
const replyLabel = computed(() => (props.invite.rsvpStatus === 'declined' ? tx('declined') : tx('attending')))
const replyEmoji = computed(() => (props.invite.rsvpStatus === 'declined' ? '🤍' : '💍'))
const labelClass = computed(() => (locale.value === 'ar' ? 'text-sm text-[#9a7340]' : 'text-md tracking-[0.16em] text-[#9a7340] uppercase'))
const headingClass = computed(() => (locale.value === 'ar' ? 'text-center text-base text-[#9a7340]' : 'text-center text-sm tracking-[0.16em] text-[#9a7340] uppercase'))
const statusClass = computed(() => (props.status === tx('error') ? 'text-error' : 'text-wine'))

function syncForm() {
  form.rsvpStatus = props.invite.rsvpStatus === 'attending' || props.invite.rsvpStatus === 'declined'
    ? props.invite.rsvpStatus
    : ''
  form.note = props.invite.note
  missingChoice.value = false
}

function startEdit() {
  syncForm()
  editing.value = true
}

function onSubmit() {
  if (props.busy) return
  if (form.rsvpStatus !== 'attending' && form.rsvpStatus !== 'declined') {
    missingChoice.value = true
    return
  }
  missingChoice.value = false
  emit('submit', {
    rsvpStatus: form.rsvpStatus,
    note: form.note,
  })
}

watch(
  () => [props.invite.id, props.invite.rsvpStatus, props.invite.note] as const,
  () => {
    syncForm()
    if (replied.value) editing.value = false
  },
  { immediate: true },
)
</script>

<template>
  <section class="paper animate-rise rounded-[2rem] px-4 py-8 sm:px-6">
    <h2 class="font-display text-center text-3xl"><span aria-hidden="true">💌 </span>{{ tx('rsvpTitle') }}</h2>

    <div v-if="replied && !editing" class="mx-auto mt-6 max-w-lg space-y-4">
      <p :class="headingClass"><span aria-hidden="true">💌 </span>{{ tx('yourReply') }}</p>
      <div
        class="rounded-[1.5rem] px-5 py-5 text-center"
        :class="invite.rsvpStatus === 'declined' ? 'bg-[#f6e4e1] text-[#7a3030]' : 'bg-[#e7f0e4] text-[#2f5a34]'"
      >
        <p class="text-3xl" aria-hidden="true">{{ replyEmoji }}</p>
        <p class="font-display mt-2 text-2xl leading-9">{{ replyLabel }}</p>
      </div>
      <div class="rounded-[1.5rem] bg-[#fbf6ee] px-5 py-4">
        <p :class="labelClass"><span aria-hidden="true">✍️ </span>{{ tx('note') }}</p>
        <p class="mt-2 whitespace-pre-wrap break-words leading-7 text-[#5b433c]">{{ invite.note || tx('noReplyNote') }}</p>
      </div>
      <p v-if="status" class="text-center text-sm" :class="statusClass"><span aria-hidden="true">🤍 </span>{{ status }}</p>
      <button class="btn btn-secondary min-h-12 w-full px-5 py-3" type="button" @click="startEdit">
        <span aria-hidden="true">✏️ </span>{{ tx('changeReply') }}
      </button>
    </div>

    <form v-else-if="showForm" class="mx-auto mt-6 max-w-lg space-y-4" @submit.prevent="onSubmit">
      <div class="grid gap-3 sm:grid-cols-2">
        <label
          class="cursor-pointer rounded-2xl border px-4 py-3 transition-colors hover:border-wine"
          :class="form.rsvpStatus === 'attending' ? 'border-wine bg-[#e7f0e4]' : 'border-[#e2d0b6] bg-white/60'"
        >
          <input v-model="form.rsvpStatus" class="me-2" type="radio" value="attending" />
          <span aria-hidden="true">💍 </span>{{ tx('attending') }}
        </label>
        <label
          class="cursor-pointer rounded-2xl border px-4 py-3 transition-colors hover:border-wine"
          :class="form.rsvpStatus === 'declined' ? 'border-wine bg-[#f6e4e1]' : 'border-[#e2d0b6] bg-white/60'"
        >
          <input v-model="form.rsvpStatus" class="me-2" type="radio" value="declined" />
          <span aria-hidden="true">🤍 </span>{{ tx('declined') }}
        </label>
      </div>
      <p v-if="missingChoice" class="text-center text-sm text-error"><span aria-hidden="true">💌 </span>{{ tx('chooseReply') }}</p>
      <label class="block">
        <span class="text-sm text-[#5b433c]"><span aria-hidden="true">✍️ </span>{{ tx('note') }}</span>
        <textarea
          v-model="form.note"
          class="mt-2 min-h-24 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3"
          maxlength="400"
        />
      </label>
      <button class="btn btn-primary min-h-12 w-full px-5 py-3" type="submit" :disabled="busy" :aria-busy="busy">
        <RingLoader v-if="busy" size="sm" tone="light" />
        <span v-else><span aria-hidden="true">💌 </span>{{ tx('sendRsvp') }}</span>
      </button>
      <p v-if="status" class="text-center text-sm" :class="statusClass">{{ status }}</p>
    </form>
  </section>
</template>
