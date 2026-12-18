<script setup lang="ts">
const { startedAt, durationMs } = defineProps<{ startedAt: number, durationMs: number }>()
const emit = defineEmits<{ end: [] }>()

const LAST_SECONDS = 10
const COUNTED_SECONDS = 5

const remainingMs = useCountdown(startedAt, durationMs)
const remainingSeconds = computed(() => Math.ceil(remainingMs.value / 1000))
const isEnding = computed(() => remainingSeconds.value <= LAST_SECONDS)

useWakeLock()

// One signal when the last seconds begin, then one per second, and a longer one at the end.
watch(remainingSeconds, (seconds) => {
  if (seconds === 0) signal(800, 440)
  else if (seconds === LAST_SECONDS || seconds <= COUNTED_SECONDS) signal(150)
})

// A reload during the round disables the sound until the next user action, wherever it is on the page.
onMounted(() => {
  document.addEventListener('pointerup', enableSignals)
  document.addEventListener('keydown', enableSignals)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerup', enableSignals)
  document.removeEventListener('keydown', enableSignals)
})

// Also ends the round at once when the time ran out while the page was closed.
onMounted(() => {
  watch(remainingMs, remaining => remaining === 0 && emit('end'), { immediate: true })
})
</script>

<template>
  <div class="text-center">
    <p
      role="timer"
      class="font-display text-6xl leading-none tabular-nums"
      :class="{ 'text-bulb': isEnding }"
    >
      {{ remainingSeconds }}<span class="sr-only"> secondes</span>
    </p>
    <div class="mt-3 h-2 rounded-sm bg-velvet-light" aria-hidden="true">
      <div
        class="h-full origin-left rounded-sm bg-bulb"
        :style="{ transform: `scaleX(${remainingMs / durationMs})` }"
      />
    </div>
    <p class="sr-only" role="status">
      {{ isEnding ? `Plus que ${LAST_SECONDS} secondes` : '' }}
    </p>
  </div>
</template>
