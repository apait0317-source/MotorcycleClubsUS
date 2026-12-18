import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { getAllClubs, isListableClub } from '../lib/data';
import { checkClubPhotos } from './check-club-photos';

// Include excluded and superseded rows. Static files used to be reachable
// independently of club visibility. Keep provenance separate from permission.
export function photoInventory() {
  const approved = checkClubPhotos(process.cwd());
  const legacy: Record<string, string[]> = JSON.parse(readFileSync('archive/club-images.json', 'utf8'));
  const raw: { place_id: string; slug: string; featured_image?: string; featured_image_original?: string }[] =
    JSON.parse(readFileSync('data/clubs.json', 'utf8'));
  const dir = resolve('archive/club-images');
  const available = new Set(readdirSync(dir));
  const profiles = new Set(getAllClubs().filter(isListableClub).map(c => c.place_id));
  const rows = raw.flatMap(club => {
    const id = club.place_id;
    const files = (legacy[id] ?? []).map(filename => {
      if (!available.delete(filename)) throw new Error(`Missing or repeated archive file: ${filename}`);
      const sha256 = createHash('sha256').update(readFileSync(resolve(dir, filename))).digest('hex');
      return { filename, sha256 };
    });
    const hosts = [...new Set([club.featured_image, club.featured_image_original]
      .filter((url): url is string => Boolean(url)).map(url => URL.canParse(url) ? new URL(url).hostname : 'local import'))];
    const published = approved.get(id) ?? [];
    if (!files.length && !hosts.length && !published.length) return [];
    return [{ placeId: id, slug: club.slug, profile: profiles.has(id), hosts, files,
      legacyDecision: files.length ? 'held' : hosts.length ? 'reference only' : 'none', published }];
  });
  if (available.size) throw new Error(`Unmapped archive file: ${[...available][0]}`);
  return rows;
}

export function profilePhotoReport(rows: ReturnType<typeof photoInventory>) {
  return [
    'slug\tplaceId\timportHosts\tlegacyDecision\tarchivedFiles\tsha256InFileOrder\tapprovedPublicFiles',
    ...rows.filter(r => r.profile).sort((a, b) => a.slug.localeCompare(b.slug)).map(r =>
      [r.slug, r.placeId, r.hosts.join('|'), r.legacyDecision, r.files.map(f => f.filename).join('|'),
        r.files.map(f => f.sha256).join('|'), r.published.join('|') || 'none'].join('\t')),
  ].join('\n') + '\n';
}
