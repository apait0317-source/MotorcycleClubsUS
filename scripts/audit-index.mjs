// After pnpm build, check the actual HTML and response metadata without making
// a network request. Optionally classify a Search Console issue's Table.csv.
import { createReadStream, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'cheerio';
import csv from 'csv-parser';
import { parseSitemapUrls } from './health-check-lib.mjs';
import { classifyExample, reachablePages } from './index-coverage.mjs';

const root = '.next/server/app';
const read = file => readFileSync(join(root, file), 'utf8');
const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.usmotorcycleclubs.com').origin;
const problems = new Set();
const sitemap = new Set();
for (const value of parseSitemapUrls(read('sitemap.xml.body'))) {
  const url = new URL(value);
  if (url.origin !== origin || url.search || url.hash || sitemap.has(url.pathname)) problems.add('Unexpected or duplicate sitemap URL ' + url.pathname);
  sitemap.add(url.pathname);
}

const routes = new Map();
const edges = new Map();
const pageTitles = new Map();
const pageDescriptions = new Map();
const counts = {};
for (const file of readdirSync(root, { recursive: true }).filter(name => name.endsWith('.html'))) {
  const path = file === 'index.html' ? '/' : '/' + file.slice(0, -5).replaceAll('\\', '/');
  const { status = 200, headers } = JSON.parse(read(file.slice(0, -5) + '.meta'));
  if (status >= 400) {
    if (status === 404 && /<meta name="(?:robots|googlebot)" content="[^"]*\bindex\b/i.test(read(file))) {
      problems.add('Conflicting index directive on ' + path);
    }
    continue;
  }
  const group = path.split('/')[1] || 'home';
  if (status === 308) {
    routes.set(path, { kind: 'redirect', target: headers.location });
    counts[group + ' redirects'] = (counts[group + ' redirects'] || 0) + 1;
    // Historical aliases can name their destination. A 308 must never
    // advertise its old path as canonical in a fallback document.
    const html = read(file);
    if (html.includes('rel="canonical"')) {
      const href = load(html)('link[rel="canonical"]').attr('href');
      if (URL.parse(href)?.href !== URL.parse(headers.location, origin)?.href) problems.add('Conflicting canonical on redirect ' + path);
    }
    continue;
  }
  if (status !== 200) problems.add('Unexpected status on ' + path);
  const $ = load(read(file));
  const directives = $('meta[name="robots"],meta[name="googlebot"]').map((_, el) => $(el).attr('content')).get();
  const noindex = /\b(noindex|none)\b/i.test([...directives, headers?.['x-robots-tag']].join(','));
  const canonical = $('link[rel="canonical"]');
  const expected = new URL(path, origin).href;
  if (canonical.length !== 1 || URL.parse(canonical.attr('href'))?.href !== expected) problems.add('Missing or inconsistent canonical on ' + path);
  if (!noindex) {
    const socialUrl = $('meta[property="og:url"]').attr('content');
    if (socialUrl && URL.parse(socialUrl)?.href !== expected) problems.add('Open Graph URL differs from canonical on ' + path);
    for (const [label, value, seen] of [
      ['title', $('head title').text(), pageTitles],
      ['description', $('head meta[name="description"]').attr('content'), pageDescriptions],
    ]) {
      const key = value?.trim().replace(/\s+/g, ' ');
      if (!key) problems.add('Missing ' + label + ' on ' + path);
      else if (seen.has(key)) problems.add('Duplicate ' + label + ' on ' + seen.get(key) + ' and ' + path);
      else seen.set(key, path);
    }
  }
  routes.set(path, { kind: noindex ? 'noindex' : 'eligible' });
  if (noindex) counts[group + ' noindex'] = (counts[group + ' noindex'] || 0) + 1;
  if (sitemap.has(path) === noindex) problems.add('Robots and sitemap disagree on ' + path);

  const links = new Set();
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href').trim();
    const url = URL.parse(href, expected);
    if (!url || !/^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#|\?)/i.test(href)) {
      problems.add('Invalid or ambiguous relative link on ' + path);
    } else if (url.origin === origin) links.add(url.pathname);
  });
  edges.set(path, links);
}

// Dynamic utilities have no prerendered HTML. Their noindex flags are checked
// separately by page tests and the running server.
for (const path of ['/search', '/compare']) routes.set(path, { kind: 'noindex' });
for (const [from, targets] of edges) {
  for (const to of targets) {
    if (!routes.has(to) || routes.get(to).kind === 'redirect') problems.add('Missing or indirect link ' + from + ' -> ' + to);
  }
}
for (const [path, route] of routes) {
  if (route.kind !== 'redirect') continue;
  const url = URL.parse(route.target, origin);
  if (!route.target || url?.origin !== origin || !routes.has(url.pathname) || routes.get(url.pathname).kind === 'redirect') {
    problems.add('Missing or chained redirect destination for ' + path);
  }
}
const reachable = reachablePages(edges, sitemap);
for (const path of sitemap) {
  if (routes.get(path)?.kind !== 'eligible') problems.add('Missing or excluded sitemap page ' + path);
  if (!reachable.has(path)) problems.add('No path from home through sitemap pages to ' + path);
}
console.log({ sitemap: sitemap.size, reachable: reachable.size, ...counts });

// Read only the URL column. Keep exports outside version control. Neither
// query values nor the URLs themselves are logged. Row numbers start at 2.
for (const file of process.argv.slice(2)) {
  const rows = createReadStream(file).pipe(csv({ mapHeaders: ({ header }) => header.trim().toLowerCase() }));
  const totals = {};
  let row = 1;
  for await (const entry of rows) {
    if (!Object.hasOwn(entry, 'url')) throw new Error('Use the URL table from a single issue export with a URL column.');
    const label = classifyExample(entry.url, origin, routes);
    totals[label] = (totals[label] || 0) + 1;
    console.log(++row, label);
  }
  console.log(totals);
}
if (problems.size) {
  console.error([...problems].join('\n'));
  process.exitCode = 1;
}
