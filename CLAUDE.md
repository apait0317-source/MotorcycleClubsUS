# CLAUDE.md

Guidance for Claude Code in this repository. Read [README.md](README.md) for setup and [MONETIZATION.md](MONETIZATION.md) for operator steps that code cannot do.

## What this is

US Motorcycle Clubs (https://www.usmotorcycleclubs.com). A directory of about 2,000 motorcycle clubs. Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4, TypeScript strict. Hosted on Vercel Pro. Revenue is Google AdSense plus Amazon Associates links. Upkeep target: about one working session per quarter and no daily work.

## Commands

Use Node 22 and pnpm 10.

```bash
pnpm install --frozen-lockfile
pnpm dev            # http://localhost:3000
pnpm test           # node:test via tsx, tests/**/*.test.ts
pnpm typecheck      # tsc --noEmit
pnpm lint:app       # eslint app components lib (use this, not pnpm lint)
pnpm build          # prerenders about 3,400 pages in about 30 seconds
pnpm content:audit  # local JSON audit and candidate CSV
pnpm content:check-sources # source observations; never changes approved data
pnpm health         # production check; SITE_URL=... to aim at a preview
```

Before every push, run `pnpm test && pnpm typecheck && pnpm lint:app && pnpm build`. Application verification at implementation commit `9f5abc4` passed all four; this does not establish the current state of `main`. Do not push on red.

Data tooling is quarterly and evidence-led; see the procedure below. Discovery scrapers import additively and do not refresh existing records. Reviewed facts in `data/club-enrichment.json` overlay the canonical records through `lib/data.ts`. Review scraper diffs separately; do not restore third-party descriptions. `tests/lib/descriptions.test.ts` protects original wording. Preserve state-map coverage and exclude invalid listings through reviewed classification rather than deleting raw rows.

## Architecture

- **Static only.** Every public page is prerendered from JSON at build time. There are no runtime data calls, no database, no accounts, no sessions. Do not add `next-auth`, Prisma, Supabase, or any login. They were removed on purpose (see `docs/plans/2026-10-16-low-maintenance-monetization-design.md`).
- **Data:** `data/clubs.json` (master list), `data/cities.json`, `data/states.json`, `data/images.json`. Other `data/scraped-*.json` files are scraper intermediates. Only `lib/data.ts` reads the master files.
- **One API route:** `app/api/contact/route.ts`. It validates, drops honeypot hits, and emails the owner through Resend (`lib/contact.ts`, `lib/email.ts`). It stores nothing.
- **Config files, not components, hold business settings:** `lib/ads.ts` (AdSense), `lib/affiliates.ts` (Amazon), `lib/guides.ts` (articles), `lib/state-intros.ts` (state editorial).
- **Routes:** `/`, `/states`, `/state/[code]`, `/cities`, `/city/[state]/[city]`, `/clubs/[slug]`, `/guides`, `/guides/[slug]`, `/search`, `/contact`, `/submit`, and the legal pages. `app/clubs/[slug]` sets `dynamicParams = false`, and a test enforces it.
- **Path alias:** `@/` maps to the repository root.
- **Next 16 detail:** route `params` is a `Promise`. Await it.

## Rules that must hold

### Ads (AdSense)

1. Fixed units render only through `components/AdSlot.tsx`. Two placements exist: `inline` and `sidebar`. Each reserves a minimum height. The sidebar reserves 280px on phones and 600px from the `lg` breakpoint up.
2. In production, `AdSlot` renders nothing until both `NEXT_PUBLIC_ADSENSE_ID` and the placement slot ID exist. Keep that. Never ship an empty ad box.
3. Google forbids ads on pages without publisher content. Source: [Google Publisher Policies](https://support.google.com/publisherpolicies/answer/11112688). So the AdSense loader is **not** in the root layout, which also wraps the 404 page. Each content page renders `<AdSenseLoader />` itself (React hoists it into `<head>`). Eligible pages include home, individual guides and qualifying state, city and club pages.
4. `/404`, `/about`, `/contact`, `/submit`, `/search`, the legal pages, and the chapter hubs (`/chapters/[org]`) never render `AdSenseLoader` or `AdSlot`. A page with an `AdSlot` must also render `AdSenseLoader`. `tests/pages/ad-placement.test.ts` enforces both.
5. State and city pages gate both loader and inline unit with `showAds`. Require indexability, local editorial context (a linked state introduction or a supported city comparison) and at least two profiles with guest or event information and a contact. This is a directory editorial choice. Google does not specify this count.
6. Home carries the loader without fixed units. The navigation indexes `/states`, `/cities` and `/guides` are ad-free.
7. Do not add click bait, "ad" lookalike affiliate blocks, or any copy that asks visitors to click ads.
8. `app/ads.txt/route.ts` serves `/ads.txt`. The health check asserts it. Do not remove it.

### Indexing and content depth

- A club page is indexed and promoted only when it has a confirmed-club review, an approved description matching the effective prose, attributed description evidence (`hasSourceBackedDescription`), and `clubContentScore` at least `MIN_CLUB_SCORE_FOR_INDEX` (3). Score alone is diagnostic. `clubRoute` in `lib/data.ts` decides where every club URL leads. A basic entry has no page of its own: its URL returns a 308 redirect to its anchored entry on the state page, and basic search cards link to the same entry. A national chapter row redirects to its anchored entry on the organization hub. A non-club row returns 404. Excluded profiles show a neutral unavailable page without incorrect location/schema claims. Do not bring back a thin `noindex` profile page. `tests/lib/page-routes.test.ts` enforces these routes.
- A city page exists only with two or more listable clubs (`MIN_CITY_CLUBS_FOR_INDEX`). Other city URLs redirect to the state page (`cityRoute`).
- A row whose `place_id` starts with a prefix in `lib/chapter-orgs.ts` (`cvma_`, `wow_`, `srmc_`) comes from a national organization's own chapter list. It is never listable or indexable (`isChapterListing`), and state and city pages do not repeat it as unlinked text. One hub page per organization, `/chapters/[org]`, lists those chapters by state and links to each chapter's own site. Only the CVMA hub is indexed (`index: true` in the config). The Women On Wheels and Sober Riders hubs show only names and cities, so they are `noindex` and out of the sitemap. Do not add a fact to an organization's copy until you can source it. Real Google Places rows for a chapter are not affected.
- A state page is indexed only with at least two source-reviewed profiles (`MIN_STATE_CLUBS_FOR_INDEX`, `isIndexableState`). City pages likewise need two. The sitemap and main grids use those populations. `/states` also links sparse/basic-coverage state pages in a separate section so coverage stays discoverable.
- Every indexable state needs an intro of two paragraphs in `lib/state-intros.ts`. A test enforces it.
- Titles use `fitTitle` in `lib/seo.ts`. It keeps the club or city name and location, and drops the ` | US Motorcycle Clubs` suffix when that is the only way to stay near 60 characters. A few long club names still run over. Club meta descriptions come from `clubMetaDescription`. Do not pass `club.description` straight into metadata.
- Non-club categories (bars, dealers, venues, churches) are excluded by `EXCLUDED_CATEGORIES`. Extend that set. Do not delete rows from `clubs.json` to hide them.
- Do not lower these thresholds to grow page count. Thin pages put ad approval at risk.

### Content integrity

- Every number shown to visitors comes from the data files. Never hardcode a count.
- Do not write unverifiable claims ("largest", "most comprehensive", "all 50 states"). `tests/pages/copy-claims.test.ts` blocks a list of banned phrases. Extend that list when you find a new one.
- Do not invent dates. The data has no "added" date field. The home page section "More Clubs to Explore" is a selection, not a recency list.
- Keep imported Google ratings and review counts out of public pages, client data, metadata, eligibility and ordering.
- State intros are factual. Source every road, event, and base name before it goes in. Write no club counts and no rankings.
- Club descriptions are in our own words. Never paste text from a club site, a charter list, or another directory into `data/clubs.json`. `tests/lib/descriptions.test.ts` enforces it.
- Copy rules: plain English, short sentences, no em dashes, no filler.
- Never name the operator, explicitly or implicitly. Do not put a name, location, employer, service history, personal story, or first-person claim ("I", "my") on the site, the About page, or in docs. Do not write "the site owner" or hint at one person or a small team on public pages. "We" is fine as the site's voice.

### Affiliates

- Amazon links are search URLs built by `amazonSearchUrl`. Show no prices (Amazon's agreement allows only live API prices).
- Every affiliate link carries `rel="noopener noreferrer sponsored"` (`AFFILIATE_REL`) and the disclosure from `AFFILIATE_DISCLOSURE`.
- Affiliate categories and guide placements live in `lib/affiliates.ts`. A new merchant also needs destination/label/disclosure support in `AffiliateSection`.

### Secrets and environment

- Never commit values. `.env*` is ignored. Variables live in Vercel. The full list is in README.md.
- Never print or log `RESEND_API_KEY`. The contact route logs variable names only.
- Do not decrypt Vercel environment values.

## Known gaps (verify before relying on them)

Found on 2026-10-24. Fix them or update this list.

1. **`hasOriginalDescription` still means "has text".** An audit on 2026-10-24 found 272 of 488 non-template descriptions identical to scraped third-party text. All long descriptions and most short fragments were then rewritten with AI, and each rewrite passed a fact check, a style and copy check, and scripted checks. Labels that only restate a club's name and city were left as they were. `tests/lib/descriptions.test.ts` blocks verbatim copies. The raw text still sits in `data/scraped-*.json`. AdSense rejected the site for "low value content" before these changes shipped. The 248 chapter-list pages (CVMA, Women On Wheels, Sober Riders) were then removed from the index, which took it from 729 to 481 club pages.
2. **Club photo permissions.** The December 18, 2026 review placed the 1,164 imported photos in `archive/club-images`. The public manifest in `data/images.json` accepts only reviewed permissions. Never infer a license from a public URL, a filename or a prior listing. Follow [the photo review process](README.md#club-photo-permissions).
3. **Soft navigation keeps the loader.** The loader is absent on a hard load of `/contact` and the other non-content pages. A visitor who clicks a header link from a content page keeps the script already loaded, and Google's help pages do not say how Auto ads behave then. Add the page exclusions in MONETIZATION.md section 3 as a second layer.
4. **AdSense can override the reserved height.** With a test publisher ID, the AdSense script wrote `height: auto !important; min-height: 0` on the unit's parent. The reservation is a floor until the script runs, not a guarantee. Check cumulative layout shift in PageSpeed Insights after real units go live.
5. **`/search` ships the whole club dataset to the browser** (about 1.7 MB, 311 KB gzipped). It is `noindex` and disallowed in `robots.txt`, so the impact is low.
6. **Legacy photo matches.** The December 18 audit matched all archive filenames to 406 source IDs. See MONETIZATION.md section 10 for outstanding rights work.
7. **AdSense rejected the site again for "low value content" (seen 2026-11-28).** The notice now also asks for a consistent presence on the web and a level of user interest. Code cannot supply those. Two changes followed on that date. First, the 3,020 thin `noindex` club and city pages were retired (2,951 URLs redirect and 69 non-club rows return 404; verified on a Vercel preview), profile pages and cards stopped showing an empty image box, and each profile now links to related profiles in its state. Second, two enrichment rounds added 572 riding, membership, guest, bike, and contact facts to 183 profiles. Indexed profiles that show the "Riding and membership" section went from 24 to 203 of 254, and 123 now meet the visitor-information rule for an ad. A script matched every fact to quoted text on the organization's own page, and a separate review rejected each statement that went beyond its quotes. 51 indexed profiles still show a summary only, and a second round with a browser crawl, a deeper crawl, linked PDFs, and a web search did not change that: 19 have no website or only a social page and a search found no official site, 8 have a link on file that no longer worked on that date, 7 have a site that was blocked or returned an empty page, and 16 have a site that publishes nothing usable. The last one is a held market record whose facts are stored but not shown. Do not fill these from directories or social pages. A club's own submission through `/contact` is the remaining route. The 8 failed links were not removed, because one day of failed access does not prove a site is gone; re-check them at the next quarterly session. The new evidence URLs have no entry in `data/content-source-baselines.json` yet, so the monthly source check reports them as needing a baseline. No approval, traffic, or revenue result follows from this work.
8. **Sparse state coverage is now separated.** The curation change needs two source-reviewed profiles for state/city indexing and ads. Sparse state pages remain usable from the separately labeled basic-coverage section. Verify sitemap changes before an authorized release; do not reset production health history automatically.
9. **The Terms of Service forbid scraping,** while the site's own data came from scraping. Ask the owner whether to reword.

## Working conventions

- Commit style is Conventional Commits with a scope: `feat(ads):`, `fix(contact):`, `docs:`, `test:`, `chore:`.
- Write a test first for logic in `lib/` or `app/api/`. Tests use `node:test` and `node:assert/strict`, and sit in `tests/{api,components,lib,pages,scripts}`.
- Keep components server-rendered. Add `'use client'` only for state, effects, or browser APIs (today: `Header`, `HeroSearch`, `ClubCard`, `ClubImage`, `ClubImageGallery`, `AdSlot`, `GoogleAnalytics`, `SubmitForm`, the contact and search pages).
- Styling is Tailwind utility classes. Homepage and shared chrome use the asphalt/silver/paper/brand/brand-ink tokens and a locally hosted Barlow Condensed display font; Inter remains the body font. Existing inner-page styles retain amber and gray. Do not add a component library.
- Comments explain why, not what. Match the surrounding density.
- Vercel deploys from `main`. Develop on the branch you were given. Open a pull request only when asked.
- The weekly health check (`.github/workflows/health-check.yml`) fails on a non-200 page, a wrong canonical host, a sitemap count that moves more than 10%, a missing ad script on a content page, or an ad script on `/about`, `/contact`, `/submit`, the legal pages, `/search`, or the 404 page. Review deliberate population changes before any baseline reset. A drop of more than 10% keeps failing until an explicitly approved deletion of the `health-state` branch lets the next run establish a new baseline. The chapter-hub change took the sitemap from 941 to 658 URLs. Which pages it fetches is `pickSample` in `scripts/health-check-lib.mjs`, and a test pins that list.

## Quarterly session

Follow MONETIZATION.md section 8.

1. Run `pnpm content:audit`. Read `.content-reports/content-audit.json` and `content-candidates.csv` to select a bounded enrichment batch, starting with identity/location problems and unsupported descriptions with credible official websites regardless of score. Discovery imports (`pnpm scrape:all` and optional source variants) are additive, not a refresh of existing records; review their diffs separately.
2. Read the latest source report or run `pnpm content:check-sources`. Review `.content-reports/source-check.json`, `source-check.csv`, and `summary.md`. Access failures and hash changes are review hints, not proof of closure or changed facts.
3. Research identity and facts on official sources. Write original summaries with field-attributed evidence in `data/club-enrichment.json`; keep raw records and stable IDs/slugs intact. The approved market-depth extension also permits evidenced display names, coherent city/state/address corrections and optional discovery facts. Every discovery field needs its own attributed evidence; unknown facts remain omitted. Description, website, phone and reviewed listing classification retain their existing evidence rules. Evidence has URL, actual `checkedAt`, supported `fields` and internal `factNotes`; `verifiedAt` is the actual editorial review date. Public pages show “Information checked” and deduplicated source links, never internal review notes. A follow-up that adds only discovery facts moves `verifiedAt` but not the date shown beside the reviewed fields (`reviewedFieldsCheckedAt`); each discovery fact shows its own checked date. Do not invent current activity, membership or dates. Manually review baseline hashes in `data/content-source-baselines.json` (`url`, `reviewedAt`, `contentHash`). Monitoring never updates approved facts, dates, scores or status.
4. Re-run the audit and compare the original cohort, score distribution, contact changes and exclusions separately. Record research time and successful outcomes before sizing another batch. Replace the fixed guide quota with evidence-led enrichment and re-verification; add guides or revise state intros only where evidence and Search Console support the work. Add no Google-sourced images or credit for unresolved image rights; run `pnpm images:manifest` only for separately reviewed photo changes.
5. Confirm AdSense, consent, `/ads.txt`, Vercel and workflow settings. Review legitimate sitemap population changes explicitly before any production health-baseline reset. Run `pnpm test && pnpm typecheck && pnpm lint:app && pnpm build` before an authorized implementation push. Documentation-only changes require document verification. Publish through the separately authorized release workflow; do not infer traffic, revenue or AdSense approval gains.

The monthly source workflow uses day 1 at 13:23 UTC and manual dispatch, emits the reports above and uploads 90-day artifacts. Scheduled activation requires merge to the default branch; no merge or successful hosted run has been observed as part of this implementation. See [pilot outcome](docs/reports/2026-11-01-content-enrichment-pilot.md).

## Curation handoff

See `docs/reports/2026-11-01-curation-and-monetization-review.md`. The initial workspace was 14 commits behind current main; this work starts at `17594e9` and preserves those prior guide, privacy, consent and contact fixes. Homepage selection now leads with reviewed summaries, not rating/photo rankings. Public client props may contain only an approved summary in addition to the established allowlist; never serialize editorial objects. Search retains national chapter names and directs them to anchored entries on organization hubs. No approval, deployment or revenue outcome follows from local checks.
