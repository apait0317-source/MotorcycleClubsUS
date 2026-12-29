import { createHash } from 'node:crypto';
import { load } from 'cheerio';

export type SourceBaseline = { url: string; reviewedAt: string; contentHash: string };
export type SourceObservation = { url: string; checkedAt: string; status: number | null; finalUrl?: string; contentHash?: string; error?: string };
export function compareSource(baseline: SourceBaseline, observation: SourceObservation): { state: 'unchanged' | 'changed' | 'redirected' | 'unavailable'; reason: string } {
  if (observation.error || observation.status === null || observation.status < 200 || observation.status >= 300 || !observation.contentHash) return { state: 'unavailable', reason: observation.error || `HTTP ${observation.status}; no club status conclusion` };
  if (observation.finalUrl && observation.finalUrl !== baseline.url) return { state: 'redirected', reason: 'Final URL differs; manual review required' };
  return observation.contentHash === baseline.contentHash ? { state: 'unchanged', reason: 'Normalized text hash matches' } : { state: 'changed', reason: 'Text hash differs; review hint only, not proof a club fact changed' };
}
// Prefer the first main element; fall back to body for pages without main.
// Remove navigation and non-content elements before collapsing whitespace.
export function normalizeSourceHtml(html: string): string {
  const $ = load(html);
  $('script, style, nav, noscript, template').remove();
  return ($('main').length ? $('main').first() : $('body')).text().replace(/\s+/g, ' ').trim();
}
export function hashSourceHtml(html: string): string {
  const normalized = normalizeSourceHtml(html);
  if (/just a moment|verify (?:that )?you are human|checking your browser|enable javascript and cookies to continue|attention required.*cloudflare/i.test(normalized)) throw new Error('Possible access challenge; manual review required');
  if (!normalized) throw new Error('No normalized source text');
  return createHash('sha256').update(normalized).digest('hex');
}
export async function observeSource(url: string, options: { fetcher?: typeof fetch; timeoutMs?: number; maxBytes?: number } = {}): Promise<SourceObservation> {
  const observation: SourceObservation = { url, checkedAt: new Date().toISOString(), status: null };
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  const deadline = new Promise<never>((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(new Error('Source timeout')); }, options.timeoutMs ?? 15_000); });
  try {
    return await Promise.race([deadline, (async () => {
      const response = await (options.fetcher ?? fetch)(url, { signal: controller.signal, redirect: 'follow', headers: { 'User-Agent': 'USMotorcycleClubs-SourceReview/1.0' } });
      observation.status = response.status;
      observation.finalUrl = response.url || url;
      if (!response.ok) { await response.body?.cancel(); return observation; }
      const maxBytes = options.maxBytes ?? 2 * 1024 * 1024;
      if (Number(response.headers.get('content-length')) > maxBytes) throw new Error('Response exceeds byte limit');
      if (!response.body) throw new Error('Missing response body');
      reader = response.body.getReader();
      const chunks: Uint8Array[] = []; let size = 0;
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        size += chunk.value.byteLength;
        if (size > maxBytes) throw new Error('Response exceeds byte limit');
        chunks.push(chunk.value);
      }
      observation.contentHash = hashSourceHtml(Buffer.concat(chunks).toString('utf8'));
      return observation;
    })()]);
  } catch (error) {
    observation.error = error instanceof Error ? error.message : String(error);
    delete observation.contentHash;
    controller.abort();
    void reader?.cancel().catch(() => {});
    return observation;
  } finally { clearTimeout(timer); }
}

export type SourceReportEntry = SourceObservation & {
  state: 'unchanged' | 'changed' | 'redirected' | 'unavailable' | 'needs-baseline';
  reason: string;
  baselineMissing: boolean;
  reviewedAt?: string;
  proposedBaseline?: { url: string; contentHash: string };
};
export function sourceReportEntry(baseline: SourceBaseline | undefined, observation: SourceObservation): SourceReportEntry {
  if (baseline) return { ...observation, ...compareSource(baseline, observation), baselineMissing: false, reviewedAt: baseline.reviewedAt };
  const availability = compareSource({ url: observation.url, reviewedAt: '', contentHash: '' }, observation);
  if (availability.state === 'unavailable') return { ...observation, ...availability, baselineMissing: true };
  return { ...observation, state: 'needs-baseline', reason: 'New recorded source requires a manually reviewed baseline', baselineMissing: true, proposedBaseline: { url: observation.url, contentHash: observation.contentHash! } };
}
import type { ClubEnrichment } from './types';
import type { ClubAlias } from './club-aliases';

export function collectReviewedSourceUrls(enrichments: readonly ClubEnrichment[], aliases: readonly ClubAlias[]): string[] {
  return [...new Set([...enrichments.flatMap(entry => [
    ...entry.evidence.map(source => source.url),
    entry.changes.website, entry.changes.discovery?.contactUrl, entry.changes.discovery?.eventContactUrl, entry.changes.discovery?.calendarUrl,
  ].filter((value): value is string => Boolean(value))),
    ...aliases.flatMap(alias => alias.sources.map(source => source.url))])].sort();
}

// Cover the public source lists as well as the more granular citations.
// Same-site guide links are checked by the internal route audit instead.
export function collectPublicationSources(
  guides: readonly import('./guides').Guide[],
  organizations: readonly import('./verified-chapters').VerifiedChapterOrg[],
  directoryLinks: readonly (string | undefined)[],
): string[] {
  const links = [
    ...guides.flatMap(guide => [
      ...(guide.sources ?? []).map(source => source.url),
      ...guide.sections.flatMap(section => (section.references ?? []).map(source => source.url)),
    ]),
    ...organizations.flatMap(org => [
      org.website, ...org.sources.map(source => source.url),
      ...org.chapters.flatMap(chapter => [
        chapter.website, chapter.sourceUrl, chapter.mapsUrl,
        ...(chapter.descriptionEvidence ?? []).map(source => source.url),
      ]),
      ...(org.stateCoverage ?? []).map(entry => entry.sourceUrl),
    ]),
    ...directoryLinks,
  ];
  return [...new Set(links.filter((link): link is string => {
    if (!link) return false;
    const url = URL.parse(link);
    return !!url && ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
  }))].sort();
}

// Each organization gets a single queue, even when URLs mix HTTP, HTTPS and www.
// Keep the output in input order so two audit runs are easy to compare.
export async function observeByHost(urls: string[], observe = observeSource): Promise<SourceObservation[]> {
  const queues = new Map<string, number[]>();
  urls.forEach((url, i) => {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (!queues.has(host)) queues.set(host, []);
    queues.get(host)!.push(i);
  });
  const pending = Array.from(queues.values()).sort((a, b) => b.length - a.length).values();
  const observations: SourceObservation[] = [];
  async function worker() {
    for (const queue of pending) {
      for (const index of queue) observations[index] = await observe(urls[index]);
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  return observations;
}
