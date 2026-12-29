import ClubComparison from '@/components/ClubComparison';
import { getMarketClubs, markets } from '@/lib/markets';
import { toPublicComparisonRow } from '@/lib/market-projection';
import { serializeJsonLd } from '@/lib/structured-data';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import SchemaMarkup from '@/components/SchemaMarkup';
import AdSlot from '@/components/AdSlot';
import AdSenseLoader from '@/components/AdSenseLoader';
import AffiliateSection from '@/components/AffiliateSection';
import { getGuide, guides, guideWordCount } from '@/lib/guides';
import { getGuideAffiliateOffer } from '@/lib/affiliates';
import { getIndexableStates } from '@/lib/data';
import { getStateName, SITE_NAME, SITE_URL } from '@/lib/utils';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: 'Guide Not Found' };
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: `${SITE_URL}/guides/${guide.slug}`,
      type: 'article',
      publishedTime: guide.published,
      modifiedTime: guide.updated,
    },
  };
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const affiliateOffer = getGuideAffiliateOffer(guide.slug);
  const market = markets.find(entry => entry.id === guide.marketId);
  const comparisonRows = market ? getMarketClubs(market.id).map(toPublicComparisonRow).filter(row => row !== undefined) : [];
  const topics = [
    ['how-to-join-a-motorcycle-club', 'mc-vs-riding-club', 'how-to-verify-a-motorcycle-club', 'can-i-ride-as-a-guest', 'prospecting-for-a-motorcycle-club'],
    ['motorcycle-club-glossary', 'types-of-motorcycle-clubs', 'how-motorcycle-clubs-work', 'how-to-start-a-motorcycle-club', 'motorcycle-club-etiquette-and-patches'],
    ['best-motorcycle-roads-in-the-us', 'group-riding-safety', 'motorcycle-rallies-and-events', 'charity-rides-and-poker-runs', 'can-i-ride-as-a-guest'],
    ['veteran-motorcycle-clubs', 'womens-motorcycle-clubs', 'types-of-motorcycle-clubs', 'how-to-join-a-motorcycle-club'],
  ];
  const related = topics.find(group => group.includes(guide.slug)) ??
    ['can-i-ride-as-a-guest', 'how-to-verify-a-motorcycle-club', 'group-riding-safety', 'mc-vs-riding-club'];
  // Rotate the topic in reading order so every member has an incoming
  // recommendation, even when it appears near the end of the full catalog.
  const start = related.indexOf(guide.slug) + 1;
  const others = [...related.slice(start), ...related.slice(0, start)]
    .filter(slug => slug !== guide.slug).map(getGuide).filter(item => item !== undefined).slice(0, 3);
  const popularStates = [...getIndexableStates()].sort((a, b) => b.clubCount - a.clubCount).slice(0, 8);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    datePublished: guide.published,
    dateModified: guide.updated,
    wordCount: guideWordCount(guide),
    mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}`,
    author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` } },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <AdSenseLoader />
      <Breadcrumbs items={[{ label: 'Guides', href: '/guides' }, { label: guide.shortTitle }]} />
      <SchemaMarkup
        type="breadcrumb"
        items={[
          { name: 'Home', url: '/' },
          { name: 'Guides', url: '/guides' },
          { name: guide.shortTitle, url: `/guides/${guide.slug}` },
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }} />
      {market && comparisonRows.length > 0 && <SchemaMarkup type="itemList" name={`Reviewed motorcycle clubs in ${market.title}`} items={comparisonRows.map((row, index) => ({ name: row.name, url: row.profileHref, position: index + 1 }))} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <article className="lg:col-span-2">
          <header className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">{guide.title}</h1>
            <p className="text-sm text-gray-500">
              Updated {new Date(`${guide.updated}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })} · {guide.readingMinutes} min read
            </p>
            {market && comparisonRows.length > 0 && <a href="#compare" className="inline-block py-3 font-semibold text-amber-800 underline">Jump to the club comparison</a>}
          </header>

          {guide.sections.map((section, i) => (
            <section key={i} id={section.heading === 'A club comparison worksheet' ? 'worksheet' : undefined} className="mb-8">
              {section.heading && <h2 className="text-2xl font-bold text-gray-900 mb-3">{section.heading}</h2>}
              {section.paragraphs?.map((p, j) => (
                <p key={j} className="text-gray-700 text-lg leading-relaxed mb-4">{p}</p>
              ))}
              {section.list && (
                <ul className="list-disc pl-6 space-y-2 text-gray-700 text-lg">
                  {section.list.map((item, j) => <li key={j}>{item}</li>)}
                </ul>
              )}
              {section.heading === 'A club comparison worksheet' && (
                <Link href="/compare" className="home-link">Fill in a printable worksheet with reviewed club details →</Link>
              )}
              {section.references && (
                <ul className="flex flex-wrap gap-x-5 gap-y-3 text-sm text-amber-800 underline">
                  {section.references.map(ref => <li key={ref.url}><a href={ref.url}>{ref.title}</a></li>)}
                </ul>
              )}
              {i === guide.sections.length - 1 && market && comparisonRows.length > 0 && <div id="compare" className="scroll-mt-20">
                <ClubComparison rows={comparisonRows} marketId={market.id} heading={`Compare ${market.title} clubs`} />
                <nav aria-label="Regional guide next steps" className="flex flex-wrap gap-4 text-sm font-medium">
                  <Link href={`/state/${market.state}`} className="text-amber-700 hover:underline">{getStateName(market.state)} directory</Link>
                  <Link href="/guides/how-to-join-a-motorcycle-club" className="text-amber-700 hover:underline">Prepare your first contact</Link>
                  <Link href="/guides/how-to-verify-a-motorcycle-club" className="text-amber-700 hover:underline">Verify a club and chapter</Link>
                </nav>
              </div>}
              {affiliateOffer && section.heading === affiliateOffer.afterHeading && (
                <AffiliateSection title={affiliateOffer.title} products={affiliateOffer.products} placement="guide_inline" compact className="mt-6" />
              )}
            </section>
          ))}

          <AdSlot placement="inline" className="my-16" />

          {guide.sources && guide.sources.length > 0 && (
            <section aria-label="Sources and further reading" className="border-t border-gray-200 pt-6 mt-10">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Sources and further reading</h2>
              <p className="text-gray-600 mb-3">These references explain the specific programs and guidance discussed here. Check the relevant club, organizer, or public agency for current requirements and conditions.</p>
              <ul className="space-y-2">
                {guide.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-amber-700 hover:underline">{source.title}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <nav className="border-t border-gray-200 pt-6 mt-10" aria-label="More guides">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">More guides</h2>
            <ul className="space-y-2">
              {others.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="text-amber-700 hover:underline">{g.title}</Link>
                </li>
              ))}
            </ul>
            <Link href="/guides" className="inline-block py-3 font-semibold text-amber-800 underline">All rider guides</Link>
          </nav>
        </article>

        <aside className="space-y-6">
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Find clubs by state</h3>
            <ul className="grid grid-cols-2 gap-2">
              {popularStates.map((s) => (
                <li key={s.code}>
                  <Link href={`/state/${s.code}`} className="text-gray-700 hover:text-amber-700 text-sm">{s.name}</Link>
                </li>
              ))}
            </ul>
            <Link href="/states" className="inline-block mt-4 text-sm font-medium text-amber-700 hover:underline">All states</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
