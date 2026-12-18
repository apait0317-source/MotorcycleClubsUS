'use client';

import { useState, type ReactNode } from 'react';

// Only public names, slugs and already-rendered result cards cross this boundary.
type Result = { slug: string; name: string; card: ReactNode; comparable: boolean };

export default function CompareSelection({ results }: { results: Result[] }) {
  const [picks, setPicks] = useState<string[]>([]);
  return (
    <form action="/compare" method="get" aria-label="Compare search results">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {results.map(({ slug, name, card, comparable }) => (
          <div key={slug} className="min-w-0">
            {card}
            {comparable && (
              <label className="flex gap-3 items-center py-3 font-medium text-sm cursor-pointer has-disabled:text-gray-500">
                <input className="w-5 h-5 accent-amber-800" type="checkbox" name="club" value={slug}
                  checked={picks.includes(slug)} disabled={picks.length >= 3 && !picks.includes(slug)}
                  onChange={event => setPicks(event.target.checked ? [...picks, slug] : picks.filter(item => item !== slug))} />
                <span>Compare<span className="sr-only"> {name}</span></span>
              </label>
            )}
          </div>
        ))}
      </div>
      {results.some(result => result.comparable) && (
        <div className={`mt-5 flex flex-wrap items-center justify-between gap-2 p-3 bg-paper rounded-lg ${picks.length ? 'sticky bottom-0 shadow-lg' : ''}`}>
          <p aria-live="polite" className="text-sm">{picks.length} of 3 selected on this page</p>
          <button type="submit" className="brand-button">Compare time and costs</button>
        </div>
      )}
    </form>
  );
}
