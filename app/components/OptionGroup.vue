<script setup lang="ts" generic="T extends string | number">
defineProps<{
  legend: string
  options: { value: T, label: string, description?: string }[]
}>()

const selected = defineModel<T>({ required: true })
const name = useId()
</script>

<template>
  <fieldset>
    <legend class="mb-3 font-display text-2xl">
      {{ legend }}
    </legend>
    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,var(--option-width,9rem)),1fr))] gap-2">
      <label
        v-for="option in options"
        :key="option.value"
        class="cursor-pointer rounded-sm border-2 border-velvet-light bg-velvet-deep px-4 py-3 has-checked:border-bulb has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-bulb"
      >
        <input v-model="selected" type="radio" :name="name" :value="option.value" class="sr-only">
        <span class="font-bold">{{ option.label }}</span>
        <span v-if="option.description" class="mt-1 block text-sm text-rose">{{ option.description }}</span>
      </label>
    </div>
  </fieldset>
</template>
