<script setup lang="ts">
const { startedAt, durationMs } = defineProps<{ startedAt: number, durationMs: number }>()
const emit = defineEmits<{ end: [] }>()

const LAST_SECONDS = 10

const remainingMs = useCountdown(startedAt, durationMs)
const remainingSeconds = computed(() => Math.ceil(remainingMs.value / 1000))
const isEnding = computed(() => remainingSeconds.value <= LAST_SECONDS)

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
