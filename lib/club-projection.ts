import type { Club } from './types';
import type { PublicClub } from './public-clubs';
import { approvedDiscoveryFacts } from './enrichment';
import { KIND_LABELS } from './market-discovery';
import { clubRoute } from './data';
import { getClubImages, getPrimaryImagePath } from './images';

// Imported categories can make volunteer groups sound like riding clubs.
export function displayCategory(club: Club) {
  return approvedDiscoveryFacts(club).kind === 'volunteer' ? KIND_LABELS.volunteer : club.main_category;
}

// Called only by server pages. Client search receives this allowlist, never the review object.
export function toPublicClub(club: Club): PublicClub {
  const route = clubRoute(club);
  const promoted = route.kind === 'profile';
  return {
    place_id: club.place_id,
    name: club.name,
    reviews: club.reviews,
    rating: club.rating,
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
