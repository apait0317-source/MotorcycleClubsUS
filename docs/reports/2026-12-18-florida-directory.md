# Florida motorcycle directory review

Reviewed December 18, 2026 against the directory at commit `2c0766a`.

Florida ranked second after California by eligible directory entries, with 114 compared with California’s 149 and New York’s 104. Florida also ranked second by raw rows (126). The starting Florida directory included 10 profiles, 10 chapter records and 94 basic entries. The [decision log](2026-12-18-florida-decisions.tsv) tracks each of the 94 original slugs. Search terms are research leads only.

| Decision | Original rows | Reader destination |
| --- | ---: | --- |
| New profile | 15 | Reviewed summary and field sources |
| Chapter coverage | 16 | Florida section of the Outlaws chapter directory |
| Duplicate chapter | 1 | Existing CVMA 20-1 record in Rockledge |
| Regional guidance | 13 | Nine sourced sections on the Florida page |
| Exclude from club results | 4 | Unavailable notice on the original route |
| Basic with citations | 8 | A specific question and a dated source |
| Basic awaiting confirmation | 37 | A specific correction request |
| **Total** | **94** | **45 basic entries remain** |

The revised directory has 25 Florida profiles, 10 chapter records and 45 basic entries. The regional and chapter redirects remain searchable without inflating club counts. All raw imports are preserved. No image rights or imported contact details were inferred.

## Decisions that affect travel

- [Florida Trail Riders](https://floridatrailriders.com/pages/event-scedule) and its [named event table](https://floridatrailriders.com/pages/hare-scrambles-live-scoring-and-race-results) support six profiles alongside the AMA charter and event records. The listings distinguish charter towns, competition sites and dates. The May 2027 Treasure Coast hare scramble needs organizer confirmation. The [AMA history](https://services.americanmotorcyclist.com/CharterAndEventSearch/Event/?orgGUID=ccc12f28-0007-cea8-95fa-0b404320c2d6) lists Okeechobee and the series lists Indiantown. The January 2026 flyer cannot settle the 2027 venue.
- [Florida Trials Association](https://floridatrialsassoc.com/) invites observers and explains how competitors select a line. The [charter](https://services.americanmotorcyclist.com/CharterAndEventSearch/Charter/Details/ccc12f28-0007-cc9d-81ef-0b404320c2d6) lists Fort Myers. The old Windermere URL still works. Riders should use the [event schedule](https://floridatrialsassoc.com/event-schedule/) for directions.
- Orlando now supports a [local comparison](../../lib/city-choices.ts) and worksheet. The [Buffalo Soldiers scholarship](https://www.bsmcorlfl.com/bsmc-orlando-scholarship/) deadline and [CFMR restaurant tour](https://www.cfmrhq.com/events) are historical. Neither establishes a current meeting place. The Buffalo Soldiers URL retains an old Dallas label because the approved Orlando identity already used that slug.
- The [Florida CVMA roster](https://cvmaflorida.org/fl-chapters/) places 20-1 in Rockledge. The Palm Bay import has the same chapter number and domain. Its saved links lead to one chapter record. [Port Orange 20-13](https://www.cvmafl2013.org/contact.html) has a separate public meeting policy. These are different chapters.
- The [Outlaws roster](http://www.outlawsmcworld.com/chapter.htm) lists regions as well as cities. The imported Treasure Coast label has no clear match. The state note preserves that distinction. The separate Outlaws Inc record lacks sufficient identifying information to merge. No unsupported city coverage was added for Pagans or Vagos.
- [Regional options](../../data/florida-resources.json) cover Alternative MC, Enforcers MC, Motor Maids, Patriot Guard Riders, Blue Knights, B.A.C.A., Four Kings, Red Knights and North Florida Council of Clubs. A regional resource may resolve a rider’s question while leaving the imported city or chapter number unverified.

## Classification and follow-up

Homestead Driving Club and P1 Motor Club describe driving facilities or programs. Level Up Moto advertises commercial media and instructional services. Bikers Against Drunk Drivers describes a prevention campaign. I excluded these four from riding club results based on their published purpose. This makes no claim about closure.

The [correction list](../../data/florida-lookup.json) suppresses 22 uncertain city labels and their city-only search matches. Names can still contain a place. First Coast Leathernecks and The Bunker share an imported social page and address. Establish whether one is a venue before merging them. Several Facebook pages could not be inspected directly. Do not infer inactivity from an access failure. Requests should seek an organization page or dated public notice, never private clubhouse directions.

Of the 15 new profiles, 11 have a sourced contact route. Six have both a contact and participation or equipment details. Only Florida Trials and CVMA 20-13 provide explicit guest information with a contact. Seek direct rider inquiry paths for Gideons, CFMR, American Voyager and Suncoast Brotherhood. Revisit date-specific notices after the relevant season. Keep the existing advertising and guest eligibility rules.

## Checks

- All 85 unique destinations in the decision log returned successful responses after retries. This measures reachability. The club and event documents supplied the evidence for publication.
- Checked 37 distinct public evidence URLs across the 10 existing Florida profiles. Ten requests needed an alternate retrieval, including BMW, Apollo and One Blood references. Their content was available through Firecrawl. No bulk changes to review dates.
- 353 tests passed. Type checking, lint, content audit and production build passed. The local crawl covered 397 sitemap URLs and 422 pages overall with no internal link, fragment or metadata problems.
- Chromium at 390 and 1366 pixels checked the 94 original destinations, including 75 direct permanent redirects, correction details, sample saved fragments and searches, guest results and the two-club Orlando worksheet.
