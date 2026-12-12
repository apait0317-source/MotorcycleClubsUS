import { sharedProfileDomains, visitorAudit } from '../lib/visitor-audit';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditContent } from '../lib/content-audit';
import { getAllClubs } from '../lib/data';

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

const visits = visitorAudit(getAllClubs(), new Date());
writeFileSync(resolve(directory, 'visitor-review.json'), JSON.stringify(visits, null, 2) + '\n');
console.log('Profiles with an approved contact and visitor detail:', visits.filter(row => row.hasVisitorInformation).length);
console.log('Profiles with visitor sources due for review:', visits.filter(row => row.due.length).length);
const domains = sharedProfileDomains(getAllClubs());
writeFileSync(resolve(directory, 'shared-domains.json'), JSON.stringify(domains, null, 2) + '\n');
console.log('Shared website hosts to check manually:', domains.length);
