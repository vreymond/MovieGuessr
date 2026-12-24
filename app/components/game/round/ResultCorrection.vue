<script setup lang="ts">
import { countRegularRounds, isFinderScoring, type Game, type RoundResult } from '#shared/game/game'

const { game, result } = defineProps<{ game: Game, result: RoundResult }>()
const emit = defineEmits<{ correct: [found: boolean, finder: number | null] }>()

const needsFinder = computed(() =>
  isFinderScoring(game.settings) && game.results.length <= countRegularRounds(game.settings))
</script>

<template>
  <section class="flex flex-col gap-4">
    <h2 class="text-center font-display text-4xl">
      {{ needsFinder ? 'Qui a trouvé ?' : 'Le film a été trouvé ?' }}
    </h2>
    <FinderChoice
      v-if="needsFinder"
      :names="game.settings.names"
      :mimer="result.participant"
      @choose="finder => emit('correct', true, finder)"
    />
    <button v-else type="button" class="button-secondary" @click="emit('correct', true, null)">
      Oui, trouvé
    </button>
    <button type="button" class="button-secondary" @click="emit('correct', false, null)">
      {{ needsFinder ? 'Personne' : 'Non, pas trouvé' }}
    </button>
  </section>
</template>
