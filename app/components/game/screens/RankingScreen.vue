<script setup lang="ts">
import { countRegularRounds, getBestRound, getRanking, type Game } from '#shared/game/game'

/** End of the game. */
const { game } = defineProps<{ game: Game }>()
const emit = defineEmits<{ replay: [], changeSettings: [] }>()

const ranking = computed(() => getRanking(game))
const bestRound = computed(() => getBestRound(game))
const hasTieBreak = computed(() => game.results.length > countRegularRounds(game.settings))
</script>

<template>
  <div class="flex flex-1 flex-col justify-center gap-8">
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
    <button type="button" class="button-primary" @click="emit('replay')">
      Rejouer
    </button>
    <button type="button" class="button-secondary" @click="emit('changeSettings')">
      Changer les réglages
    </button>
  </div>
</template>
