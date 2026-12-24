# Architecture

Where things are, how they work together, and what to know before changing them.

## Overview

| Folder | Runs in | Content |
| --- | --- | --- |
| `app/` | Browser, and server for the first display | Pages, components, state of the game |
| `server/` | Server | Movie API, the only code that talks to TMDB |
| `shared/` | Both | Rules of the game, and types used on both sides |
| `tests/` | Vitest | One folder per folder above |

```text
Browser                                        Server
pages ── components ── composables ── HTTP ──> server/api ── server/services ── TMDB
                            │                                       │
                       shared/game                         server/data (movie lists)
```

The browser never calls the TMDB API: the token stays on the server. Only the posters come straight from the TMDB image host.

## Game

- **Rules:** `shared/game/` contains pure functions, without Vue or browser code. Turns, scores, tie-breaks, and ranking are always computed from the list of results. Nothing else is stored, so they cannot disagree.
- **Steps:** `app/composables/useGame.ts` goes from one step of a round to the next. Its header shows the order.
- **Screens:** `app/components/game/GameSession.vue` shows one file of `game/screens/` at a time.
- **Timer:** the remaining time comes from the start date, not from counted ticks. A locked phone or a reload does not change it.
- **Saving:** the state is written to `localStorage` after each change.

| Step | Screen |
| --- | --- |
| `turn` | `TurnScreen`, or `RankingScreen` once the game is over |
| `movie`, `playing` | `MovieScreen` |
| `finder` | `FinderScreen`, with three players or more in players mode, except during a tie-break |
| `result` | `ResultScreen` |

| File in `app/utils/` | Role |
| --- | --- |
| `game-state.ts` | What is kept about the game |
| `game-state-validation.ts` | Refuses damaged data |
| `saved-game.ts` | Reads and writes the browser storage |

## Movies

`GET /api/movies/random` is described in the [README](../README.md#api). A request goes through these files:

1. `server/middleware/client-address.ts` finds the address of the client.
2. `server/api/movies/random.get.ts` checks the request limit and the parameters.
3. `server/services/random-movie.ts` picks a movie.
4. `server/services/tmdb.ts` calls TMDB, and turns its answers into a `Movie` or a `TmdbError`.

The lists of `server/data/movies/` are explained in [movie-levels.md](movie-levels.md).

## Conventions

- Nuxt imports components, composables, and `app/utils/` by itself. Other files use explicit imports.
- Component folders only sort the files: `<RoundTimer>` keeps its name wherever it is.
- `#shared` points to `shared/`, and `~~` to the root of the project. Tests only know `#shared`.
- The interface is in French. Code, comments, and documentation are in English.
- Comments explain a reason or a trap, not what the code already says.

## Before changing something

| Change | Also do |
| --- | --- |
| Format of `GameState` | Update the validation, and increase `VERSION` in `saved-game.ts` |
| `MAX_EXCLUDED_MOVIES` | Keep it below the size of the smallest list. A test checks it |
| Resource from another site | Add it to the content security policy in `nuxt.config.ts`. Only a production build applies it |
| Height of something on the movie screen | Adjust `round-poster` in `app/assets/css/main.css`, which reserves room for the title and the buttons |
| Page that must open offline | Prerender it with `routeRules` in `nuxt.config.ts`. It must be the same for everyone |

The service worker, the security headers, and the offline mode only exist in a production build: use `npm run build`, then `npm run preview`.
