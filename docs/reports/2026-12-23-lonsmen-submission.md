# Lonsmen Motorcycle Club of New England: submission review

**Decision:** Eligible for one source-reviewed Massachusetts profile, subject to release approval. Keep the submission open. Do not publish or merge this patch without approval.

- Submission: [issue #9](https://github.com/apait0317-source/MotorcycleClubsUS/issues/9), open on December 23, 2026, with no comments.
- Base: main at `eb2bdbdeff21dc540fa14af215010f2bda5b3f30`.
- Reviewed: December 23, 2026.
- Proposed route: `/clubs/lonsmen-motorcycle-club-of-new-england-sharon-ma`.

## Evidence and editorial decisions

| Field | Evidence | Decision |
| --- | --- | --- |
| Identity and eligibility | [Club home](https://lonsmen.com/), [Jewish Motorcyclists Alliance member roster](https://jmar2r.org/clubs.phtml), [club alliance page](https://lonsmen.com/jma/) | The group identifies itself as Lonsmen MC, organizes rides, and belongs to the alliance. The alliance uses the submitted full name and places this member club in Massachusetts. The original canonical and enrichment files contain no Lonsmen name or domain. |
| Geography | [Club home](https://lonsmen.com/) | The club states that rides usually originate in the Sharon, Canton and Easton area. Members come from Massachusetts, Rhode Island and New Hampshire. Use Sharon as the first named municipality for directory routing, not as a claimed headquarters or venue. Leave the street address and map link empty. The alliance's broader regional label is less specific than the club's own account. |
| Other chapters | [About](https://lonsmen.com/about/), [alliance roster](https://jmar2r.org/clubs.phtml) | Charlotte and metro Baltimore are distinct sister chapters. Do not add them or create additional listings for Rhode Island or New Hampshire. |
| Riding and affiliation | [Club home](https://lonsmen.com/), [alliance page](https://lonsmen.com/jma/) | Motorcycle club with road/social rides and participation in the alliance's annual Ride 2 Remember. No future event date, schedule or route is promised. |
| Participation | [Club home](https://lonsmen.com/) | The club describes men and women as members, welcomes people outside the Jewish faith and includes trikes. These are published eligibility and vehicle facts, not proof of automatic admission or an invitation to guest rides. |
| Contact | [Public contact form](https://lonsmen.com/contact/) | The form asks for personal contact details, a message, riding experience, how the rider learned about the club and current or former club affiliations. CAPTCHA applies. It is an inquiry path, not an application approval or event registration. No form was submitted and delivery was not tested. No verified direct phone, email or physical meeting point. |

No verified age, licensing, experience minimum, dues, brand, engine-size, prospecting, approval, guest or passenger rules were found in the reviewed sources. Do not assign guest eligibility. No club photo or logo was copied and no image rights are assumed. Field-level source records are included in the enrichment patch. New URLs require the existing source-baseline review; no monitoring hash has been fabricated.

## Change scope

Add one canonical record and an exact guarded enrichment with an original summary, contact and riding facts. Add the Sharon city row and adjust imported Massachusetts counts. The profile earns the existing score of 3 (original description: 2; official website: 1) and passes the source-reviewed gate.

Keep the profile in the existing pending placement-review set. Although the direct contact and eligibility facts satisfy the visitor-information rule, adding them must not activate publisher scripts or fixed placements without separate review. No other placement holds, advertising configuration, indexing thresholds, analytics, consent, photo manifest, deployment, health baseline or account settings are changed.

## Local validation (December 23, 2026)

The source files needed for this patch and the targeted checks were retrieved from the GitHub repository and matched against their Git blob hashes. A local exact-file snapshot was used because a full clone was blocked by a TLS certificate error. Node 24's native TypeScript stripping with a local alias/JSON loader was used for the existing test runner. The loader only removed two type-only imports normally elided by TypeScript tooling; it is not part of the patch.

| Measure | Before | After |
| --- | ---: | ---: |
| Raw canonical data rows | 2,107 | 2,108 |
| Routable canonical rows | 2,102 | 2,103 |
| Indexed club profiles | 302 | 303 |
| Massachusetts reviewed profiles | 4 | 5 |
| Profiles with visitor information | 302 | 303 |
| Profiles with guest information | 199 | 199 |
| Indexable states | 35 | 35 |
| Indexable cities | 26 | 26 |
| Sitemap URLs | 397 | 398 |

Only the proposed Lonsmen profile URL was added; no sitemap URLs were removed. Sharon remains below the two-profile city indexing threshold and routes to the Massachusetts state page.

Targeted checks: 82 passed, 0 failed, including the three new listing tests, existing enrichment, publication, route, nationwide content, state counts, description originality, ad settings, ad placement and search-engine metadata checks. The full enrichment set was validated using the production validator. Baseline and patched sitemap were generated using the repository sitemap function. Existing data rows were preserved.

## Before release

Apply the patch against the reviewed base or rebase and inspect any intervening changes. Run `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm typecheck`, `pnpm lint:app`, `pnpm build`, and `pnpm content:audit` on the full checkout. Those full dependency-based checks and rendered preview were not run in the limited local snapshot. Inspect the proposed profile in a preview on desktop and mobile: source links, contact form destination, canonical metadata, no unreviewed address/phone/photo, no guest access flag and no ads. Confirm the sitemap change and source-baseline requirements. No Search Console indexing verdict, AdSense approval or production deployment has been established.

The issue remains open; no GitHub branch, pull request, comment or release was created.

## Approved release validation (December 24, 2026)

The explicit production release request supersedes the December 23 draft-only status. The full Git checkout was obtained at the same reviewed base. Validation used Node 22 and dependencies from an installed pnpm 10 checkout with a byte-identical lockfile. A fresh offline install could not run under the available pnpm 11 wrapper, so the pinned dependency executables were run directly.

- Full repository suite: 371 passed, zero failed or skipped.
- TypeScript, application lint, and lint of the added test: passed.
- Next.js production build, content audit, and existing built-output check: passed (398 distinct sitemap URLs; 32,129 public output files scanned).
- New profile HTML: one heading, exact canonical, official contact link, indexable, no unreviewed address, no publisher placement, and no private editorial notes. With simulated publisher and slot IDs configured, server rendering still suppressed advertising. The Sharon city URL stays out of the sitemap.
- The existing visitor survey and guest counts remain 303 and 199, respectively. No deployment or advertising settings were modified. External contact form delivery and actual search-engine indexing remain unverified.
