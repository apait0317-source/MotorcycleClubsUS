'use client';

import { useEffect } from 'react';
import { basicLookup } from '@/lib/public-clubs';

// Some browsers have cached a permanent /clubs/... → /state/xx#slug redirect.
// Fragments never reach the server. Only forward known records for this state.
export default function LegacyEntryLink({ state, slugs }: { state: string; slugs: string[] }) {
  useEffect(() => {
    const followEntry = () => {
      const slug = window.location.hash.slice(1);
      if (slugs.includes(slug)) window.location.replace(basicLookup(state, slug));
    };
    followEntry();
    window.addEventListener('hashchange', followEntry);
    return () => window.removeEventListener('hashchange', followEntry);
  }, [state, slugs]);
  return null;
}
