<script setup lang="ts">
import type { Game, RoundResult } from '#shared/game/game'

/** After a round: points and scores, with a way to correct a mistake before going on. */
defineProps<{
  game: Game
  /** Last result of the game. */
  result: RoundResult
  movieTitle: string
  isLastRound: boolean
}>()
const emit = defineEmits<{
  correct: [found: boolean, finder: number | null]
  next: []
}>()

const isCorrecting = ref(false)

function correct(found: boolean, finder: number | null) {
  emit('correct', found, finder)
  isCorrecting.value = false
}

const container = useTemplateRef('container')
useScreenChange(isCorrecting, container)
</script>

<template>
  <div ref="container" tabindex="-1" class="flex flex-1 flex-col justify-center gap-6 outline-none">
    <template v-if="isCorrecting">
      <ResultCorrection :game="game" :result="result" @correct="correct" />
      <button type="button" class="button-link" @click="isCorrecting = false">
        Annuler
      </button>
    </template>
    <template v-else>
      <RoundResult :game="game" :result="result" :movie-title="movieTitle" />
      <button type="button" class="button-primary" @click="emit('next')">
        {{ isLastRound ? 'Voir le classement' : 'Manche suivante' }}
      </button>
      <button type="button" class="button-secondary" @click="isCorrecting = true">
        Corriger le résultat
      </button>
    </template>
  </div>
</template>
