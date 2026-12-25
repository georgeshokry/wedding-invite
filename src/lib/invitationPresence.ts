import { ref } from 'vue'

export const invitationAvailable = ref(false)

export function setInvitationAvailable(value: boolean) {
  invitationAvailable.value = value
}
