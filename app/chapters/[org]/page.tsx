import { cvmaCheckedAt, cvmaListing, cvmaSources } from '@/lib/cvma-roster';
import { chapterCoverageLabel } from '@/lib/directory-lookups';
import { canOfferLink } from '@/lib/link-review';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import VerifiedChapterHub from '@/components/VerifiedChapterHub';
import { CHAPTER_ORGS, getChapterOrg } from '@/lib/chapter-orgs';
import { getVerifiedChapterOrg, getVerifiedChapterOrgs, isIndexableVerifiedOrg } from '@/lib/verified-chapters';
import { chapterProfile, getChapterListings, getIndexableStates, hasSourceBackedDescription } from '@/lib/data';
import { fitTitle } from '@/lib/seo';
import { capitalizeCity, SITE_URL } from '@/lib/utils';
import type { Club } from '@/lib/types';

// One hub per national organization. It replaces a page per chapter, because
// each chapter page repeated the same organization blurb. This page carries no
// ads. It omits unreviewed chapter descriptions. Approved summaries retain their
// source attribution and editorial review dates here.

export const dynamicParams = false;

export function generateStaticParams() {
  return [...CHAPTER_ORGS, ...getVerifiedChapterOrgs()].map((org) => ({ org: org.slug }));
}

interface StateGroup {
  code: string;
  name: string;
  chapters: Club[];
}

function groupByState(chapters: Club[]): StateGroup[] {
  const groups = new Map<string, StateGroup>();
  for (const chapter of chapters) {
    const group = groups.get(chapter.State) ?? { code: chapter.State, name: chapter.stateName, chapters: [] };
    group.chapters.push(chapter);
    groups.set(chapter.State, group);
  }
  return [...groups.values()];
}

/** Says where a chapter link goes, so a Facebook group is not labelled "website". */
function linkLabel(url: string): string {
  try {
    return /(^|\.)facebook\.com$/i.test(new URL(url).hostname) ? 'Facebook page' : 'Chapter website';
  } catch {
    return 'Chapter website';
  }
}

export async function generateMetadata({ params }: { params: Promise<{ org: string }> }): Promise<Metadata> {
  const { org: slug } = await params;
  const reviewed = getVerifiedChapterOrg(slug);
  if (reviewed) {
    const stateCount = new Set(reviewed.chapters.map((chapter) => chapter.state)).size;
    return {
      alternates: { canonical: `/chapters/${reviewed.slug}` },
      ...(isIndexableVerifiedOrg(reviewed) ? {} : { robots: { index: false, follow: true } }),
      title: fitTitle([`${reviewed.name} Chapters by State`, `${reviewed.short} Chapters by State`]),
      description: chapterCoverageLabel(reviewed) ? `${reviewed.name}. ${chapterCoverageLabel(reviewed)}. Check the available evidence and its limits.` : reviewed.chapters.length > 0
        ? `${reviewed.chapters.length} source-listed ${reviewed.short} chapter locations in ${stateCount} US states, with public sources, review dates and coverage notes.`
        : `${reviewed.name} public sources and coverage notes. City-level US chapter coverage is pending.`,
      openGraph: { title: `${reviewed.name} Chapters by State`, url: `${SITE_URL}/chapters/${reviewed.slug}` },
    };
  }
  const org = getChapterOrg(slug);
  if (!org) return { title: 'Not Found' };
  const chapters = getChapterListings(org.slug);
  const stateCount = groupByState(chapters).length;
  const hasOwnLinks = chapters.some((chapter) => chapter.website && canOfferLink(chapter.website) && chapter.website !== org.website);
  return {
    alternates: { canonical: `/chapters/${org.slug}` },
    ...(org.index ? {} : { robots: { index: false, follow: true } }),
    title: fitTitle([`${org.name} Chapters by State`, `${org.short} Chapters by State`]),
    description: `${chapters.length} ${org.short} chapters in ${stateCount} states, listed by state and city${hasOwnLinks ? ", with a link to each chapter's own page where it has one" : ''}.`,
    openGraph: {
      title: `${org.name} Chapters by State`,
      url: `${SITE_URL}/chapters/${org.slug}`,
    },
  };
}

