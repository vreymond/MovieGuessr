<script setup lang="ts">
const hasSavedGame = ref(false)

onMounted(() => {
  hasSavedGame.value = readSavedState().game !== null
})
</script>

<template>
  <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 py-6">
    <h2 class="text-center font-display text-4xl text-balance">
      Faites deviner des films à vos amis
    </h2>
    <div class="flex flex-col gap-3">
      <NuxtLink to="/game" class="button-primary">
        {{ hasSavedGame ? 'Reprendre la partie' : 'Nouvelle partie' }}
      </NuxtLink>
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
