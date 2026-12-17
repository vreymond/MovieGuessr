<script setup lang="ts">
import type { Game, GameSettings } from '#shared/game/game'

const game = ref<Game | null>(null)

function start(settings: GameSettings) {
  game.value = { settings, results: [] }
}
</script>

<template>
  <GameSetup v-if="!game" @start="start" />
  <div v-else class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 text-center">
    <h2 class="font-display text-4xl">
      La partie est prête
    </h2>
    <p>{{ game.settings.names.join(', ') }}</p>
    <button type="button" class="button-secondary" @click="game = null">
      Quitter la partie
    </button>
  </div>
</template>
