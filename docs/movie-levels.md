# Movie levels

Each level is a list in `server/data/movies/`: `easy`, `medium`, `hard`, and `very-hard`. One line per movie: TMDB id, French title, and year.

## How a level is chosen

The level tells how hard a movie is to mime, not how obscure it is. Every movie must be well known to the general public.

| Easier | Harder |
| --- | --- |
| Concrete title: animal, object, action | Abstract or invented title, proper noun |
| One to three words | Long sentence, or a single abstract word |
| One gesture recalls a famous scene | No iconic image |
| Recognizable posture or walk | Ordinary person |

## Where the lists come from

- The candidates come from [Wikidata](https://www.wikidata.org) (CC0), including titles, years, and TMDB ids. They are films with a French Wikipedia article, favoring those described in many languages, plus French classics.
- The levels were first assigned with AI help, from general movie knowledge. They are a starting point: corrections are welcome.
- No TMDB content is stored or used to assign levels. The TMDB terms forbid keeping their data more than six months and using it with AI. A script only checked that each id exists and has a poster.

## Change a level

Move the line to another file, keeping the alphabetical order, then run `npm test`. It detects duplicates and invalid entries.
