<script setup lang="ts">
/** Shows the screen that matches the state of the game. The rules live in `useGame` and `shared/game`. */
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
const isMovieShown = computed(() => state.round !== null && (state.step === 'movie' || state.step === 'playing'))
/** The result of the last round stays on screen before the ranking, so that it can be corrected. */
const isRankingShown = computed(() => nextTurn.value?.phase === 'finished' && state.step !== 'result')

function confirmQuit() {
  if (window.confirm('Quitter la partie ? Les scores seront perdus.')) quit()
}

const container = useTemplateRef('container')
useScreenChange(() => [state.game, state.step], container)
</script>

<template>
  <GameSetup v-if="!state.game" :initial="state.lastSettings" @start="start" />
  <div
    v-else
    ref="container"
    tabindex="-1"
    class="mx-auto flex w-full flex-1 flex-col outline-none"
    :class="isMovieShown ? 'max-w-5xl' : 'max-w-md'"
  >
    <!-- At the top, away from the buttons used during a round. -->
    <button v-if="!isRankingShown" type="button" class="button-link relative -mt-3 mb-3 self-end" @click="confirmQuit">
      Quitter la partie
    </button>

    <RankingScreen v-if="isRankingShown" :game="state.game" @replay="start(state.game.settings)" @change-settings="quit" />
    <ResultScreen
      v-else-if="state.step === 'result' && state.round && lastResult"
      :game="state.game"
      :result="lastResult"
      :movie-title="state.round.movie.title"
      :is-last-round="nextTurn?.phase === 'finished'"
      @correct="correctResult"
      @next="endTurn"
    />
    <template v-else-if="nextTurn && nextTurn.phase !== 'finished'">
      <FinderScreen
        v-if="state.step === 'finder'"
        :names="state.game.settings.names"
        :mimer="nextTurn.participant"
        @choose="chooseFinder"
        @resume="resumeTimer"
      />
      <MovieScreen
        v-else-if="isMovieShown && state.round"
        :round="state.round"
        :duration-ms="state.game.settings.durationSeconds * 1000"
        :is-movie-loading="isMovieLoading"
        :error="movieError"
        @change-movie="drawMovie"
        @start="startTimer"
        @stop="stopTimer"
      />
      <TurnScreen
        v-else
        :game="state.game"
        :participant="nextTurn.participant"
        :is-tie-break="nextTurn.phase === 'tie-break'"
        :is-movie-loading="isMovieLoading"
        :error="movieError"
        @draw-movie="drawMovie"
      />
    </template>
  </div>
</template>
