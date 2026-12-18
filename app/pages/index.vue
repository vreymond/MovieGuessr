<script setup lang="ts">
const GAME_LABELS: Record<GameStatus, string> = {
  none: 'Nouvelle partie',
  running: 'Reprendre la partie',
  finished: 'Voir le classement',
}
const gameStatus = ref<GameStatus>('none')

onMounted(() => {
  gameStatus.value = getGameStatus(readSavedState())
})

function startNewGame() {
  const isConfirmed = gameStatus.value !== 'running'
    || window.confirm('Commencer une nouvelle partie ? Les scores de la partie en cours seront perdus.')
  if (!isConfirmed) return
  clearSavedGame()
  return navigateTo('/game')
}

// Only exists in the browser, once the service worker is registered.
const { $pwa } = useNuxtApp()
</script>

<template>
  <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 py-6">
    <div v-if="$pwa?.needRefresh" role="status" class="flex flex-col gap-3 text-center">
      <p>Une nouvelle version est disponible.</p>
      <button type="button" class="button-secondary" @click="$pwa.updateServiceWorker(true)">
        Mettre à jour
      </button>
    </div>
    <h2 class="text-center font-display text-4xl text-balance">
      Faites deviner des films à vos amis
    </h2>
    <div class="flex flex-col gap-3">
      <NuxtLink to="/game" class="button-primary">
        {{ GAME_LABELS[gameStatus] }}
      </NuxtLink>
      <button v-if="gameStatus !== 'none'" type="button" class="button-secondary" @click="startNewGame">
        Nouvelle partie
      </button>
      <p class="text-center text-rose">
        En équipes ou chacun pour soi, avec chrono et scores.
      </p>
    </div>
    <div class="flex flex-col gap-3">
      <NuxtLink to="/quick" class="button-secondary">
        Partie rapide
      </NuxtLink>
      <p class="text-center text-rose">
        Un film au hasard, sans score.
      </p>
    </div>
  </div>
</template>
