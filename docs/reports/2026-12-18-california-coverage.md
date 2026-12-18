# California review of the remaining 142 listings

On December 18, 2026, the [previous batch](2026-12-18-california-follow-up.md) left 142 basic listings at local commit `f687b7d`. The [decision log](2026-12-18-california-decisions.tsv) records one outcome for every original slug. It includes a destination, evidence or the question still open, and example searches. A search is a research lead. Only inspected documents support public details.

| Outcome | Original rows | Reader sees |
| --- | ---: | --- |
| New reviewed profiles | 2 | Old Crows and Los Angeles H.O.G. Area #1, with sources and planning guidance |
| Existing chapter directories | 76 | California coverage for the named organization, including limits on location evidence |
| Regional resources | 11 | Nine guides on the California page, with contact and eligibility sources |
| Chapter duplicate | 1 | One CVMA 33-2 listing on the CVMA hub |
| Course exclusion | 1 | A neutral unavailable notice for MSF Course Monterey |
| Basic with public citations | 9 | Six AMA charter contacts, a club contact form and two historical event sources |
| Basic awaiting stronger evidence | 42 | A specific question for a correction, with no imported contact or directions |
| **Total** | **142** | **51 remain in the basic lookup** |

## What changed for riders

- [Old Crows](https://old-crows.ueniweb.com/) publishes age and motorcycle requirements. The proposed show has no firm date, and the phone details conflict. The profile points to the club’s form. [Chico](../../lib/city-choices.ts) now compares a road outing with a Paradise Ridge trail work day and opens the existing planning worksheet.
- The Los Angeles HOG import had no chapter number. I used [Los Angeles Area #1, Chapter 0210](https://la1hog.com/code/Home.aspx?Str=Y) as a specific replacement for that generic listing. This is an editorial choice. The source identifies El Segundo as the meeting city and lists Marina del Rey in the header. The [local application](https://la1hog.com/code/UdpDisplay.aspx?UID=10) requires two forms. The [ride instructions](https://la1hog.com/code/UdpDisplay.aspx?UID=6) distinguish arrival from departure. Neither new profile assumes guest access.
- [41 Mongols](https://mongolnation.com/chapters/) imports lead to state coverage. The organization names California without naming those cities. [18 Hells Angels](https://www.hells-angels.com/usa/) imports include county, valley and nomadic names as well as city matches. The 17 Vagos imports lead to the [existing directory](../../data/verified-chapters.json). The charter map lacks a reliable update date. Its previous maintenance concerns and indexing hold remain. No new city pins, visitation instructions or assertions of current activity were added.
- The [regional resources](../../data/california-resources.json) cover Northern California Norton, Over The Hill Gang South, Badgers, Viewfinders, Motor Maids, Marines MC Southern California, Silent Service, B.A.C.A. and Patriot Guard Riders. A regional source helps a reader choose the right contact even when an old local chapter label remains unverified. B.A.C.A. Central and Southern lead to one chapter finder. State and northern Patriot Guard records share a guide that distinguishes the two calendars. The Norton meeting rotates, and the Bay Area city hold remains.
- The [CVMA website](https://www.combatvets332.com/) and both imports agree on the chapter number and domain. The [event archive](https://www.combatvets332.com/upcoming-past-events) links a Stockton account. The hub keeps the Stockton label and asks readers to confirm the activity location. Neither Manteca nor Stockton was verified as a regular meeting site.
- The Monterey record explicitly identifies a training course. The [MSF](https://msf-usa.org/start-your-ride/basic-ridercourse/) and [CHP](https://www.chp.ca.gov/programs-services/programs/california-motorcyclist-safety) sources establish the type of service only. No claim is made about the Seaside operator, training site or schedule.

## Remaining work

The [lookup](../../data/california-lookup.json) keeps the 51 unresolved names searchable with a correction link for each. Twenty have a conflicting, generic or unsupported city, so the city label and city match are withheld. A name itself may still contain a location. The 42 entries without a public citation include archival leads and failed matches. An inaccessible website does not establish that a group has closed.

1. Check the six AMA contacts for new programs. RUTS North has a District 36 listing but its latest AMA event found was the 2019 Wilseyville Family Fun Run. Keep its requirements separate from the other two RUTS records. Resolve the older Orange County import against the Garden Grove charter before merging anything.
2. Recheck LA Area #1’s calendar on January 17, 2027. Confirm guest terms and Old Crows’ application availability before adding either to the guest filter. For Over The Hill Gang South, the 2027 application and general About page disagree on minimum age. Riders under 30 should confirm their class.
3. Seek current public notices for Hellbent and San Diego Deuces. The 2024 event listing and 2025 food giveaway support historical notes only. Rare Breed lists Gardena with conflicting hours. Black Sabbath’s historical website and 2019 application give insufficient assurance for an online application. The former River City Harley Riders domain serves unrelated content.
4. Check new correction submissions for local chapter numbers and club-operated pages. Use the decision log for the next source needed. No clubs were contacted. Earlier visitor questions and photo permissions remain open.

## Local verification

The California profile count rose from 82 to 84. Profiles with contact and visitor details rose from 81 to 83. The guest filter remains at 58. Nationwide totals are 287 profiles, 1,279 basic entries and 25 indexed city comparisons. The raw imports, previous 631 review records, chapter registry, image restrictions, ad gates and indexing thresholds are unchanged.

- All 349 tests passed, including [six coverage tests](../../tests/pages/california-coverage.test.ts). Lint, type checking and the content audit passed. Earlier tests now distinguish legacy chapter imports from broader coverage links, require dated evidence for basic source links and still check every correction target.
- The 62 added citations across the [review records](../../data/club-enrichment.json), regional resources and basic rows cover 49 distinct retrieved URLs. The decision log includes additional contextual sources. Regional URLs now participate in the regular source check. The full nationwide external monitor was not run.
- Both local production configurations passed. Each crawl checked 381 sitemap URLs, 406 pages overall and 1,397 distinct internal paths and fragments. The dummy-ad build passed the health check and 1,173 asset checks. Chromium checked the 139 redirect destinations and anchors, both new profiles, the course exclusion, legacy bookmarks, search and worksheets at 390 and 1,366 pixels.

All checks were local. They cannot establish why AdSense issued the earlier finding or predict a review outcome.
