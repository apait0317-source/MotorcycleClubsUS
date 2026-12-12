'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { PublicClub } from '@/lib/public-clubs';
import { formatRating, formatReviews, capitalizeCity } from '@/lib/utils';
import Rating from './Rating';
import { emitClubInteraction } from '@/lib/analytics';

interface ClubCardProps {
  club: PublicClub;
  guestInformation?: string;
  matchedArea?: string;
}

export default function ClubCard({ club, guestInformation, matchedArea }: ClubCardProps) {
  const [imageError, setImageError] = useState(false);

  // Get image from images array if available, otherwise use featured_image
  const primaryImage = club.images?.find(img => img.isPrimary);
  const imageSrc = primaryImage
    ? `/images/clubs/${primaryImage.filename}`
    : club.featured_image;

  const hasImage = imageSrc && !imageError;

  // Check if image is local
  const isLocalImage = imageSrc?.startsWith('/images/');

  return (
    <Link href={club.directoryHref || `/state/${club.State}#${club.slug}`} onClick={() => {
      if (club.directoryHref?.startsWith('/clubs/')) emitClubInteraction({ name: 'club_profile_open', clubId: club.place_id, surface: 'card' });
    }}>
      <article className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
        {/* A card without a photo is text only. An empty image box adds nothing. */}
        {hasImage && (
          <div className="relative h-48 bg-gray-100">
            <Image
              src={imageSrc}
              alt={club.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImageError(true)}
              unoptimized={!isLocalImage}
            />
            {club.main_category && (
              <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-medium px-2 py-1 rounded">
                {club.main_category}
              </span>
            )}
          </div>
        )}

        {/* Content */}
        <div className="p-4">
          {!hasImage && club.main_category && (
            <p className="text-xs font-medium text-gray-500 mb-1">{club.main_category}</p>
          )}
          <h3 className="font-semibold text-lg text-gray-900 mb-1 break-words">
            {club.name}
          </h3>

          <p className="text-gray-500 text-sm mb-2">
            {capitalizeCity(club.City)}, {club.stateName}
          </p>

          {matchedArea && <p className="text-sm mb-3 text-gray-800"><strong>Riding area</strong> · {matchedArea}</p>}
          {guestInformation && <p className="text-sm mb-3 text-gray-800"><strong>Guest and event information</strong> · {guestInformation}</p>}
          {(guestInformation || matchedArea) && <p className="text-sm mb-3 text-amber-800 underline">View profile and sources</p>}
          {club.summary && !guestInformation && !matchedArea && (
            <div className="mb-3">
              <p className="text-xs font-medium text-amber-700 mb-1">Source-reviewed summary</p>
              <p className="text-sm text-gray-700 leading-relaxed line-clamp-4">{club.summary}</p>
            </div>
          )}
          {!club.summary && <p className="text-xs text-gray-500 mb-3">Basic entry · View directory details</p>}

          {/* Rating. Ratings and review counts come from Google. */}
          <div className="flex items-center gap-2">
            {club.reviews > 0 ? (
              <>
                <Rating rating={club.rating} />
                <span className="text-sm text-gray-500">
                  {formatRating(club.rating)} ({formatReviews(club.reviews, 'Google')})
                </span>
              </>
            ) : (
              <span className="text-sm text-gray-400">{formatReviews(0, 'Google')}</span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
