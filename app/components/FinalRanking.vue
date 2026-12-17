<script setup lang="ts">
import { countRegularRounds, getBestRound, getRanking, type Game } from '#shared/game/game'

const { game } = defineProps<{ game: Game }>()

const ranking = computed(() => getRanking(game))
const bestRound = computed(() => getBestRound(game))
const hasTieBreak = computed(() => game.results.length > countRegularRounds(game.settings))
</script>

<template>
  <section class="flex flex-col gap-6">
    <div class="text-center">
      <p class="text-lg text-rose">
        Victoire
      </p>
      <h2 class="font-display text-5xl text-balance wrap-break-word">
        {{ ranking[0]?.name }}
      </h2>
      <p v-if="hasTieBreak" class="mt-3">
        Égalité départagée par le film trouvé le plus vite.
      </p>
    </div>
    <ScoreList :ranking="ranking" />
    <p v-if="bestRound" class="text-center text-rose">
      Film trouvé le plus vite : {{ formatSeconds(bestRound.elapsedMs) }}, mimé par {{ game.settings.names[bestRound.participant] }}.
    </p>
  </section>
</template>
