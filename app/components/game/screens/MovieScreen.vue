<script setup lang="ts">
/** For the person who mimes: the movie, first with the choice to change it, then with the timer. */
const { round, durationMs } = defineProps<{
  round: Round
  durationMs: number
  isMovieLoading: boolean
  /** Empty when there is none. */
  error: string
}>()
const emit = defineEmits<{
  changeMovie: []
  start: []
  stop: [found: boolean]
}>()
</script>

<template>
  <!-- On wide screens, the movie moves up next to the quit button. -->
  <div class="flex flex-1 flex-col wide:-mt-12">
    <RoundMovie :movie="round.movie" class="flex-1" />
    <RoundActions v-if="round.startedAt">
      <RoundTimer :started-at="round.startedAt" :duration-ms="durationMs" @end="emit('stop', false)" />
      <div class="grid grid-cols-2 gap-3">
        <button type="button" class="button-secondary px-2" @click="emit('stop', false)">
          Abandonner
        </button>
        <button type="button" class="button-primary px-2" @click="emit('stop', true)">
          Trouvé !
        </button>
      </div>
    </RoundActions>
    <RoundActions v-else>
      <button type="button" class="button-primary" :aria-disabled="isMovieLoading" @click="emit('start')">
        Lancer le chrono
      </button>
      <button
        v-if="!round.isMovieChanged"
        type="button"
        class="button-secondary"
        :aria-disabled="isMovieLoading"
        @click="emit('changeMovie')"
      >
        {{ isMovieLoading ? 'Chargement…' : 'Changer de film (une seule fois)' }}
      </button>
      <ErrorMessage v-if="error" class="text-center">
        {{ error }}
      </ErrorMessage>
    </RoundActions>
  </div>
</template>
