import { computed, onMounted, onUnmounted, ref } from 'vue'
import { getMusicState, subscribeMusic, toggleMute } from '../lib/music'

export function useMusicControls() {
  const muted = ref(getMusicState().muted)
  const playing = ref(getMusicState().playing)
  const musicOff = computed(() => muted.value || !playing.value)
  let unsubscribe: (() => void) | undefined

  async function onToggleMute() {
    const state = await toggleMute()
    muted.value = state.muted
    playing.value = state.playing
  }

  onMounted(() => {
    unsubscribe = subscribeMusic((state) => {
      muted.value = state.muted
      playing.value = state.playing
    })
  })

  onUnmounted(() => {
    unsubscribe?.()
  })

  return { musicOff, onToggleMute }
}
