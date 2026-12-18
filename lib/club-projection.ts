import type { Club } from './types';
import type { PublicClub } from './public-clubs';
import { clubRoute } from './data';
import { getPrimaryImagePath } from './images';

// Called only by server pages. Client search receives this allowlist, never the review object.
export function toPublicClub(club: Club): PublicClub {
  const route = clubRoute(club);
  const promoted = route.kind === 'profile';
  return {
    place_id: club.place_id,
    name: club.name,
    reviews: club.reviews,
    rating: club.rating,
    featured_image: getPrimaryImagePath(club) ?? '',
    main_category: club.main_category,
    address: club.editorial?.changes.location?.address ?? '',
    City: club.City,
    State: club.State,
    stateName: club.stateName,
    slug: club.slug,
    directoryHref: promoted ? `/clubs/${club.slug}`
      : route.kind === 'redirect' ? route.href : undefined,
    summary: promoted ? club.description : undefined,
    images: club.images?.map(({ filename, isPrimary, displayOrder }) => ({ filename, isPrimary, displayOrder })),
  };
}
