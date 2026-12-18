'use client';

import { useEffect } from 'react';

// Some browsers have cached a permanent /clubs/... → /state/xx#slug redirect.
// Fragments never reach the server. Only forward known records for this state.
export default function LegacyEntryLink({ targets }: { targets: [string, string][] }) {
  useEffect(() => {
    const followEntry = () => {
      const slug = window.location.hash.slice(1);
      const target = targets.find(([entry]) => entry === slug)?.[1];
      if (target) window.location.replace(target);
    };
    followEntry();
    window.addEventListener('hashchange', followEntry);
    return () => window.removeEventListener('hashchange', followEntry);
  }, [targets]);
  return null;
}
