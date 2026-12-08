# Football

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
