# US Motorcycle Clubs

Directory of motorcycle clubs across the United States. Next.js 16 on Vercel, built from JSON data, ad-supported, no database and no sign-in.

**Live site:** https://www.usmotorcycleclubs.com

## How it works

- **Data:** `data/clubs.json`, `data/cities.json`, `data/states.json`, `data/images.json`. Bundled with the site.
- **Rendering:** Profiles, guides and hubs are prerendered. `/search` filters the bundled records per request and sends up to 24 reviewed or chapter cards. A state lookup with `basic=1` renders every matching basic name and city so old links can reach their row. `/compare` accepts up to three distinct reviewed slugs as repeated `club` parameters. Estimates and notes stay in page memory. Search and worksheets are noindex and carry no ad units.
- **Forms:** `/contact` and `/submit` post to `POST /api/contact`, which validates, drops honeypot hits, and emails the owner through Resend. Nothing is stored.
- **Ads:** The templates use one reserved inline placement at the end of eligible content. `components/AdSlot.tsx` renders it. `components/AdSenseLoader.tsx` loads the AdSense script, and only content pages render it (never the 404 page, forms, search, or legal pages). Club profiles can carry one fixed unit when they publish both an official contact route and a sourced guest, membership or motorcycle requirement. Club profiles and city pages carry no shopping blocks. The state, city and guide indexes carry no ad loader. Full profile promotion requires approved, source-backed prose; a minimum score also applies. Verify Auto ads and exclusions in the account. See the [rider review](docs/reports/2026-12-12-rider-directory.md).
- **Affiliate links:** `lib/affiliates.ts` holds the Amazon tag, product list, and link builder. `components/AffiliateSection.tsx` only renders it.
- **Content:** `lib/guides.ts` (articles) and `lib/state-intros.ts` (state editorial) are data files.
- **Reviewed content:** `data/club-enrichment.json` overlays approved facts on discovery records at build time; `data/content-source-baselines.json` stores manually reviewed source hashes.
- **Monitoring:** `.github/workflows/health-check.yml` runs `scripts/health-check.mjs` weekly.

## Project structure

```
app/
  page.tsx                      Home
  states/page.tsx               All states
  state/[code]/page.tsx         State hub (intro, activities, cities, clubs)
  cities/page.tsx               All indexable cities
  city/[state]/[city]/page.tsx  Local choices and sourced comparisons
  compare/page.tsx              Printable time and cost worksheet
  search/page.tsx               Reviewed profiles, chapters and separate basic lookup
  clubs/[slug]/page.tsx         Reviewed profile or redirect to the directory
  guides/                       Rider guides
  contact/, submit/             Forms and public correction instructions
  api/contact/route.ts          The one API route
  sitemap.ts, robots.ts, ads.txt/route.ts
components/                     UI; AdSenseLoader, AdSlot, and AffiliateSection are the monetization pieces
lib/
  data.ts, images.ts, utils.ts  Data access and helpers
  seo.ts                        Title fitting and club meta descriptions
  ads.ts, affiliates.ts         Monetization config
  contact.ts, email.ts          Form validation and Resend sender
  guides.ts, state-intros.ts    Editorial content
data/                           JSON data files
scripts/                        Scrapers, image tooling, health check
tests/                          node:test suites run with tsx
```

## Development

Requires Node 22 and pnpm 10.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # unit tests (tsx --test)
pnpm typecheck    # tsc --noEmit
pnpm lint:app     # eslint app components lib
pnpm build        # production build including request-time search
```

## Environment variables

Set in Vercel → Project → Settings → Environment Variables. Never commit values.

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_ADSENSE_ID` | yes | AdSense publisher ID (digits, or `pub-…`). Enables the script tag and `/ads.txt`. |
| `NEXT_PUBLIC_AD_SLOT_INLINE` | for ads | Ad unit ID for the end-of-content placement. |
| `NEXT_PUBLIC_AD_SLOT_SIDEBAR` | unused | Legacy sidebar configuration. |
| `RESEND_API_KEY` | yes | Resend API key for form email. Set in Vercel (production and preview) as a sensitive variable. |
| `CONTACT_TO_EMAIL` | yes | Inbox that receives contact and submission email. Forms return an error until this is set. |
| `CONTACT_FROM_EMAIL` | no | Sender address on a Resend-verified domain. Defaults to `onboarding@resend.dev`. |
| `NEXT_PUBLIC_AMAZON_AFFILIATE_TAG` | no | Amazon Associates tag. Defaults to the value in `lib/affiliates.ts`. |
| `NEXT_PUBLIC_AMAZON_TAG_HOME`, `NEXT_PUBLIC_AMAZON_TAG_GUIDES`, `NEXT_PUBLIC_AMAZON_TAG_CLUBS`, `NEXT_PUBLIC_AMAZON_TAG_CITIES` | no | Existing Associates tracking IDs for placement-level commission reporting. Blank or unset values use the default tag. Rebuild after changing. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | no | Google Analytics 4 measurement ID. |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical origin. Defaults to `https://www.usmotorcycleclubs.com`. |

