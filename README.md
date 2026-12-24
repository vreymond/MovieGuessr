# MovieGuessr

A progressive web app party game where players make others guess a randomly picked movie through mime, quotes, and more.

- **Author:** Valentin Reymond
- **Version:** 0.2.3

The authoritative version number is defined in `package.json`.

## Getting started

The application uses [Nuxt 4](https://nuxt.com), Vue 3, TypeScript, and Tailwind CSS. It requires Node.js 24.15 or later (24.x), or 26 and later.

Install the dependencies:

```sh
npm install
```

Start the development server, then open <http://localhost:3000>:

```sh
npm run dev
```

Build for production and preview the result:

```sh
npm run build
npm run preview
```

## Checks

```sh
npm run check
```

It runs `npm run lint`, `npm run typecheck`, and `npm test`, which also work separately.

## Playing

- **Quick play:** a random movie, without timer or score.
- **Game:** one phone, held by the person who mimes. The app manages turns, time, and points.

| Mode | Participants | Who scores |
| --- | --- | --- |
| Teams | 2 to 6 teams | The team of the person who mimes |
| Individual players | 2 to 12 players | The person who mimes and the one who finds, equally. With 2 players, only the person who mimes |

A movie found at once is worth 100, 200, 300, or 400 points, depending on the level. The value drops to half at the end of the time. A movie not found is worth nothing.

The game is saved in the browser. After 30 days without playing, it can no longer be resumed, and it is deleted the next time the application opens. Players can leave it at any time, or start a new one from the home page.

## Configuration

Movie data comes from [TMDB](https://www.themoviedb.org), which requires a free account.

1. Copy `.env.sample` to `.env`. The `.env` file must never be committed.
2. Copy the **API Read Access Token** from your [TMDB API settings](https://www.themoviedb.org/settings/api). The shorter API key does not work.
3. Set it as `NUXT_TMDB_ACCESS_TOKEN` in `.env`.

The token is only used by the server and is never sent to the browser. `npm run preview` also reads `.env`. Any other production server needs the variable in its environment.

## Progressive web app

The application can be installed on the home screen of compatible devices. The service worker only exists in production builds, so use `npm run build` and `npm run preview` to test it. Browsers require HTTPS, except on `localhost`.

When a new version is available, the home page offers to install it. The application never reloads by itself.

An Internet connection is needed to get movies. Without one, the home page and the current game still open, and the application shows a message when it needs a movie. The current icons are placeholders, generated from `public/icon.svg`.

## API

`GET /api/movies/random` returns a random well-known movie in French: at least 1,000 votes, an average of 6/10 or more, a poster, and no adult content. The response type is `Movie`, in `shared/types/movie.ts`.

Optional parameters:

- `level`: `easy`, `medium`, `hard`, or `very-hard`. Picks from the list of that level instead. See [docs/movie-levels.md](docs/movie-levels.md).
- `exclude`: with `level`, comma-separated TMDB ids to skip, 250 at most.

| Status | Meaning |
| --- | --- |
| 200 | Movie found |
| 400 | Unknown level, or invalid `exclude` |
| 404 | No movie matches the criteria, or every movie of the level is excluded |
| 429 | More than 60 requests in a minute from the same address. `Retry-After` gives the seconds to wait |
| 500 | Missing or refused TMDB token |
| 502 | TMDB unreachable, or unexpected response |
| 503 | TMDB rate limit reached |

The request limit is counted in the memory of each server instance. On a host that runs several instances, such as Cloudflare Workers, add a rate limiting rule of the host. Behind another reverse proxy, every client shares the address of the proxy, so the limit applies to all of them together.

## Documentation

Start with [docs/architecture.md](docs/architecture.md) to find your way in the code. Movie lists are explained in [docs/movie-levels.md](docs/movie-levels.md). Notable changes are recorded in [CHANGELOG.md](CHANGELOG.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). To report a vulnerability, see [SECURITY.md](SECURITY.md).

## License

Copyright (c) 2026 Valentin Reymond. Licensed under the MIT License. See [LICENSE](LICENSE).
