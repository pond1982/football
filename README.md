# เปิดบอล (PerdBall)

Fixtures, results, tables and news for Thai football fans: Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Champions League, Europa League, Thai League and J1 League. A static page, rebuilt once a day by GitHub Actions.

## How it works

- `scripts/update.mjs` fetches everything, writes `data/data.json`, and pre-renders the Premier League sheet into `index.html` (so the page reads even before scripts run).
- `render.js` holds the HTML renderers, shared by the build and the page.
- `app.js` switches league, view and language in the browser. Kick-off times show in the visitor's own time zone.
- `.github/workflows/update.yml` runs the update every day at 06:30 Bangkok time, commits the new data and deploys to GitHub Pages.

## Run it locally

```bash
node scripts/update.mjs      # fetch fresh data and rebuild (about 90 seconds)
python3 -m http.server 4173  # then open http://localhost:4173
```

## Data sources

| What | Source | Notes |
| --- | --- | --- |
| European leagues, UEFA cups, J1 League: fixtures, results, tables | ESPN's public JSON feed | Unofficial and undocumented. No key needed, but it can change without notice. |
| Thai League: fixtures and results | TheSportsDB free key | One round per request; the table is computed from results. |
| News headlines | ESPN, BBC Sport, Thairath, Khaosod, Matichon | Headline, source, time and a link to the publisher only. No article text or photos are copied. |

If a source fails on a given day, the last good data for that league is kept.

## Adding a league

Add an entry to `LEAGUES` at the top of `scripts/update.mjs`. For ESPN the `id` is the league code in ESPN URLs (for example `ned.1`, `eng.fa`, `afc.champions`).

## Crests and photos

Club crests are loaded from the data providers' servers, not stored in this repository. They are trademarks of the clubs, shown only to identify teams. No player or match photos are used.

## Where to watch

`watch.json` lists who shows each league in Thailand. It is edited by hand: when rights change, update the league entry, set `checked` to the date you verified it, and push. The daily job folds it into `data/data.json`.

## Brand graphics

`brand/` holds the logo mark (icon sizes) and the share image shown when a link is posted. The share image address in `index.html` is absolute, so update it if the site's address changes.

## Features that run in the browser

- **Live scores and late results**: `app.js` asks ESPN directly for any match that has kicked off since the daily update (once a minute while one is in play). Thai League has no live source and waits for the daily update.
- **Match details**: opening a row shows scorers and red cards from the data file, then loads statistics and line-ups from ESPN on demand.
- **My teams**: followed teams are kept in the browser's local storage, no account.
- **Calendars**: `cal/<league>.ics` is rebuilt by the daily job; team and "my teams" calendars are generated in the browser.

`espn.js` holds the ESPN parsers shared by the build and the page.

## Pages, cups and extras

- **Competitions:** the list lives in `LEAGUES` at the top of `scripts/update.mjs`. Each entry has a `slug` (its page folder), and `kind: 'cup'` adds the knockout rounds. The Thai national team (`tha.nt`) has no league of its own: its matches are gathered from the competitions named in `from`.
- **Real pages:** every build writes one page per competition (`premier-league/`, `fa-cup/`, `thailand/` and so on) plus `today/`, each with its own title and description, and a `sitemap.xml`. The folder list is in `pages.txt`, which the deploy step reads. Submit `sitemap.xml` in Google Search Console to get the pages indexed.
- **Site address:** `SITE` in `scripts/update.mjs` (or the `SITE_URL` environment variable) sets the address used in canonical links and the sitemap. Change it, and the `og:image` and canonical lines in `index.html`, if the site moves.
- **Today:** the football day runs 06:00 to 06:00 in the reader's time zone, so late-night European kick-offs sit with the evening before.
- **Tables:** zone colours come from ESPN's notes on each place; home and away tables and head-to-head records are worked out from the season's results during the build.
- **In the browser:** squads and team scorers come straight from ESPN when a team page opens. Goal alerts (sound, a message, and a notification when the tab is in the background) work only while the site is open; there is no server to push them.
- **Offline:** `sw.js` keeps the last-loaded pages and data. Online visits always fetch fresh files first.
- **Watch guide:** new competitions need an entry in `watch.json` before a channel shows for them.

## Pre-match previews

For matches kicking off in the next 48 hours (top five leagues, Champions League, Thai League and the Thai national team), the daily run builds a fact sheet per match and asks Claude to write a short preview in Thai and English from that sheet only. The preview appears in the match details until kick-off.

- **Switching it on:** create an API key at https://platform.claude.com/ and add it to the repository as an Actions secret named `ANTHROPIC_API_KEY` (Settings, Secrets and variables, Actions). Without the secret the site works as before and no previews are written.
- **What the writer is given:** `data/factsheets.json` holds the latest fact sheets: table position, home and away record, each side's last five matches, top scorers, previous meetings and recent headlines naming either team. Thai League sheets have the table, form and previous meetings only.
- **On the page:** a match with a fact sheet gets a small chart icon in its row, and its details show each side's last five matches and scorers, with or without the API key.
- **Thai headlines:** `teams-th.json` lists how Thai media write each team (name, other spellings, nicknames). Add a team there when a promoted club is missing; the first name is also the one the writer uses in Thai.
- **Guardrails:** the instructions forbid anything not in the sheet (injuries, line-ups, tactics), score predictions and betting language. After writing, every score and every number above ten in the text is checked against the sheet, and a preview that fails is dropped. Each preview is labelled as written by AI.
- **Cost:** each preview is written once and saved in `data/previews.json`. `PREVIEW_MAX` (default 40) caps how many are written per run. The model is set by `MODEL` in `scripts/preview.mjs` (or a `PREVIEW_MODEL` variable in the workflow).
- **Trying it locally:** `npm install`, then `ANTHROPIC_API_KEY=... node scripts/update.mjs --previews`.

## Analytics and search

- **Google Analytics:** put the GA4 measurement ID (`G-XXXXXXXXXX`) in `<meta name="ga-id">` near the top of `index.html`, then push. Empty means no tracking. It counts page views (each league or team view) and a few actions: opening a match, sharing, following a team, adding to the calendar, turning on goal alerts and installing the app. Advertising signals are off, local previews are not counted, and a line in the footer tells visitors.
- **Search Console:** to verify with the HTML tag method, put the code in `<meta name="google-site-verification">` in `index.html`. Then submit `sitemap.xml` there.
- **Structured data:** every page carries schema.org data: the site, a breadcrumb, and each upcoming match as a `SportsEvent`.
