<script setup lang="ts">
const { movie, state, loadAnother } = await useRandomMovie()

const announcement = computed(() => {
  if (state.value === 'loading') return 'Chargement du film…'
  return state.value === 'ready' && movie.value ? `Film affiché : ${movie.value.title}` : ''
})
</script>

<template>
  <div class="flex flex-1 flex-col">
    <p class="sr-only" role="status">
      {{ announcement }}
    </p>
    <div class="flex-1" :aria-busy="state === 'loading'">
      <MovieSkeleton v-if="state === 'loading'" />
      <MovieCard v-else-if="state === 'ready' && movie" :movie="movie" />
      <StatusMessage
        v-else-if="state === 'empty'"
        role="alert"
        title="Aucun film trouvé"
        text="Aucun film ne correspond aux critères. Relancez la recherche."
      />
      <StatusMessage
        v-else-if="state === 'offline'"
        role="alert"
        title="Vous êtes hors connexion"
        text="MovieGuessr a besoin d’Internet pour choisir un film. Réessayez une fois reconnecté."
      />
      <StatusMessage
        v-else
        role="alert"
        title="La projection est interrompue"
        text="Impossible de charger un film pour le moment. Réessayez dans quelques instants."
      />
    </div>
    <!-- Always at hand at the bottom of the screen, whatever the synopsis length. -->
    <div class="pointer-events-none sticky bottom-0 bg-linear-to-t from-velvet from-60% to-transparent pt-12 pb-4 text-center">
      <button
        type="button"
        class="pointer-events-auto button-primary w-full max-w-sm"
        :aria-disabled="state === 'loading'"
        @click="loadAnother"
      >
        Nouveau film
      </button>
    </div>
  </div>
</template>
