<script setup lang="ts">
import { countRegularRounds, getRanking, getRoundPoints, type Game, type RoundResult } from '#shared/game/game'

const { game, result, movieTitle } = defineProps<{
  game: Game
  /** Last result of the game. */
  result: RoundResult
  movieTitle: string
}>()

const isTieBreak = computed(() => game.results.length > countRegularRounds(game.settings))
const ranking = computed(() => getRanking(game))

const outcome = computed(() => {
  const { names } = game.settings
  const mimer = names[result.participant]!
  if (!result.found) return `Pas de point pour ${mimer}.`
  if (isTieBreak.value) return `Trouvé en ${formatSeconds(result.elapsedMs)} pour ${mimer}.`

  const points = getRoundPoints(game.settings, result)
  return result.finder === null
    ? `${points} points pour ${mimer}, en ${formatSeconds(result.elapsedMs)}.`
    : `${points} points chacun pour ${mimer} et ${names[result.finder]}, en ${formatSeconds(result.elapsedMs)}.`
})
</script>

<template>
  <section class="flex flex-col gap-6">
    <div class="text-center">
      <h2 class="font-display text-5xl">
        {{ result.found ? 'Trouvé !' : 'Pas trouvé' }}
      </h2>
      <p class="mt-3 text-rose wrap-break-word">
        <cite>{{ movieTitle }}</cite>
      </p>
      <p class="mt-3 text-lg wrap-break-word">
        {{ outcome }}
      </p>
    </div>
    <ScoreList :ranking="ranking" />
  </section>
</template>
