<script setup lang="ts">
import { reactive, ref } from 'vue'
import AdminIcon from './AdminIcon.vue'
import RingLoader from './RingLoader.vue'
import { useLocale } from '../composables/useLocale'
import { normalizeAdminEmail, type AdminAccount } from '../lib/admins'

defineProps<{
  admins: AdminAccount[]
  loading: boolean
  busy: boolean
  status: string
  owner: boolean
}>()

const emit = defineEmits<{
  add: [email: string]
  remove: [email: string]
}>()

const { tx } = useLocale()
const form = reactive({ email: '' })
const invalid = ref(false)

function submit() {
  const email = normalizeAdminEmail(form.email)
  invalid.value = !email
  if (!email) return
  emit('add', email)
}

function clearEmail() {
  form.email = ''
  invalid.value = false
}

defineExpose({ clearEmail })
</script>

<template>
  <section class="paper mt-6 rounded-[2rem] px-4 py-8 sm:px-6">
    <h2 class="flex items-center gap-3 font-display text-3xl">
      <AdminIcon name="users" class="h-7 w-7 shrink-0 text-[#9a7340]" />
      {{ tx('adminsTitle') }}
    </h2>
    <p class="mt-3 leading-7 text-[#5b433c]">{{ tx('adminsBody') }}</p>

    <form v-if="owner" class="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]" @submit.prevent="submit">
      <label class="block">
        <span class="inline-flex items-center gap-1.5 text-sm">
          <AdminIcon name="mail" class="h-4 w-4 text-[#9a7340]" />
          {{ tx('adminEmail') }}
        </span>
        <input
          v-model="form.email"
          required
          type="email"
          maxlength="120"
          dir="ltr"
          autocomplete="off"
          class="mt-2 w-full rounded-2xl border border-[#e2d0b6] bg-white/70 px-4 py-3"
        />
      </label>
      <div class="flex items-end">
        <button class="btn btn-primary min-h-12 w-full px-5 py-3 sm:w-auto" type="submit" :disabled="busy" :aria-busy="busy">
          <RingLoader v-if="busy" size="sm" tone="light" />
          <template v-else>
            <AdminIcon name="plus" class="h-4 w-4" />
            <span>{{ tx('addAdmin') }}</span>
          </template>
        </button>
      </div>
    </form>
    <p v-if="invalid" class="mt-3 text-sm text-error">{{ tx('adminInvalid') }}</p>
    <p v-if="status" class="mt-3 text-sm text-[#5b433c]">{{ status }}</p>

    <div v-if="loading" class="mt-6 flex justify-center">
      <RingLoader />
    </div>
    <ul v-else class="mt-6 space-y-3">
      <li v-for="admin in admins" :key="admin.email" class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/55 px-4 py-3">
        <div class="flex items-start gap-2">
          <AdminIcon name="user" class="mt-1 h-4 w-4 shrink-0 text-[#9a7340]" />
          <div>
            <p class="break-all" dir="ltr">{{ admin.email }}</p>
            <p v-if="admin.owner" class="text-sm text-[#9a7340]">{{ tx('ownerAdmin') }}</p>
          </div>
        </div>
        <button
          v-if="owner && !admin.owner"
          class="btn btn-secondary min-h-10 px-4 py-2 text-sm"
          type="button"
          :disabled="busy"
          @click="emit('remove', admin.email)"
        >
          <AdminIcon name="trash" class="h-4 w-4" />
          {{ tx('removeAdmin') }}
        </button>
      </li>
    </ul>
  </section>
</template>
