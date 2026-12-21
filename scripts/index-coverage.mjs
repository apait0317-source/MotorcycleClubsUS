// Traverse only canonical pages. A profile behind a search or noindex page
// still deserves a direct, crawlable link from the public directory.
export function reachablePages(edges, sitemap) {
  const seen = new Set(['/']);
  for (const path of seen) {
    for (const target of edges.get(path) ?? []) if (sitemap.has(target)) seen.add(target);
  }
  return seen;
}

// Report current local routing separately from Google's last inspection.
// Never dereference arbitrary URLs from exports or assume an unknown URL is gone.
export function classifyExample(value, origin, routes) {
  const url = URL.parse(value);
  if (!url || url.username || url.password || url.origin !== origin) return 'Check scheme or host separately';
  if (url.pathname.startsWith('/_next/static/')) return 'Build asset — check rendering if blocked';
  const route = routes.get(url.pathname);
  if (!route) return 'Outside static inventory — check current HTTP response';
  if (route.kind === 'redirect') return 'Permanent redirect — verify destination';
  if (route.kind === 'noindex') return 'Excluded by design — verify content eligibility';
  if (url.search || url.hash) return 'Variant — compare with clean canonical';
  return 'Eligible — inspect Google-selected canonical, crawl date and content';
}
