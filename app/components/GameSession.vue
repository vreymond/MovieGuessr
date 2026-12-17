<script setup lang="ts">
const { state, nextTurn, start, quit } = useGame()

function confirmQuit() {
  if (window.confirm('Quitter la partie ? Les scores seront perdus.')) quit()
}
</script>

<template>
  <GameSetup v-if="!state.game" :initial="state.lastSettings" @start="start" />
  <div v-else class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8">
    <TurnAnnouncement
      v-if="nextTurn && nextTurn.phase !== 'finished'"
      :game="state.game"
      :participant="nextTurn.participant"
      :is-tie-break="nextTurn.phase === 'tie-break'"
    />
    <button type="button" class="button-secondary" @click="confirmQuit">
      Quitter la partie
    </button>
  </div>
</template>
