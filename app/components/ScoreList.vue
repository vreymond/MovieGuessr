<script setup lang="ts">
import type { RankingEntry } from '#shared/game/game'

defineProps<{ ranking: RankingEntry[] }>()
</script>

<template>
  <ol class="divide-y divide-velvet-light rounded-sm bg-velvet-deep px-4">
    <li v-for="{ participant, name, score, rank } in ranking" :key="participant" class="flex items-baseline gap-3 py-3">
      <span class="w-6 shrink-0 text-rose">{{ rank }}<span class="sr-only">. </span></span>
      <span class="min-w-0 flex-1 font-bold wrap-break-word">{{ name }}</span>
      <span class="tabular-nums">{{ score }}<span class="sr-only"> points</span></span>
    </li>
  </ol>
</template>
