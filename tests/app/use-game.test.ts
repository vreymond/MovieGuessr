import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, effectScope, nextTick, onScopeDispose, reactive, ref, watch, type EffectScope } from 'vue'
import { getScores, type GameSettings } from '../../shared/game/game'
import { useCountdown } from '../../app/composables/useCountdown'
import { useGame } from '../../app/composables/useGame'
import { NO_GAME } from '../../app/utils/game-state'
import { MOVIE_TIMEOUT_MS } from '../../app/utils/movie-request'
import { readSavedState, writeSavedState } from '../../app/utils/saved-game'

const DURATION = 60_000
const teams: GameSettings = { mode: 'teams', names: ['A', 'B'], level: 'easy', durationSeconds: 60, turnsEach: 1 }
const players: GameSettings = { ...teams, mode: 'players', names: ['A', 'B', 'C'] }

const fetchMovie = vi.fn()
const enableSignals = vi.fn()
let scope: EffectScope

/** Opens the game page. Called again, it acts like a page reload. */
async function openGame() {
  await nextTick()
  scope?.stop()
  scope = effectScope()
  return scope.run(useGame)!
}

async function openRound(settings: GameSettings) {
  const game = await openGame()
  game.start(settings)
  await game.drawMovie()
  game.startTimer()
  return game
}

beforeEach(() => {
  vi.useFakeTimers({ now: 1_000_000 })
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  })
  vi.stubGlobal('navigator', { onLine: true })
  vi.stubGlobal('document', new EventTarget())

  // Nuxt imports these by itself in the application.
  const autoImports = { computed, onScopeDispose, reactive, ref, watch, NO_GAME, MOVIE_TIMEOUT_MS, readSavedState, writeSavedState, enableSignals }
  for (const [name, value] of Object.entries(autoImports)) vi.stubGlobal(name, value)

  let id = 0
  fetchMovie.mockImplementation(async () => ({
    id: ++id, title: `Movie ${id}`, originalTitle: `Movie ${id}`, year: 2000, genres: [], directors: [], cast: [],
    overview: null, rating: 7, voteCount: 1000, posterUrl: '/poster.jpg',
  }))
  vi.stubGlobal('$fetch', fetchMovie)
})

