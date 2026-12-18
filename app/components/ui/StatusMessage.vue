<script setup lang="ts">
defineProps<{ title: string, text: string }>()
</script>

<template>
  <div class="mx-auto max-w-md py-16 text-center">
    <h2 class="font-display text-3xl text-balance">
      {{ title }}
    </h2>
    <p class="mt-3 text-rose">
      {{ text }}
    </p>
  </div>
</template>