export default async function ChapterOrgPage({ params }: { params: Promise<{ org: string }> }) {
  const { org: slug } = await params;
  const reviewed = getVerifiedChapterOrg(slug);
  if (reviewed) return <VerifiedChapterHub org={reviewed} />;
  const org = getChapterOrg(slug);
  if (!org) notFound();

  const chapters = getChapterListings(org.slug);
  const groups = groupByState(chapters);
  const indexableStates = new Set(getIndexableStates().map((state) => state.code));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Chapter directories', href: '/chapters' }, { label: `${org.short} Chapters` }]} />

      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{org.name} Chapters</h1>
      <div className="space-y-4 text-lg text-gray-600 mb-6">
        {org.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <p className="text-gray-600 mb-8">
        {chapters.length} chapters in {groups.length} states, compiled from public sources.
        {org.website && canOfferLink(org.website) && (
          <>
            {' '}
            <a href={org.website} rel="noopener noreferrer" className="text-amber-700 hover:underline">Visit the organization&apos;s site</a>.
          </>
        )}{' '}
        Something wrong? <Link href="/contact" className="text-amber-700 hover:underline">Send a correction</Link>.
      </p>

      {org.slug === 'cvma' && (
        <section aria-label="Using the national roster" className="mb-8 space-y-3 rounded-xl bg-amber-50 p-5">
          <h2 className="text-xl font-bold">Can I visit before joining?</h2>
          <p>In <Link href="/clubs/combat-veterans-motorcycle-association-port-orange-fl" className="underline">Port Orange, Florida</Link>, Chapter 20-13 invites veterans
            on rides before membership. Its general meeting also welcomes people who want to help. For
            <Link href="/clubs/combat-veterans-motorcycle-association-ga-25-8-inc-savannah-ga" className="underline"> Cartersville, Georgia</Link>, start with Chapter 25-8’s
            meeting instructions. Read the linked profiles for the local rules and contacts.</p>
          <p className="text-sm">We checked the chapter numbers, states and roster cities against {cvmaSources.length} national directory
            pages on <time dateTime={cvmaCheckedAt}>{cvmaCheckedAt}</time>. Each roster link opens the page we used.
            If its order has changed, search the national directory by chapter number. Some chapters publish no local website.</p>
          <form action="/search" role="search" aria-label="Find a CVMA chapter" className="flex flex-wrap gap-3 items-end">
            <label className="font-medium">Chapter number or city
              <input name="q" required className="block mt-1 border rounded bg-white px-3 py-2 text-base w-full" placeholder="20-13 or Port Orange, FL" />
            </label>
            <button type="submit" className="brand-button min-h-11">Search the directory</button>
          </form>
        </section>
      )}

      <nav aria-label={`${org.short} chapters by state`} className="mb-10">
        <h2 className="text-xl font-bold text-gray-900 mb-3">Chapters by state</h2>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-gray-700">
          {groups.map((group) => (
            <li key={group.code}>
              <a href={`#state-${group.code}`} className="text-amber-700 hover:underline">{group.name}</a>
              {' '}({group.chapters.length}):{' '}
              <span className="text-gray-600">
                {[...new Set(group.chapters.map((chapter) => capitalizeCity(chapter.City)))].join(', ')}
              </span>
              {indexableStates.has(group.code) && (
                <>
                  {' '}
                  <Link href={`/state/${group.code}`} className="text-sm text-gray-500 hover:underline">All {group.name} clubs</Link>
                </>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group.code} aria-labelledby={`state-${group.code}`}>
            <h2 id={`state-${group.code}`} className="text-xl font-bold text-gray-900 mb-3">{group.name}</h2>
            {org.slug === 'cvma' && group.code === 'mo' && (
              <p className="mb-3">Several Missouri chapters share <a href="https://mocvma.org/" className="text-amber-800 underline">one state directory</a>. Use your chapter number there.</p>
            )}
            <ul className="divide-y divide-gray-200 border-y border-gray-200">
              {group.chapters.map((chapter) => {
                // Chapters that only point at the organization's own site add no link of their own.
                const sharedMissouri = org.slug === 'cvma' && group.code === 'mo' && /^https?:\/\/(?:www\.)?mocvma\.org\/?$/i.test(chapter.website);
                const ownSite = chapter.website && !sharedMissouri && canOfferLink(chapter.website) && chapter.website !== org.website;
                const profile = chapterProfile(chapter);
                const listing = cvmaListing(chapter);
                const descriptionReview = !profile && hasSourceBackedDescription(chapter) ? chapter.editorial : undefined;
                const descriptionSources = descriptionReview ? [...new Set(descriptionReview.evidence
                  .filter(source => source.fields.includes('description')).map(source => source.url))] : [];
                return (
                  <li key={chapter.slug} id={chapter.slug} className="py-3 flex flex-wrap items-baseline justify-between gap-2 scroll-mt-24">
                    <span className="text-gray-900">
                      <span className="font-medium">{chapter.name}</span>
                      <span className="text-gray-600">, {capitalizeCity(chapter.City)}</span>
                    </span>
                    {listing && <a className="py-2 text-sm underline text-amber-800" href={cvmaSources[listing.page - 1]}>
                      National roster<span className="sr-only"> for {chapter.name}</span> · page {listing.page}
                    </a>}
                    {profile && <Link href={`/clubs/${profile.slug}`} className="text-sm font-semibold text-amber-800 underline py-2">Visiting and membership</Link>}
                    {ownSite && (
                      <a href={chapter.website} rel="noopener noreferrer" className="text-sm text-amber-700 hover:underline">
                        {linkLabel(chapter.website)}
                      </a>
                    )}
                    {descriptionReview && (
                      <div className="basis-full mt-2 text-gray-600">
                        <p>{chapter.description}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm mt-2">
                          <span>Information checked: <time dateTime={descriptionReview.verifiedAt}>{descriptionReview.verifiedAt}</time></span>
                          {descriptionSources.filter(canOfferLink).map(url => <a key={url} href={url} rel="noopener noreferrer" className="text-amber-700 hover:underline break-all">{url}</a>)}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
