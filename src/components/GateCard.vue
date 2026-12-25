<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import InviteOtpCard from './InviteOtpCard.vue'
import { rememberInviteUnlock, previewInviteOtp } from '../lib/inviteAccess'
import { fetchInviteIdByOtp, normalizeInviteOtp } from '../lib/invites'

const router = useRouter()
const busy = ref(false)
const invalid = ref(false)
const failed = ref(false)

async function openWithOtp(value: string) {
  if (busy.value) return
  invalid.value = false
  failed.value = false
  const code = normalizeInviteOtp(value)
  if (!code) {
    invalid.value = true
    return
  }
  busy.value = true
  try {
    if (import.meta.env.DEV && code === previewInviteOtp) {
      rememberInviteUnlock('previewguest')
      await router.push('/invite/previewguest')
      return
    }
    const inviteId = await fetchInviteIdByOtp(code)
    if (!inviteId) {
      invalid.value = true
      return
    }
    rememberInviteUnlock(inviteId)
    await router.push(`/invite/${inviteId}`)
  } catch {
    failed.value = true
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <InviteOtpCard :busy="busy" :invalid="invalid" :failed="failed" @submit="openWithOtp" />
</template>
