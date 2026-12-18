<script setup lang="ts">
import type { Movie } from '#shared/types/movie'

defineProps<{ movie: Movie }>()
</script>

<template>
  <!-- The site header is hidden while this is displayed: see SiteHeader. On wide screens, the title leaves room for the quit button. -->
  <article
    data-round-movie
    class="grid content-start gap-4 wide:grid-cols-[auto_minmax(0,1fr)] wide:grid-rows-[auto_1fr] wide:gap-x-8"
  >
    <h2 class="text-center font-display text-3xl leading-tight text-balance wrap-break-word wide:col-start-2 wide:pr-32 wide:text-left md:text-5xl">
      {{ movie.title }}
    </h2>
    <img
      :key="movie.id"
      :src="movie.posterUrl"
      :alt="`Affiche du film ${movie.title}`"
      width="780"
      height="1170"
      fetchpriority="high"
      class="round-poster mx-auto aspect-2/3 rounded-sm bg-velvet-deep object-cover shadow-2xl shadow-black/50 wide:col-start-1 wide:row-span-2 wide:row-start-1"
    >
    <div class="flex flex-col gap-3 wide:col-start-2 md:text-lg">
      <p v-if="movie.originalTitle !== movie.title" class="text-rose wrap-break-word">
        <cite>{{ movie.originalTitle }}</cite>
      </p>
      <p>{{ [movie.year, ...movie.directors].filter(Boolean).join(', ') }}</p>
      <p v-if="movie.cast.length">
        <span class="text-rose">Avec</span> {{ movie.cast.join(', ') }}
      </p>
      <p v-if="movie.overview" class="leading-relaxed">
        {{ movie.overview }}
      </p>
    </div>
  </article>
</template>
