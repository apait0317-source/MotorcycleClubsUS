import type { Club } from './types';
import type { PublicClub } from './public-clubs';
import { approvedDiscoveryFacts } from './enrichment';
import { ACTIVITY_LABELS, KIND_LABELS } from './market-discovery';
import { clubRoute } from './data';
import { getClubImages, getPrimaryImagePath } from './images';

// A volunteer group or recreational dual-sport organizer can have an imported racing label.
export function displayCategory(club: Club) {
  const { kind, activities } = approvedDiscoveryFacts(club);
  if (kind === 'volunteer') return KIND_LABELS.volunteer;
  if (club.main_category === 'Sports club' && club.editorial?.listingStatus === 'confirmed-club') {
    return kind && kind !== 'other' ? KIND_LABELS[kind] : 'Motorcycle club';
  }
  if (club.main_category === 'Sport/Racing Motorcycle club' && activities?.length && !activities.includes('racing')) {
    return kind && kind !== 'other' ? KIND_LABELS[kind] : ACTIVITY_LABELS[activities[0]];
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
    directoryHref: promoted ? `/clubs/${club.slug}`
      : route.kind === 'redirect' ? route.href : undefined,
    summary: promoted ? club.description : undefined,
    images: promoted ? getClubImages(club.place_id) : [],
  };
}
