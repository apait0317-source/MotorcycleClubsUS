import type { Club } from './types';
import type { PublicClub } from './public-clubs';
import { approvedDiscoveryFacts } from './enrichment';
import { ACTIVITY_LABELS, KIND_LABELS } from './market-discovery';
import { clubRoute } from './data';
import { getClubImages, getPrimaryImagePath } from './images';

// A volunteer group or recreational dual-sport organizer can have an imported racing label.
export function displayCategory(club: Club) {
  const { kind, activities } = approvedDiscoveryFacts(club);
  if (kind && kind !== 'other') return KIND_LABELS[kind];
  if (club.editorial?.listingStatus === 'confirmed-club') {
    return activities?.length ? ACTIVITY_LABELS[activities[0]] : 'Motorcycle group';
  }
  return club.main_category;
}

// Called only by server pages. Client search receives this allowlist, never the review object.
export function toPublicClub(club: Club): PublicClub {
  const route = clubRoute(club);
  const promoted = route.kind === 'profile';
  return {
    place_id: club.place_id,
    name: club.name,
    featured_image: promoted ? getPrimaryImagePath(club) ?? '' : '',
    main_category: displayCategory(club),
    address: club.editorial?.changes.location?.address ?? '',
    City: club.City,
    State: club.State,
    stateName: club.stateName,
    slug: club.slug,
    directoryHref: club.place_id.startsWith('cvma_roster_') ? `/chapters/cvma#${club.slug}`
      : promoted ? `/clubs/${club.slug}`
      : route.kind === 'redirect' ? route.href : undefined,
    summary: promoted ? club.description : undefined,
    images: promoted ? getClubImages(club.place_id) : [],
  };
}