Ad placements render nothing in production until the publisher ID and the matching slot ID both exist.

Analytics consent defaults live in `lib/consent.ts` and run before the measurement library/configuration. They deny storage and advertising consent worldwide while the configured Google CMP supplies the visitor's choice. The owner has approved advanced Consent Mode: Google may send cookieless measurement when consent is denied. Enable both advertising and analytics consent mode in AdSense's European regulations settings as appropriate and verify its worldwide message audience; code alone does not publish a certified consent message. See the [consent/contact checks](docs/reports/2026-11-01-consent-contact-checks.md) for verification and remaining account setup.

## Updating data

See the [profile and visitor review workflow](docs/reports/2026-12-12-rider-directory.md#editorial-workflow).

Quarterly session, in order (Node 22, pnpm 10):

1. Run `pnpm content:audit`. Read `.content-reports/content-audit.json` and `content-candidates.csv` to select a bounded enrichment batch, starting with identity/location problems and profiles with credible official websites, using the unsupported-description backlog regardless of numeric score. Discovery imports (`pnpm scrape:all` and optional source variants) are additive, not a refresh of existing records; review their diffs separately.
2. Read the latest source report or run `pnpm content:check-sources`. Review `.content-reports/source-check.json`, `source-check.csv`, and `summary.md`. Access failures and hash changes are review hints, not proof of closure or changed facts.
3. Research identity and facts on official sources. Write original summaries with field-attributed evidence in `data/club-enrichment.json`; preserve raw records and stable IDs/slugs. Reviewed changes may cover descriptions, websites, phones, listing classification, display names, coherent city/state/address corrections and optional discovery facts. Every changed discovery field needs matching attributed evidence; unknown facts remain omitted. Evidence has URL, actual `checkedAt`, supported `fields` and internal `factNotes`; `verifiedAt` is the actual editorial review date. Public pages show “Information checked” and deduplicated source links, never internal review notes. Do not invent current activity, membership or dates. Manually review direct-HTML baseline hashes in `data/content-source-baselines.json` (`url`, `reviewedAt`, `contentHash`); confirm the monitor's normalized text actually contains the cited material before approval. Monitoring never updates approved facts, dates, scores or status.
4. Re-run the audit and compare the original cohort, score distribution, contact changes and exclusions separately. Record research time and successful outcomes before sizing another batch. Replace the fixed guide quota with evidence-led enrichment and re-verification; add guides or revise state intros only where evidence and Search Console support the work. Add no Google-sourced images or credit for unresolved image rights; run `pnpm images:manifest` only for separately reviewed photo changes.
5. Confirm AdSense, consent, `/ads.txt`, Vercel and workflow settings. Review legitimate sitemap population changes explicitly before any production health-baseline reset. Run `pnpm test && pnpm typecheck && pnpm lint:app && pnpm build` before an authorized implementation push. Documentation-only changes require document verification. Publish through the separately authorized release workflow; do not infer traffic, revenue or AdSense approval gains.

See [MONETIZATION.md](MONETIZATION.md) for the operator checklist.

The [November 1 readiness review](docs/reports/2026-11-01-adsense-readiness.md) records the wider-directory research outcomes and remaining release blockers. A corroborated unrelated or parked website can be explicitly removed with `changes.website: ""` and attributed evidence; omitting the field preserves it. Removal-only evidence stays internal rather than linking readers back to the unrelated domain. Guide data preserves `published` when `updated` changes and carries retrieved source references.

Monthly source monitoring in `.github/workflows/content-source-check.yml` is configured for day 1 at 13:23 UTC and manual dispatch, with 90-day report artifacts. The workflow was verified active on November 2, 2026. A successful source-check run establishes that observations were collected, not that every source was available or that club facts stayed unchanged. JavaScript-only policy pages and empty/challenged responses require manual review; do not approve a footer-only hash as policy monitoring. See the [pilot source baseline review](docs/reports/2026-11-02-pilot-source-baselines.md).

The monthly workflow also runs `pnpm content:audit`. Read `.content-reports/freshness.json` in due-date order alongside `visitor-review.json`. Prices and calendars get a 30-day reminder. Other fields get 90 days. Explicit upcoming dates in full English month, day and year format can trigger an earlier check the day after the event. These rules help prioritize research. Confirm the actual source before editing any fact or date. Review affected advice in `lib/city-choices.ts` and `lib/state-intros.ts` when changing fields.

## Club photo permissions

The [December 18 review](docs/reports/2026-12-18-editorial-follow-up.md) includes [the decisions for 99 profiles](docs/reports/2026-12-18-photo-decisions.tsv). The archived manifest in `archive/club-images.json` records old associations. The original files remain in `archive/club-images/` for reconciliation. They are outside the public tree and excluded from Vercel uploads. A checkout with the archive is needed for the full content audit.

1. Check the exact work, club identity, rights holder and written grant. Keep private correspondence off the site and out of Git. A Google thumbnail, public post or directory import supplies no file-specific clearance. The legacy download commands are disabled.
2. Check that the grant covers the directory, commercial use, conversion and resizing, galleries, cards and social previews. The current renderer supports perpetual grants requiring no credit. Leave other material offline until the relevant credit, expiry or placement controls are in place.
3. For a cleared image, place the reviewed WebP under `public/images/clubs/` and add one record to the array in `data/images.json`. Use the exact `placeId`, `slug` and `filename`, the final file’s lowercase `sha256`, a public HTTPS `sourceUrl`, a non-sensitive `permissionRef` identifying the grant, the actual `checkedAt` date and `perpetualCommercialWebAndSocialWithoutCredit` set to true. Order the records by gallery preference. Only the filenames and display order reach gallery props.
4. Run `pnpm images:manifest`, `pnpm content:audit`, `pnpm test` and `pnpm build`. The manifest command validates the reviewed records and files without rewriting them. The build rejects extra, missing, changed or ambiguously matched files. An editor still has to verify the grant. Review `.content-reports/profile-photos.tsv` and `.content-reports/photo-inventory.json` in the monthly artifacts.
5. When permission is withdrawn, remove the file from the public tree and the corresponding record together. After an authorized release, verify both the direct URL and cached optimized variants.

## Health check

`pnpm health` runs the same script the weekly workflow runs: it fetches `/ads.txt`, `/robots.txt`, `/sitemap.xml`, and about thirty pages (an even spread plus fixed hub and legal pages), and asserts status 200, canonical host, a sitemap count within 10% of the previous run, the ad script on content pages, and no ad script on search results, the basic lookup, `/compare`, the legal pages or the 404 page. Pass `SITE_URL=https://preview-url` to check a preview deployment and `EXPECT_AD_SCRIPT=false` when the preview has no AdSense ID.

## License

The software is under the [Unlicense](LICENSE). Third-party photographs require their own permission.

## Curation review (November 1, 2026)

The local curation change reserves promoted profiles for approved, attributed descriptions. State pages now link to a separate lookup for basic records. See the [December directory audit](docs/reports/2026-12-18-directory-audit.md) for the current approach. See [the curation and monetization review](docs/reports/2026-11-01-curation-and-monetization-review.md) for measured population changes, practical guide additions, revenue priorities and release limits. This is a publication rule, not an AdSense approval guarantee.

## Local discovery pilot

`data/market-pilots.json` freezes the Bay Area research cohort and unresolved holds. `lib/markets.ts` selects deduplicated reviewed entities and gates the regional guide. Discovery facts and reviewed locations extend the existing approved enrichment overlay; `data/club-aliases.json` records sourced permanent redirects without deleting raw records. `components/ClubComparison.tsx` filters a public allowlist while retaining all eligible initial rows in prerendered HTML. Monthly monitoring includes alias sources and never republishes facts automatically.

RiderClubs discovery uses each entity's structured name, detail URL and explicit US locality/state. It does not derive names from prose or assign the search city's location to nearby results. Unsupported or incomplete structured records yield no candidates. Detail URLs identify candidates across searches; imported metadata still requires official-source review before publication. See the [import identity correction](docs/reports/2026-11-02-import-identity-integrity.md).

See `docs/reports/2026-11-01-market-depth-pilot.md` for research outcomes and `MONETIZATION.md` for pilot measurement. Use actual search/referral and AdSense data after release; local tests do not establish indexing, ad approval or revenue. The existing consent policy, ad eligibility and quarterly upkeep goal remain in force.
