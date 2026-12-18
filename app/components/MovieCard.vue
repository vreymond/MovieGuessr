<script setup lang="ts">
import type { Movie } from '#shared/types/movie'

const { movie } = defineProps<{ movie: Movie }>()

const rating = computed(() => movie.rating.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
const votes = computed(() => movie.voteCount.toLocaleString('fr-FR'))

const credits = computed(() => [
  { label: 'Genres', names: movie.genres },
  { label: 'Réalisation', names: movie.directors },
  { label: 'Avec', names: movie.cast },
])
</script>

<template>
  <article class="grid gap-6 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] md:gap-10 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
    <img
      :key="movie.id"
      :src="movie.posterUrl"
      :alt="`Affiche du film ${movie.title}`"
      width="780"
      height="1170"
      fetchpriority="high"
      class="quick-poster mx-auto aspect-2/3 rounded-sm bg-velvet-deep object-cover shadow-2xl shadow-black/50"
    >
    <div class="min-w-0">
      <h2 class="font-display text-4xl leading-tight text-balance wrap-break-word lg:text-5xl">
        {{ movie.title }}
      </h2>
      <p v-if="movie.originalTitle !== movie.title" class="mt-2 text-lg text-rose wrap-break-word">
        Titre original : <cite>{{ movie.originalTitle }}</cite>
      </p>
      <p class="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <span>{{ movie.year ?? 'Année inconnue' }}</span>
        <span>
          <span class="sr-only">Note TMDB : </span>
          <strong class="text-2xl text-bulb">{{ rating }}</strong>/10
          <span class="text-sm text-rose">({{ votes }} votes sur TMDB)</span>
        </span>
      </p>
      <dl class="mt-6 space-y-3">
        <div v-for="{ label, names } in credits" :key="label" class="sm:grid sm:grid-cols-[7rem_1fr] sm:gap-4">
          <dt class="text-rose">
            {{ label }}
          </dt>
          <dd>{{ names.join(', ') || 'Non renseigné' }}</dd>
        </div>
      </dl>
      <h3 class="mt-6 text-rose">
        Synopsis
      </h3>
      <p class="mt-1 max-w-prose leading-relaxed">
        {{ movie.overview ?? 'Aucun synopsis disponible en français.' }}
      </p>
    </div>
  </article>
</template>
