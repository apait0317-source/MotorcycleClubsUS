'use client';

import { Analytics } from '@vercel/analytics/next';
import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { measure, measurementId, stripParameters } from '@/lib/measurement';

export function DirectoryAnalytics() {
  return <Analytics beforeSend={event => ({ ...event, url: stripParameters(event.url) })} />;
}

// Mounted only on the first results page of a valid filtered search.
// Use the query locally to distinguish consecutive searches with equal counts.
export function SearchMeasurement({ total, basic, directoryMatches }: { total: number; basic: boolean; directoryMatches: number }) {
  const params = useSearchParams();
  const last = useRef<string | null>(null);
  useEffect(() => {
    const key = params.toString();
    if (last.current === key) return;
    // The Vercel Next component hydrates inside its own Suspense boundary.
    // Wait for its queue on a direct landing, cancelling on navigation.
    let timer: number | undefined;
    function send(attempt: number) {
      if (!measurementId() && !window.va && attempt < 10) {
        timer = window.setTimeout(() => send(attempt + 1), 100);
        return;
      }
      last.current = key;
      // Preserve the historical record count. Chapter and regional links
      // are distinct destinations and can be useful even with zero club cards.
      measure('directory_search', {
        result_count: total, directory: basic ? 'basic' : 'reviewed', directory_matches: directoryMatches,
      });
    }
    send(0);
    return () => window.clearTimeout(timer);
  }, [params, total, basic, directoryMatches]);
  return null;
}
