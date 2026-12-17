import { describe, expect, it, vi } from 'vitest'
import { createTmdbClient } from '../../server/services/tmdb'

const TOKEN = 'secret-token'

const details = {
  id: 42,
  title: 'Le Voyage de Chihiro',
  original_title: '千と千尋の神隠し',
  release_date: '2001-07-20',
  genres: [{ id: 16, name: 'Animation' }, { id: 14, name: 'Fantastique' }],
  overview: 'Chihiro découvre un monde peuplé d’esprits.',
  vote_average: 8.5,
  vote_count: 17000,
  poster_path: '/details.jpg',
  credits: {
    cast: ['A', 'B', 'C', 'D', 'E', 'F'].map(name => ({ name })),
    crew: [{ name: 'Producer', job: 'Producer' }, { name: 'Hayao Miyazaki', job: 'Director' }],
  },
}
const candidate = { id: 42, posterPath: '/list.jpg' }

function clientAnswering(body: unknown, status = 200) {
  const fetcher = vi.fn<typeof fetch>(async () => Response.json(body, { status }))
  return { fetcher, client: createTmdbClient(TOKEN, fetcher) }
}

describe('requests', () => {
  it('sends the token in the header only, with the selection criteria', async () => {
    const { client, fetcher } = clientAnswering({ results: [], total_pages: 1 })
    await client.discoverMovies(7)

    const [input, init] = fetcher.mock.calls[0]!
    const url = new URL(String(input))
    expect(url.origin + url.pathname).toBe('https://api.themoviedb.org/3/discover/movie')
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      'language': 'fr-FR',
      'include_adult': 'false',
      'vote_average.gte': '6',
      'vote_count.gte': '1000',
      'page': '7',
    })
    expect(new Headers(init?.headers).get('Authorization')).toBe(`Bearer ${TOKEN}`)
    expect(url.href).not.toContain(TOKEN)
  })
})

describe('discoverMovies', () => {
  it('keeps only valid, non-adult movies with a poster', async () => {
    const { client } = clientAnswering({
      results: [
        { id: 1, poster_path: '/1.jpg', adult: false },
        { id: 2, poster_path: null },
        { id: 3, poster_path: '/3.jpg', adult: true },
        { poster_path: '/4.jpg' },
        null,
      ],
      total_pages: 12,
    })
    await expect(client.discoverMovies(1)).resolves.toEqual({
      candidates: [{ id: 1, posterPath: '/1.jpg' }],
      totalPages: 12,
    })
  })

  it('never reports more pages than TMDB serves', async () => {
    const { client } = clientAnswering({ results: [], total_pages: 900 })
    await expect(client.discoverMovies(1)).resolves.toMatchObject({ totalPages: 500 })
  })
})

describe('getMovie', () => {
  it('maps the movie details', async () => {
    const { client } = clientAnswering(details)
    await expect(client.getMovie(candidate)).resolves.toEqual({
      id: 42,
      title: 'Le Voyage de Chihiro',
      originalTitle: '千と千尋の神隠し',
      year: 2001,
      genres: ['Animation', 'Fantastique'],
      directors: ['Hayao Miyazaki'],
      cast: ['A', 'B', 'C', 'D', 'E'],
      overview: 'Chihiro découvre un monde peuplé d’esprits.',
      rating: 8.5,
      voteCount: 17000,
      posterUrl: 'https://image.tmdb.org/t/p/w500/details.jpg',
    })
  })

  it('accepts missing optional data', async () => {
    const { client } = clientAnswering({ id: 42, title: 'Film', vote_average: 6, vote_count: 1000, overview: '', release_date: '' })
    await expect(client.getMovie(candidate)).resolves.toMatchObject({
      originalTitle: 'Film',
      year: null,
      genres: [],
      directors: [],
      cast: [],
      overview: null,
      posterUrl: 'https://image.tmdb.org/t/p/w500/list.jpg',
    })
  })
})

describe('errors', () => {
  it('does not call TMDB without a token', async () => {
    const fetcher = vi.fn<typeof fetch>()
    await expect(createTmdbClient('', fetcher).discoverMovies(1)).rejects.toMatchObject({ code: 'missing-token' })
    expect(fetcher).not.toHaveBeenCalled()
  })

  it.each([
    [401, 'unauthorized'],
    [404, 'no-result'],
    [429, 'rate-limited'],
    [500, 'unavailable'],
  ])('maps status %i to %s', async (status, code) => {
    const { client } = clientAnswering({}, status)
    await expect(client.discoverMovies(1)).rejects.toMatchObject({ code })
  })

  it('reports a network failure without leaking the token', async () => {
    const client = createTmdbClient(TOKEN, async () => {
      throw new TypeError(`failed with ${TOKEN}`)
    })
    const error: unknown = await client.discoverMovies(1).catch((reason: unknown) => reason)
    expect(error).toMatchObject({ code: 'unavailable' })
    expect(String(error)).not.toContain(TOKEN)
  })

  it('rejects a body that is not JSON', async () => {
    const client = createTmdbClient(TOKEN, async () => new Response('<html>'))
    await expect(client.discoverMovies(1)).rejects.toMatchObject({ code: 'invalid-response' })
  })

  it('rejects unexpected formats', async () => {
    const { client } = clientAnswering({ unexpected: true })
    await expect(client.discoverMovies(1)).rejects.toMatchObject({ code: 'invalid-response' })
    await expect(client.getMovie(candidate)).rejects.toMatchObject({ code: 'invalid-response' })
  })
})
