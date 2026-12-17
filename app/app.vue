<script setup lang="ts">
const { movie, isLoading, loadAnother } = await useRandomMovie()
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <SiteHeader />
    <main class="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 md:py-10">
      <div class="flex-1">
        <MovieCard v-if="movie" :movie="movie" />
      </div>
      <!-- Always at hand at the bottom of the screen, whatever the synopsis length. -->
      <div class="pointer-events-none sticky bottom-0 mt-6 pb-4 text-center">
        <button
          type="button"
          class="pointer-events-auto w-full max-w-sm cursor-pointer rounded-sm bg-bulb px-8 py-4 text-lg font-bold text-ink shadow-lg shadow-black/40 transition-colors hover:bg-cream aria-disabled:cursor-progress aria-disabled:bg-rose"
          :aria-disabled="isLoading"
          @click="loadAnother"
        >
          Nouveau film
        </button>
      </div>
    </main>
  </div>
</template>
