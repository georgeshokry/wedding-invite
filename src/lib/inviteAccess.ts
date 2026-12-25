const unlockPrefix = 'wedding-invite-unlock:'

export const previewInviteOtp = '123456'

function unlockKey(inviteId: string) {
  return `${unlockPrefix}${inviteId}`
}

export function isInviteUnlocked(inviteId: string) {
  if (!inviteId) return false
  try {
    return sessionStorage.getItem(unlockKey(inviteId)) === '1'
  } catch {
    return false
  }
}

export function rememberInviteUnlock(inviteId: string) {
  if (!inviteId) return
  try {
    sessionStorage.setItem(unlockKey(inviteId), '1')
  } catch {
    // Private browsing can block storage; the current page can still open.
  }
}
