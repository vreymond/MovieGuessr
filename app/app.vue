<script setup lang="ts">
const { data: movie } = await useFetch('/api/movies/random')
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <SiteHeader />
    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 md:py-10">
      <MovieCard v-if="movie" :movie="movie" />
    </main>
  </div>
</template>
