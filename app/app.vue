<script setup lang="ts">
const { movie, state, loadAnother } = await useRandomMovie()

const announcement = computed(() => {
  if (state.value === 'loading') return 'Chargement du film…'
  return state.value === 'ready' && movie.value ? `Film affiché : ${movie.value.title}` : ''
})
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <SiteHeader />
    <main class="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 md:py-10">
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
          class="pointer-events-auto w-full max-w-sm cursor-pointer rounded-sm bg-bulb px-8 py-4 text-lg font-bold text-ink shadow-lg shadow-black/40 transition-colors hover:bg-cream aria-disabled:cursor-progress aria-disabled:bg-rose"
          :aria-disabled="state === 'loading'"
          @click="loadAnother"
        >
          Nouveau film
        </button>
      </div>
    </main>
    <TmdbAttribution />
  </div>
</template>
