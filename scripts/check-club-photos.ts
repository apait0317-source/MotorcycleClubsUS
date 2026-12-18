import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { photoManifest, type PhotoPermission } from '../lib/club-photo-rights';

// Next serves arbitrary files under public, including files omitted from the
// gallery. Check both directions before building, even for an empty manifest.
export function checkClubPhotos(root: string) {
  const dir = join(root, 'public', 'images', 'clubs');
  const permissions: PhotoPermission[] = JSON.parse(readFileSync(join(root, 'data', 'images.json'), 'utf8'));
  const manifest = photoManifest(permissions);
  const files = new Set<string>();
  if (existsSync(dir)) {
    if (!lstatSync(dir).isDirectory()) throw new Error('Expected a club photo directory');
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile()) throw new Error(`Unexpected path in club photos: ${entry.name}`);
      files.add(entry.name);
    }
  }
  if (permissions.length) {
    const clubs: { place_id: string; slug: string }[] = JSON.parse(readFileSync(join(root, 'data', 'clubs.json'), 'utf8'));
    for (const photo of permissions) {
      const matches = clubs.filter(c => c.place_id === photo.placeId);
      if (matches.length !== 1 || matches[0].slug !== photo.slug) throw new Error(`Ambiguous club for ${photo.filename}`);
      if (!files.delete(photo.filename)) throw new Error(`Missing club photo: ${photo.filename}`);
      const digest = createHash('sha256').update(readFileSync(join(dir, photo.filename))).digest('hex');
      if (digest !== photo.sha256) throw new Error(`Changed club photo: ${photo.filename}`);
    }
  }
  if (files.size) throw new Error(`Public club photo without a permission record: ${[...files][0]}`);
  return manifest;
}
