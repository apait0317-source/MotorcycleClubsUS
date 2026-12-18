'use client';

import { useEffect } from 'react';
import { basicLookup } from '@/lib/public-clubs';

// Some browsers have cached a permanent /clubs/... → /state/xx#slug redirect.
// Fragments never reach the server. Only forward known records for this state.
export default function LegacyEntryLink({ state, profiles, slugs }: {
  state: string;
  profiles: [string, string][];
  // Only state pages redirect still-basic entries. The lookup already renders them.
  slugs?: string[];
}) {
  useEffect(() => {
    const followEntry = () => {
      const slug = window.location.hash.slice(1);
      const target = profiles.find(([entry]) => entry === slug)?.[1];
      // The bare profile URL may itself have a cached 308 back here.
      if (target) window.location.replace(`/clubs/${target}?from=lookup`);
      else if (slugs?.includes(slug)) window.location.replace(basicLookup(state, slug));
    };
    followEntry();
    window.addEventListener('hashchange', followEntry);
    return () => window.removeEventListener('hashchange', followEntry);
  }, [state, profiles, slugs]);
  return null;
}
