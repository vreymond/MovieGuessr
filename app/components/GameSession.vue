<script setup lang="ts">
const { state, start, quit } = useGame()
</script>

<template>
  <GameSetup v-if="!state.game" :initial="state.lastSettings" @start="start" />
  <div v-else class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 text-center">
    <h2 class="font-display text-4xl">
      La partie est prête
    </h2>
    <p>{{ state.game.settings.names.join(', ') }}</p>
    <button type="button" class="button-secondary" @click="quit">
      Quitter la partie
    </button>
  </div>
</template>
