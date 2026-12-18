<script setup lang="ts">
const {
  state,
  nextTurn,
  isMovieLoading,
  movieError,
  start,
  quit,
  drawMovie,
  startTimer,
  stopTimer,
  chooseFinder,
  resumeTimer,
  correctResult,
  endTurn,
} = useGame()

const lastResult = computed(() => state.game?.results.at(-1))
const isCorrecting = ref(false)
const isMovieShown = computed(() => state.round !== null && ['movie', 'playing'].includes(state.step))

function applyCorrection(found: boolean, finder: number | null) {
  correctResult(found, finder)
  isCorrecting.value = false
}

function confirmQuit() {
  if (!window.confirm('Quitter la partie ? Les scores seront perdus.')) return
  isCorrecting.value = false
  quit()
}

// Each step replaces the screen: go back to the top, and tell screen readers.
const screen = useTemplateRef('screen')
watch([() => state.game, () => state.step, isCorrecting], async () => {
  await nextTick()
  window.scrollTo(0, 0)
  screen.value?.focus({ preventScroll: true })
})
</script>

<template>
  <GameSetup v-if="!state.game" :initial="state.lastSettings" @start="start" />
  <div v-else ref="screen" tabindex="-1" class="mx-auto flex w-full flex-1 flex-col outline-none" :class="isMovieShown ? 'max-w-5xl' : 'max-w-md'">
    <!-- At the top, away from the buttons used during a round. -->
    <button
      v-if="state.step === 'result' || nextTurn?.phase !== 'finished'"
      type="button"
      class="-mt-3 mb-3 relative cursor-pointer self-end py-3 text-rose underline hover:text-cream"
      @click="confirmQuit"
    >
      Quitter la partie
    </button>
    <section
      v-if="state.step === 'finder' && nextTurn && nextTurn.phase !== 'finished'"
      class="flex flex-1 flex-col justify-center gap-8"
    >
      <h2 class="text-center font-display text-4xl">
        Qui a trouvé ?
      </h2>
      <FinderChoice :names="state.game.settings.names" :mimer="nextTurn.participant" @choose="chooseFinder" />
      <button type="button" class="cursor-pointer py-3 text-rose underline hover:text-cream" @click="resumeTimer">
        Personne, revenir au chrono
      </button>
    </section>

    <div v-else-if="state.step === 'result' && state.round && lastResult" class="flex flex-1 flex-col justify-center gap-6">
      <template v-if="isCorrecting">
        <ResultCorrection :game="state.game" :result="lastResult" @correct="applyCorrection" />
        <button type="button" class="cursor-pointer py-3 text-rose underline hover:text-cream" @click="isCorrecting = false">
          Annuler
        </button>
      </template>
      <template v-else>
        <RoundResult :game="state.game" :result="lastResult" :movie-title="state.round.movie.title" />
        <button type="button" class="button-primary" @click="endTurn">
          {{ nextTurn?.phase === 'finished' ? 'Voir le classement' : 'Manche suivante' }}
        </button>
        <button type="button" class="button-secondary" @click="isCorrecting = true">
          Corriger le résultat
        </button>
      </template>
    </div>

    <template v-else-if="isMovieShown && state.round">
      <RoundMovie :movie="state.round.movie" class="flex-1 wide:-mt-12" />
      <RoundActions v-if="state.step === 'playing' && state.round.startedAt">
        <RoundTimer
          :started-at="state.round.startedAt"
          :duration-ms="state.game.settings.durationSeconds * 1000"
          @end="stopTimer(false)"
        />
        <div class="grid grid-cols-2 gap-3">
          <button type="button" class="button-secondary px-2" @click="stopTimer(false)">
            Abandonner
          </button>
          <button type="button" class="button-primary px-2" @click="stopTimer(true)">
            Trouvé !
          </button>
        </div>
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
      <template v-else>
        <FinalRanking :game="state.game" />
        <button type="button" class="button-primary" @click="start(state.game.settings)">
          Rejouer
        </button>
        <button type="button" class="button-secondary" @click="quit">
          Changer les réglages
        </button>
      </template>
    </div>
  </div>
</template>
