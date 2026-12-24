# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Architecture guide for contributors, and `npm run check` to run every check at once.
- Individual games can be played by two players. Only the person who mimes scores, otherwise both would always be equal.

### Changed

- `GET /api/movies/random` accepts 250 excluded movies instead of 300, the same limit as the application.

### Fixed

- A saved game that is too old or damaged is deleted from the browser, instead of only being ignored.
- The timer starts on devices without audio support.

## [0.2.3] - 2026-12-18

### Added

- A game can be left at any time, even during a round, and the home page can start a new game while another one is saved.

### Changed

- The poster is much larger and sharper, above all for the person who mimes. The movie to mime takes the whole screen.

## [0.2.2] - 2026-12-18

### Changed

- Quick play finds a movie faster, with one request less to TMDB.

### Fixed

- Quick play opens at once with its loading screen, and shows an error when the movie takes more than 15 seconds.

### Security

- `GET /api/movies/random` accepts 60 requests per minute from the same address, and rejects an invalid `exclude` list.
- Production responses carry security headers, including a content security policy and protection against framing.

## [0.2.1] - 2026-12-18

### Fixed

- Vibration works again after a page reload during a round, and the sound comes back at the next tap.
- A new version no longer reloads the page during a round. The home page offers the update instead.
- The home page no longer offers to resume a finished game. It links to its ranking instead.
- A running game can be reopened without a connection. Only getting a new movie needs the network.
- A damaged saved game no longer makes the game page unusable. It is ignored.

## [0.2.0] - 2026-12-17

### Added

- Games with a timer and scores, for teams or individual players, with a choice of level, duration, and number of turns.
- Points that depend on the level and the time taken, tie-break rounds, and a final ranking.
- Games saved in the browser, to resume after a reload or a locked phone.
- Home page with a choice between a game and quick play. The random movie page moved to `/quick`.
- Lists of 2,080 well-known movies, sorted by how hard they are to mime.
- `level` and `exclude` parameters for `GET /api/movies/random`.

## [0.1.0] - 2026-12-17

### Added

- Initial project structure.
- Core project documentation.
- Environment variable sample (`.env.sample`).
- `NUXT_TMDB_ACCESS_TOKEN` variable in `.env.sample`, for The Movie Database (TMDB).
- Continuous integration workflow.
- Nuxt 4 application base with strict TypeScript, Tailwind CSS, ESLint, and Vitest.
- `GET /api/movies/random` endpoint, which returns a random well-known movie from TMDB.
- Home page in French: random movie with its poster and details, and a button to load another one.
- TMDB logo and attribution notice.
- Installable progressive web app, with placeholder icons and an offline message.
