# Rider access review · December 13, 2026

**Wait to apply for AdSense.** We reviewed every [open case from December 12](2026-12-12-visitor-follow-up.tsv). The [decision log](2026-12-13-visitor-decisions.tsv) records a change and a source for each of the 51 profiles. Of these, 43 now have both a published contact path and an answer about visiting, joining or eligible bikes. Eight need stronger evidence before promotion in guest search or fixed ad placements. The [complete field evidence](../../data/club-enrichment.json) includes 94 distinct URLs checked in this pass.

| Across the same 245 profiles | [Before](https://github.com/apait0317-source/MotorcycleClubsUS/commit/4861eff260b01b6174e4b2f331a3218940da1298) | After |
|---|---:|---:|
| Published contact or joining route | 225 | 238 |
| Contact plus guest, membership or bike detail | 194 | 237 |
| Contact plus specific guest or event information | 114 | 149 |
| Missing a contact or visitor detail | 51 | 8 |

These are internal editorial thresholds. A route may go through an association, sponsoring dealer or club group. We checked public destinations without sending messages or testing replies. A historical invitation describes that event only. A restriction or a ticketed spectator event can appear in guest search. Neither establishes permission to ride.

## Where the edits help

1. **Find the right chapter.** [Modesto](https://www.usmotorcycleclubs.com/clubs/soldiers-of-the-cross-motorcycle-ministry-modesto-ca) inherited a hold from a [mislocated San Francisco import](2026-11-02-import-identity-integrity.md). The old slug still redirects. Removing it from both Bay Area lists keeps it out of that comparison while allowing local evidence on the canonical profile. Riders can now distinguish [Bible study](https://sotc.faith/mens-bible-study) from [prospect requirements](https://sotc.faith/sotc-by-laws) and use the [ministry’s inquiry form](https://sotc.faith/become-a-member).
2. **Check conditions before traveling.** [Fowlerville](https://www.usmotorcycleclubs.com/clubs/knights-of-the-road-mc-fowlerville-fowlerville-mi) now separates a memorial request from the chapter’s [member invitation instructions](https://www.facebook.com/knightsoftheroadmcfowlerville/). [Asheville](https://www.usmotorcycleclubs.com/clubs/iron-order-mc-asheville-asheville-nc) adds the [national cruiser rule](https://ironordermc.net/about-us-iron-order-mc/faqs/) and [local form](https://www.iomcasheville.com/contact) without suggesting visitors can drop in. [Port City Wheelers](https://www.usmotorcycleclubs.com/clubs/port-city-wheelers-motorcycle-club-wilmington-nc) previously explained the charity work. It now shows the age restriction, entry donation and two towns for the [January 2026 anniversary](https://www.facebook.com/groups/497265055224638/posts/1401678744783260/).
3. **Avoid misleading contacts.** [Gulfport](https://www.usmotorcycleclubs.com/clubs/asgard-mc-gulfport-ms) points racers to the [track](https://gulfportdragway.com/contact-us/). [Jonesboro](https://www.usmotorcycleclubs.com/clubs/association-motorcycle-club-jonesboro-ar) identifies the [District 2 Toy Run partner](http://www.arkansasabate.org/Newsletter/December%202026.pdf). Each clearly labels the contact’s role. The profile, metadata and schema omit unreviewed phone numbers. Profiles lacking a contact also withhold unreviewed street directions. [Jacksonville](https://www.usmotorcycleclubs.com/clubs/one-blood-mc-jacksonville-fl) attributes past requirements to an [officer interview](https://www.youtube.com/watch?v=ZdwP7CxC9Qg) and omits the obsolete site.

## What still needs verification

Run `pnpm content:audit` and review `.content-reports/visitor-review.json`. Prioritize records with overdue evidence, then filter by `nextCheck`. The 90-day review window runs by source. Recheck dates and availability before each scheduled event. Use the source’s own terms and keep a separate date for every field. Do not transfer a chapter’s rule to another chapter or infer access from a photograph. Preserve old link holds until the destination has been reviewed.

| Follow-up | Cases | Evidence needed |
|---|---|---|
| verify-club-beyond-event | Asgard, Association MC | A chapter-controlled inquiry path independent of the venue or co-host. |
| verify-contact | Bull City Riders, One Blood, Scorpions Oakland County, Second to None Anchorage, Tru Ryderz Columbus | Current chapter contact via an official site, verified public group or recognized association. Check identity and location. Avoid private profiles and storefronts. |
| verify-participation | Motorcycle Charity Associates | A specific entry rule, rider invitation, membership term or bike requirement. [Route footage](https://www.vipride.net/) alone cannot establish access. |

Each partial profile offers a correction link and a state guest search only where matching clubs exist. Otherwise the profile links to the [guest guide](https://www.usmotorcycleclubs.com/guides/can-i-ride-as-a-guest). Social links can require sign-in. Seek accessible HTTPS equivalents for the five plain HTTP sources, including the district documents and IMRG notice. Avoid transmitting data over HTTP. Prioritize better alternatives to older event flyers. No new profiles or changes to advertising configuration, analytics or photo permissions.

## Release checks

- Production build, TypeScript, all 313 tests, content audit, application lint and lint on changed tests and scripts passed. Repository-wide lint still reports 14 errors and nine warnings in unchanged import, image and scraping scripts.
- Compared all 332 sitemap entries to the prior build. Membership was unchanged. Each built page had one heading at level one, the expected canonical and no noindex directive. All embedded JSON-LD parsed. Verified every new evidence link and updated rider field in the built profiles. Crawler rules allow search and profile access.

## Before submitting

- Check the eight exceptions against [publisher-content value](https://support.google.com/publisherpolicies/answer/11112688?hl=en) and [replicated content](https://support.google.com/publisherpolicies/answer/11190248?hl=en). Confirm first-visit details and contact routes, retest unavailable destinations and verify private correction delivery with an authorized sender and recipient.
- Confirm [account and site eligibility](https://support.google.com/adsense/answer/9724?hl=en), publisher ownership and [privacy disclosures](https://support.google.com/adsense/answer/1348695?hl=en). Verify [regional consent](https://www.google.com/about/company/user-consent-policy/) and [certified consent platform requirements](https://support.google.com/adsense/answer/13554116?hl=en) where applicable. Test accept, reject, persistence and withdrawal.
- Inspect [crawler access and noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), representative live canonicals and sitemap processing in Search Console. Verify Auto ads exclusions and [accidental-click safeguards](https://support.google.com/adsense/answer/1346295?hl=en) on mobile and desktop, including soft navigation and both empty and filled slots. Keep units after the editorial content away from search, contact and navigation controls. See the [policy review](2026-12-12-editorial-checks.md). No AdSense application or account changes were made.