afterEach(() => {
  scope.stop()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

describe('round', () => {
  it('goes from the turn to the result, then to the next team', async () => {
    const game = await openGame()
    game.start(teams)
    expect(game.state.step).toBe('turn')
    await game.drawMovie()
    expect(game.state).toMatchObject({ step: 'movie', round: { movie: { id: 1 }, startedAt: null } })
    game.startTimer()
    expect(game.state.step).toBe('playing')
    expect(enableSignals).toHaveBeenCalledOnce()

    vi.advanceTimersByTime(12_000)
    game.stopTimer(true)
    expect(game.state.step).toBe('result')
    expect(game.state.game?.results).toEqual([{ participant: 0, found: true, finder: null, elapsedMs: 12_000 }])

    game.endTurn()
    expect(game.state).toMatchObject({ step: 'turn', round: null })
    expect(game.nextTurn.value).toEqual({ phase: 'regular', participant: 1 })
  })

  it('asks who found the movie in players mode, without counting that time', async () => {
    const game = await openRound(players)
    vi.advanceTimersByTime(5_000)
    game.stopTimer(true)
    expect(game.state.step).toBe('finder')
    expect(game.state.game?.results).toEqual([])

    vi.advanceTimersByTime(8_000)
    game.chooseFinder(2)
    expect(game.state.step).toBe('result')
    expect(game.state.game?.results).toEqual([{ participant: 0, found: true, finder: 2, elapsedMs: 5_000 }])
  })

  it('does not ask who found the movie with two players, and only the one who mimes scores', async () => {
    const game = await openRound({ ...players, names: ['A', 'B'] })
    game.stopTimer(true)
    expect(game.state.step).toBe('result')
    expect(game.state.game?.results).toEqual([{ participant: 0, found: true, finder: null, elapsedMs: 0 }])
    expect(getScores(game.state.game!)).toEqual([100, 0])
  })

  it('returns to the timer, which never stopped, when nobody found after all', async () => {
    const game = await openRound(players)
    vi.advanceTimersByTime(5_000)
    game.stopTimer(true)
    vi.advanceTimersByTime(3_000)
    game.resumeTimer()
    expect(game.state).toMatchObject({ step: 'playing', round: { elapsedMs: null } })

    vi.advanceTimersByTime(2_000)
    game.stopTimer(false)
    expect(game.state.game?.results).toEqual([{ participant: 0, found: false, finder: null, elapsedMs: 10_000 }])
  })

  it('does not ask who found the movie during a tie-break', async () => {
    const game = await openGame()
    game.start(players)
    for (let round = 0; round < 3; round++) {
      await game.drawMovie()
      game.startTimer()
      game.stopTimer(false)
      game.endTurn()
    }
    expect(game.nextTurn.value).toEqual({ phase: 'tie-break', participant: 0 })
    await game.drawMovie()
    game.startTimer()
    game.stopTimer(true)
    expect(game.state.step).toBe('result')
  })

  it('corrects the last result until the next turn, and keeps the measured time', async () => {
    const game = await openRound(players)
    vi.advanceTimersByTime(5_000)
    game.stopTimer(false)
    game.correctResult(true, 1)
    const corrected = [{ participant: 0, found: true, finder: 1, elapsedMs: 5_000 }]
    expect(game.state.game?.results).toEqual(corrected)

    game.endTurn()
    game.correctResult(false, null)
    expect(game.state.game?.results).toEqual(corrected)
  })
})

describe('movie', () => {
  it('can be changed only once, and is not proposed again', async () => {
    const game = await openGame()
    game.start(teams)
    await game.drawMovie()
    await game.drawMovie()
    expect(game.state.round).toMatchObject({ movie: { id: 2 }, isMovieChanged: true })
    expect(fetchMovie).toHaveBeenLastCalledWith('/api/movies/random', expect.objectContaining({ query: { level: 'easy', exclude: '1' } }))

    await game.drawMovie()
    expect(fetchMovie).toHaveBeenCalledTimes(2)
    expect(game.state.round?.movie.id).toBe(2)
  })

  it('cannot be changed once the timer started', async () => {
    const game = await openRound(teams)
    await game.drawMovie()
    expect(fetchMovie).toHaveBeenCalledTimes(1)
  })

  it('is requested once when the button is pressed twice', async () => {
    const game = await openGame()
    game.start(teams)
    await Promise.all([game.drawMovie(), game.drawMovie()])
    expect(fetchMovie).toHaveBeenCalledTimes(1)
  })

  it.each([
    [true, 'Impossible de charger un film.'],
    [false, 'Vous êtes hors connexion.'],
  ])('shows an error when the request fails (online: %s), then can be requested again', async (onLine, message) => {
    vi.stubGlobal('navigator', { onLine })
    const game = await openGame()
    game.start(teams)
    fetchMovie.mockRejectedValueOnce(new Error('failed'))
    await game.drawMovie()
    expect(game.movieError.value).toContain(message)
    expect(game.state).toMatchObject({ step: 'turn', round: null })

    await game.drawMovie()
    expect(game.movieError.value).toBe('')
    expect(game.state.step).toBe('movie')
  })

  it('is kept when its replacement fails, which can be tried again', async () => {
    const game = await openGame()
    game.start(teams)
    await game.drawMovie()
    fetchMovie.mockRejectedValueOnce(new Error('failed'))
    await game.drawMovie()
    expect(game.state.round).toMatchObject({ movie: { id: 1 }, isMovieChanged: false })
  })

  it('is ignored when the players quit while it was loading', async () => {
    const game = await openGame()
    game.start(teams)
    const loading = game.drawMovie()
    game.quit()
    await loading
    expect(game.state).toMatchObject({ game: null, round: null, playedMovieIds: [] })
    expect(game.isMovieLoading.value).toBe(false)
  })
})

describe('new game', () => {
  it.each(['turn', 'movie', 'playing', 'finder', 'result'])('can start after quitting at the step "%s"', async (step) => {
    const game = await openGame()
    game.start(players)
    if (step !== 'turn') await game.drawMovie()
    if (!['turn', 'movie'].includes(step)) game.startTimer()
    if (['finder', 'result'].includes(step)) game.stopTimer(true)
    if (step === 'result') game.chooseFinder(1)
    expect(game.state.step).toBe(step)

    game.quit()
    expect(game.state).toMatchObject({ game: null, round: null, lastSettings: players })
    game.start(teams)
    expect(game.state).toMatchObject({ step: 'turn', round: null, game: { settings: teams, results: [] } })
  })

  it.each(['success', 'failure'])('does not wait for the movie of the previous game (%s)', async (outcome) => {
    const game = await openGame()
    game.start(teams)
    const answer = await fetchMovie()
    let settle = () => {}
    fetchMovie.mockImplementationOnce(() => new Promise((resolve, reject) => {
      settle = () => outcome === 'success' ? resolve(answer) : reject(new Error('failed'))
    }))
    const oldRequest = game.drawMovie()
    game.quit()
    game.start(teams)

    const newRequest = game.drawMovie()
    settle()
    await oldRequest
    await newRequest
    expect(game.state).toMatchObject({ step: 'movie', round: { movie: { id: 2 }, isMovieChanged: false } })
    expect(game.movieError.value).toBe('')
    expect(game.isMovieLoading.value).toBe(false)
  })
})

describe('reload', () => {
  const openCountdown = (startedAt: number) => scope.run(() => useCountdown(startedAt, DURATION))!

  it('resumes the round, with the time that passed meanwhile', async () => {
    await openRound(teams)
    vi.advanceTimersByTime(10_000)
    const game = await openGame()
    expect(game.state).toMatchObject({ step: 'playing', round: { movie: { id: 1 } } })

    vi.advanceTimersByTime(5_000)
    expect(openCountdown(game.state.round!.startedAt!).value).toBe(DURATION - 15_000)
    game.stopTimer(true)
    expect(game.state.game?.results[0]?.elapsedMs).toBe(15_000)
  })

  it('never counts more than the duration when the time ran out meanwhile', async () => {
    await openRound(teams)
    await nextTick()
    vi.advanceTimersByTime(DURATION * 10)
    const game = await openGame()
    expect(openCountdown(game.state.round!.startedAt!).value).toBe(0)
    game.stopTimer(false)
    expect(game.state.game?.results).toEqual([{ participant: 0, found: false, finder: null, elapsedMs: DURATION }])
  })

  it('still asks who found the movie, with the measured time', async () => {
    const before = await openRound(players)
    vi.advanceTimersByTime(5_000)
    before.stopTimer(true)
    const game = await openGame()
    expect(game.state.step).toBe('finder')
    game.chooseFinder(1)
    expect(game.state.game?.results[0]).toMatchObject({ finder: 1, elapsedMs: 5_000 })
  })
})
