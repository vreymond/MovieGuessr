import type { GameMode } from '#shared/game/game'
import type { MovieLevel } from '#shared/types/movie-level'

interface ModeOptions {
  label: string
  description: string
  minNames: number
  maxNames: number
  nameLabel: string
}

export const GAME_MODES: Record<GameMode, ModeOptions> = {
  teams: {
    label: 'En équipes',
    description: 'L’équipe de la personne qui mime marque les points.',
    minNames: 2,
    maxNames: 6,
    nameLabel: 'Équipe',
  },
  players: {
    label: 'Chacun pour soi',
    description: 'La personne qui mime et celle qui trouve marquent les mêmes points. À deux, seule celle qui mime marque.',
    minNames: 2,
    maxNames: 12,
    nameLabel: 'Joueur',
  },
}

export const LEVEL_LABELS: Record<MovieLevel, { label: string, description: string }> = {
  'easy': { label: 'Facile', description: 'Un ou deux gestes suffisent.' },
  'medium': { label: 'Moyen', description: 'Très connus, mais il faut s’y reprendre.' },
  'hard': { label: 'Difficile', description: 'Titre ou scène durs à jouer.' },
  'very-hard': { label: 'Très difficile', description: 'Aucun geste évident.' },
}

export const DURATIONS = [60, 90, 120]
export const TURN_COUNTS = [1, 2, 3, 4, 5, 6, 8, 10]
/** Rough time to pass the phone and read the movie, to estimate the length of a game. */
export const SECONDS_BETWEEN_ROUNDS = 30
export const MAX_NAME_LENGTH = 20
