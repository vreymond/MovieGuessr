<script setup lang="ts">
const { names, mimer } = defineProps<{ names: string[], mimer: number }>()
const emit = defineEmits<{ choose: [finder: number] }>()

const finders = computed(() => names
  .map((name, index) => ({ name, index }))
  .filter(({ index }) => index !== mimer))
</script>

<template>
  <ul class="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-3">
    <li v-for="{ name, index } in finders" :key="index" class="flex">
      <button type="button" class="button-secondary w-full wrap-anywhere" @click="emit('choose', index)">
        {{ name }}
      </button>
    </li>
  </ul>
</template>
