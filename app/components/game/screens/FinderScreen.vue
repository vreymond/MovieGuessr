<script setup lang="ts">
/** With three players or more: asks who found the movie, since that player scores too. */
defineProps<{ names: string[], mimer: number }>()
const emit = defineEmits<{ choose: [finder: number], resume: [] }>()
</script>

<template>
  <section class="flex flex-1 flex-col justify-center gap-8">
    <h2 class="text-center font-display text-4xl">
      Qui a trouvé ?
    </h2>
    <FinderChoice :names="names" :mimer="mimer" @choose="finder => emit('choose', finder)" />
    <button type="button" class="button-link" @click="emit('resume')">
      Personne, revenir au chrono
    </button>
  </section>
</template>
