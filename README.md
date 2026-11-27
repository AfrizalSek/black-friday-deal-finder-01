# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/AfrizalSek/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/AfrizalSek/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealBeacon — a Black Friday 2026 deal finder with 35 real deals, each checked at its store on 27 November 2026, with an honest verdict on whether it is really a deal (NEW LOW, STRONG DEAL or FAIR DEAL), search and filters by category, store and discount, sorting, and a page for every deal. Built for the make.fun "Build the best real Black Friday deal finder" bounty.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no network request: the site is static files under `app/`, and every deal is data in `app/deals.js`.

## Layout

- `app/index.html` — the page; `app/deals.js` holds the 35 checked deals; `app/render.js` renders cards and filters; `app/detail.js` is the single-deal page; `app/main.js` wires the board together; `app/style.css` is the whole look.
- `main.ts` — the entry program (Node 22): copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` via `buildDossier`.
- `screenshots/` — real renders of the site in a browser; the first by name is the cover. Regenerate with `node tools/shoot.mjs` (Playwright + Chromium) while `node serve.ts` runs.
- `SOURCES.md` — every deal's source, with the full citation.

## License

MIT. See `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=s9c6zfye&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
