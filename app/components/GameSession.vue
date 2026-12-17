<script setup lang="ts">
const { state, nextTurn, isMovieLoading, movieError, start, quit, drawMovie, startTimer } = useGame()

function confirmQuit() {
  if (window.confirm('Quitter la partie ? Les scores seront perdus.')) quit()
}

// Each step replaces the screen: go back to the top, and tell screen readers.
const screen = useTemplateRef('screen')
watch(() => state.step, async () => {
  await nextTick()
  window.scrollTo(0, 0)
  screen.value?.focus({ preventScroll: true })
})
</script>

<template>
  <GameSetup v-if="!state.game" :initial="state.lastSettings" @start="start" />
  <div v-else ref="screen" tabindex="-1" class="mx-auto flex w-full max-w-md flex-1 flex-col outline-none">
    <template v-if="state.round && state.step !== 'turn'">
      <RoundMovie :movie="state.round.movie" class="flex-1" />
      <RoundActions v-if="state.step === 'playing' && state.round.startedAt">
        <RoundTimer :started-at="state.round.startedAt" :duration-ms="state.game.settings.durationSeconds * 1000" />
      </RoundActions>
      <RoundActions v-else>
        <button type="button" class="button-primary" :aria-disabled="isMovieLoading" @click="startTimer">
          Lancer le chrono
        </button>
        <button
          v-if="!state.round.isMovieChanged"
          type="button"
          class="button-secondary"
          :aria-disabled="isMovieLoading"
          @click="drawMovie"
        >
          {{ isMovieLoading ? 'Chargement…' : 'Changer de film (une seule fois)' }}
        </button>
        <p v-if="movieError" role="alert" class="text-center font-bold text-bulb">
          {{ movieError }}
        </p>
      </RoundActions>
    </template>

    <div v-else class="flex flex-1 flex-col justify-center gap-8">
      <template v-if="nextTurn && nextTurn.phase !== 'finished'">
        <TurnAnnouncement
          :game="state.game"
          :participant="nextTurn.participant"
          :is-tie-break="nextTurn.phase === 'tie-break'"
        />
        <p v-if="movieError" role="alert" class="text-center font-bold text-bulb">
          {{ movieError }}
        </p>
        <button type="button" class="button-primary" :aria-disabled="isMovieLoading" @click="drawMovie">
          {{ isMovieLoading ? 'Chargement…' : 'Voir le film' }}
        </button>
      </template>
      <button type="button" class="button-secondary" @click="confirmQuit">
        Quitter la partie
      </button>
    </div>
  </div>
</template>
