<script setup lang="ts">
import { countRegularRounds, type GameMode, type GameSettings } from '#shared/game/game'
import { MOVIE_LEVELS, type MovieLevel } from '#shared/types/movie-level'

/** Settings of a new game. Names and choices of the last game come back by themselves. */
const { initial } = defineProps<{ initial: GameSettings | null }>()
const emit = defineEmits<{ start: [settings: GameSettings] }>()

const mode = ref<GameMode>(initial?.mode ?? 'teams')
/** Each mode keeps its own names, so that switching back and forth loses nothing. */
const namesByMode = reactive<Record<GameMode, string[]>>({
  teams: ['Équipe 1', 'Équipe 2'],
  players: ['', '', ''],
})
if (initial) namesByMode[initial.mode] = [...initial.names]
const level = ref<MovieLevel>(initial?.level ?? 'easy')
const durationSeconds = ref(initial?.durationSeconds ?? 90)
const turnsEach = ref(initial?.turnsEach ?? 5)
const error = ref('')

const options = computed(() => GAME_MODES[mode.value])
const names = computed(() => namesByMode[mode.value])
const modeOptions = Object.entries(GAME_MODES).map(([value, { label, description }]) =>
  ({ value: value as GameMode, label, description }))
const levelOptions = MOVIE_LEVELS.map(value => ({ value, ...LEVEL_LABELS[value] }))
const durationOptions = DURATIONS.map(value => ({ value, label: `${value} s` }))
const turnOptions = TURN_COUNTS.map(value => ({ value, label: String(value) }))

const settings = computed<GameSettings>(() => ({
  mode: mode.value,
  names: names.value.map(name => name.trim()),
  level: level.value,
  durationSeconds: durationSeconds.value,
  turnsEach: turnsEach.value,
}))
const roundCount = computed(() => countRegularRounds(settings.value))
const maxMinutes = computed(() => Math.ceil(roundCount.value * (durationSeconds.value + SECONDS_BETWEEN_ROUNDS) / 60))

function addName() {
  names.value.push(mode.value === 'teams' ? `Équipe ${names.value.length + 1}` : '')
}

function submit() {
  const cleanNames = settings.value.names
  if (cleanNames.includes('')) {
    error.value = 'Donnez un nom à tout le monde.'
    return
  }
  if (new Set(cleanNames.map(name => name.toLocaleLowerCase('fr'))).size < cleanNames.length) {
    error.value = 'Chaque nom doit être différent.'
    return
  }
  error.value = ''
  emit('start', settings.value)
}

watch(mode, () => {
  error.value = ''
})
</script>

<template>
  <form class="mx-auto flex w-full max-w-2xl flex-col gap-8" novalidate @submit.prevent="submit">
    <h2 class="font-display text-4xl">
      Nouvelle partie
    </h2>

    <OptionGroup v-model="mode" legend="Mode de jeu" :options="modeOptions" class="[--option-width:16rem]" />

    <fieldset>
      <legend class="mb-3 font-display text-2xl">
        {{ mode === 'teams' ? 'Équipes' : 'Joueurs' }}
      </legend>
      <ul class="flex flex-col gap-2">
        <li v-for="(_, index) in names" :key="`${mode}-${index}`" class="flex gap-2">
          <input
            v-model="names[index]"
            type="text"
            autocomplete="off"
            :aria-label="`${options.nameLabel} ${index + 1}`"
            :placeholder="`${options.nameLabel} ${index + 1}`"
            :maxlength="MAX_NAME_LENGTH"
            class="min-w-0 flex-1 rounded-sm bg-cream px-4 py-3 text-ink placeholder:text-ink/60"
          >
          <button
            v-if="names.length > options.minNames"
            type="button"
            class="button-secondary px-4"
            :aria-label="`Retirer ${names[index] || `${options.nameLabel} ${index + 1}`}`"
            @click="names.splice(index, 1)"
          >
            Retirer
          </button>
        </li>
      </ul>
      <button v-if="names.length < options.maxNames" type="button" class="button-secondary mt-3" @click="addName">
        {{ mode === 'teams' ? 'Ajouter une équipe' : 'Ajouter un joueur' }}
      </button>
    </fieldset>

    <OptionGroup v-model="level" legend="Niveau" :options="levelOptions" class="[--option-width:14rem]" />
    <OptionGroup v-model="durationSeconds" legend="Durée d’une manche" :options="durationOptions" class="[--option-width:5rem]" />
    <OptionGroup
      v-model="turnsEach"
      :legend="mode === 'teams' ? 'Tours par équipe' : 'Tours par joueur'"
      :options="turnOptions"
      class="[--option-width:4rem]"
    />

    <div>
      <p class="mb-4 text-center text-rose">
        {{ roundCount }} manches, {{ maxMinutes }} min environ au maximum.
      </p>
      <ErrorMessage v-if="error" class="mb-3">
        {{ error }}
      </ErrorMessage>
      <button type="submit" class="button-primary w-full">
        Commencer
      </button>
    </div>
  </form>
</template>
