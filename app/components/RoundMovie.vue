<script setup lang="ts">
import type { Movie } from '#shared/types/movie'

defineProps<{ movie: Movie }>()
</script>

<template>
  <article class="flex flex-col gap-4">
    <div class="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4">
      <img
        :key="movie.id"
        :src="movie.posterUrl"
        :alt="`Affiche du film ${movie.title}`"
        width="500"
        height="750"
        class="aspect-2/3 w-full rounded-sm bg-velvet-deep object-cover"
      >
      <div>
        <h2 class="font-display text-3xl leading-tight text-balance wrap-break-word">
          {{ movie.title }}
        </h2>
        <p v-if="movie.originalTitle !== movie.title" class="mt-1 text-rose wrap-break-word">
          <cite>{{ movie.originalTitle }}</cite>
        </p>
        <p class="mt-2">
          {{ [movie.year, ...movie.directors].filter(Boolean).join(', ') }}
        </p>
      </div>
    </div>
    <p v-if="movie.cast.length">
      <span class="text-rose">Avec</span> {{ movie.cast.join(', ') }}
    </p>
    <p v-if="movie.overview" class="leading-relaxed">
      {{ movie.overview }}
    </p>
  </article>
</template>
