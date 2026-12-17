<script setup lang="ts">
import { countRegularRounds, type Game } from '#shared/game/game'
import { MAX_POINTS } from '#shared/game/points'

const { game, participant, isTieBreak } = defineProps<{
  game: Game
  participant: number
  isTieBreak: boolean
}>()

const title = computed(() => isTieBreak
  ? 'Départage'
  : `Manche ${game.results.length + 1} sur ${countRegularRounds(game.settings)}`)
const stakes = computed(() => isTieBreak
  ? 'Le film trouvé le plus vite l’emporte.'
  : `${LEVEL_LABELS[game.settings.level].label}, ${MAX_POINTS[game.settings.level]} points au maximum.`)
</script>

<template>
  <section class="flex flex-col gap-4 text-center">
    <p class="text-lg text-rose">
      {{ title }}
    </p>
    <h2 class="font-display text-5xl text-balance wrap-break-word">
      {{ game.settings.names[participant] }}
    </h2>
    <p>
      {{ game.settings.mode === 'teams' ? 'Donnez le téléphone à la personne qui mime.' : 'Prenez le téléphone, c’est à vous de mimer.' }}
      {{ stakes }}
    </p>
  </section>
</template>
