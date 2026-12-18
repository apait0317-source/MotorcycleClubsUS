import type { Club, ClubImageRef } from './types';
import manifestData from '@/data/images.json';
import { photoManifest, type PhotoPermission } from './club-photo-rights';

const manifest = photoManifest(manifestData as PhotoPermission[]);

export function getClubImages(placeId: string): ClubImageRef[] {
  const files = manifest.get(placeId);
  if (!files || files.length === 0) return [];
  return files.map((filename, index) => ({
    filename,
    isPrimary: index === 0,
    displayOrder: index,
  }));
}

export function clubHasImages(placeId: string): boolean {
  return Boolean(manifest.get(placeId)?.length);
}

// Clubs with a local photo first, then by rating and review count.
export function sortForDisplay<T extends Club>(clubs: T[]): T[] {
  return [...clubs].sort((a, b) => {
    const imgDiff = Number(clubHasImages(b.place_id)) - Number(clubHasImages(a.place_id));
    if (imgDiff !== 0) return imgDiff;
    if (b.rating !== a.rating) return b.rating - a.rating;
    return b.reviews - a.reviews;
  });
}

export function countClubsWithImages(): number {
  return manifest.size;
}

export function getPrimaryImagePath(club: Club): string | undefined {
  const local = manifest.get(club.place_id)?.[0];
  return local ? `/images/clubs/${local}` : undefined;
}
