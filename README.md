# BTCC Hub Website

A public website for the British Touring Car Championship - news, results, standings, the full
2004-2026 season archive, driver/team profiles and circuit guides. Built by the same team as the
[BTCC Hub app](https://play.google.com/store/apps/details?id=com.btccfanhub) and sharing its exact
design language and data.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind v4. Deployed on Vercel
(`btcchub.vercel.app`).

## Data

No separate backend. Every page fetches the same JSON the app itself consumes at runtime, straight
from `raw.githubusercontent.com/yacobwood/BTCC/main/data/*.json`, via Next's `fetch(...,
{next: {revalidate}})` (ISR) - see `lib/data.ts`. Revalidate windows are set per file to match how
often that data actually changes (standings/results/news: minutes during a race weekend; calendar/
drivers/circuits: hours to a day; driver_careers.json: a day).

Two intentional deviations from the raw source data, both documented in code:
- `lib/data.ts`'s `getTracks()` corrects a known bug in the upstream `tracks.json` (Silverstone's
  length was the full Grand Prix Arena circuit, not the National layout BTCC actually races).
- `components/DriverAvatar.tsx` falls back to a number badge for the handful of drivers with no
  photo yet in the source data (a new signing, a reserve who hasn't raced).

## Pages

`/`, `/news` (+ `/news/[slug]`), `/results` (+ `/results/[year]` + `/results/[year]/[round]`),
`/calendar`, `/circuits` (+ `/circuits/[slug]`), `/drivers` (+ `/drivers/[slug]`), `/teams`
(+ `/teams/[slug]`).

### Former drivers

`/drivers/[slug]` also renders every driver from the 2004-2025 archive who isn't on the current
grid (146 of them), from `data/driver_careers.json` (built in the app repo by
`tools/scraper/build_driver_careers.py`). Current drivers win: `getDriverProfile()` in `lib/data.ts`
checks `drivers.json` first and only then the careers file, the same order the app uses. A former
driver's page (`components/FormerDriverProfile.tsx`) has career totals summed from the seasons, a
season-by-season table and the app's footnotes. For the 8 careers that began before the archive
(`allTime`), wins and titles show btcc.net's official all-time count instead (`headlineTotals()` in
`lib/careers.ts`, also used by the `/drivers` list), so Jason Plato reads 97 wins and 2 titles as on
btcc.net and the app's Records screen. The footnote then gives the archive's own figures ("83 wins
and 1 title since then"). Another footnote says poles are a minimum. No photo or car number on purpose: photos are keyed by car number, so an old
number would show whoever races with it now. `/drivers` lists them below the grid, grouped by the
last season they raced. Round results tables link every driver with a profile (`SessionTabs`
`driverSlugs`, worked out per round on the server).

Slugs: `lib/slug.ts`'s `slugify()` folds accents and drops punctuation (`paul-oneill`,
`aron-taylor-smith`), the same slug as the app's `driverSlug()` and the careers file. URLs are always
built from the name, never from the careers file's own `slug` field. Lookups match on `nameKey()`
(case, accents, spaces and punctuation dropped), so older app share links (`paul-o'neill`), the
pre-accent-folding slug (`rn-taylor-smith`) and other spellings (`robert-collard`) resolve and get a
308 to the canonical URL. Android opens `/drivers/` links in the app when it's installed; app builds
from before the former-driver profiles only know current drivers.

News deliberately shows only this operation's own original editorial (`hub_news.json`'s "Flying
Lap" digests) - not a mirror of btcc.net's own articles.

There is no "open in app" gate - every route renders real content. Live timing, chat and push
notifications are app-only; those are cross-promoted inline (`components/AppPromoCard.tsx`,
`Footer.tsx`) rather than blocking any page. Only a real, working Google Play link is shown - there
is currently no live iOS distribution (BTCC declined the permission needed for it), so no App
Store badge is shown anywhere.

**Not yet built** (see project plan for scope): `/gallery` (225 albums / ~26k photos), `/academy`
(regs-explainer articles), `/records` (all-time stats), `/partners`, `/watch` (broadcast info).

## Do not remove

`public/.well-known/assetlinks.json` and `public/app-ads.txt` are load-bearing for systems outside
this repo - Android App Links verification for the BTCC Hub app, and AdMob/ad verification -
unrelated to whatever this site's own content is. Keep them in place regardless of future content
redesigns.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run lint   # required before shipping - no test framework in this repo
```
