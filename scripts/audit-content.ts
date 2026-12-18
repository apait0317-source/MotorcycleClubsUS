import { freshnessQueue } from '../lib/freshness';
import { sharedProfileDomains, visitorAudit } from '../lib/visitor-audit';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditContent } from '../lib/content-audit';
import { getClubImages } from '../lib/images';
import { getAllClubs, isListableClub, isMotorcycleClub } from '../lib/data';

const report = auditContent(getAllClubs());
const directory = resolve('.content-reports');
mkdirSync(directory, { recursive: true });
writeFileSync(resolve(directory, 'content-audit.json'), `${JSON.stringify(report, null, 2)}\n`);
// Potential score is a diagnostic projection, never editorial approval.
const columns = ['placeId', 'expectedName', 'slug', 'state', 'score', 'descriptionPoints', 'website', 'missingFields', 'potentialScoreAfterDescription', 'sourceBackedDescription', 'previouslyScoreEligible'] as const;
const csvCell = (value: unknown) => `"${String(Array.isArray(value) ? value.join(';') : value).replaceAll('"', '""')}"`;
writeFileSync(resolve(directory, 'content-candidates.csv'), [
  columns.join(','), ...report.candidates.map(row => columns.map(key => csvCell(row[key])).join(',')),
].join('\n') + '\n');
const { records, candidates, ...summary } = report;
console.log(JSON.stringify({ ...summary, auditedRecords: records.length, candidateCount: candidates.length, reports: directory }, null, 2));

const now = new Date();
const reminders = freshnessQueue(getAllClubs(), now);
const due = reminders.filter(item => item.due);
writeFileSync(resolve(directory, 'freshness.json'), JSON.stringify(reminders, null, 2) + '\n');
const horizon = new Date(now.getTime() + 31 * 86400000).toISOString().slice(0, 10);
const upcoming = reminders.filter(item => !item.due && item.reviewOn <= horizon);
const update = `${due.length} field and source checks due across ${new Set(due.map(item => item.slug)).size} profiles. `
  + `${new Set(upcoming.map(item => item.slug)).size} profiles have checks coming up through ${horizon}. See freshness.json for dates and URLs.`;
console.log(update);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, update + '\n\n');
const visits = visitorAudit(getAllClubs(), now);
writeFileSync(resolve(directory, 'visitor-review.json'), JSON.stringify(visits, null, 2) + '\n');
console.log('Profiles with an approved contact and visitor detail:', visits.filter(row => row.hasVisitorInformation).length);
console.log('Profiles matching the guest filter:', visits.filter(row => row.guestSearchEligible).length);
for (const check of ['verify-contact', 'verify-club-beyond-event', 'verify-participation', 'resolve-hold']) {
  console.log(check, visits.filter(row => row.nextCheck === check).length);
}
console.log('Profiles with visitor sources due for review:', visits.filter(row => row.due.length).length);
const domains = sharedProfileDomains(getAllClubs());
writeFileSync(resolve(directory, 'shared-domains.json'), JSON.stringify(domains, null, 2) + '\n');
console.log('Shared website hosts to check manually:', domains.length);

// Inventory only. A manifest entry or an accessible URL cannot prove permission.
const photos = getAllClubs().filter(isMotorcycleClub).flatMap(club => {
  const files = getClubImages(club.place_id).map(image => image.filename);
  const external = [...new Set([club.featured_image, club.featured_image_original].filter(Boolean))];
  if (!files.length && !external.length) return [];
  return [{ slug: club.slug, profile: isListableClub(club), files, external }];
});
writeFileSync(resolve(directory, 'photo-inventory.json'), JSON.stringify(photos, null, 2) + '\n');
console.log('Profiles with photo references to reconcile against permission records:', photos.filter(item => item.profile).length);
