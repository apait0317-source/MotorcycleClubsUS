import { canOfferLink } from '@/lib/link-review';
import { chapterCoverageLabel, chapterCoverageNote } from '@/lib/directory-lookups';
import Link from 'next/link';
import Breadcrumbs from './Breadcrumbs';
import { getAllStates, getIndexableStates } from '@/lib/data';
import { getVerifiedChapterProfile, type VerifiedChapterOrg } from '@/lib/verified-chapters';
import { capitalizeCity } from '@/lib/utils';

export default function VerifiedChapterHub({ org }: { org: VerifiedChapterOrg }) {
  const states = getAllStates();
  const indexableStates = new Set(getIndexableStates().map((state) => state.code));
  const groups = states.map((state) => ({
    ...state,
    chapters: org.chapters.filter((chapter) => chapter.state === state.code)
      .sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name)),
  })).filter((state) => state.chapters.length > 0);
  const sources = new Map(org.sources.map((source) => [source.url, source]));
  const cityStates = new Set(groups.map((group) => group.code));

  const historical = !org.sources.some(source => canOfferLink(source.url));
  const shared = (rows?: { sourceUrl: string }[]) =>
    rows && rows.length > 1 && rows.every(row => row.sourceUrl === rows[0].sourceUrl)
      ? sources.get(rows[0].sourceUrl) : undefined;
  const roster = shared(org.chapters);
  const stateSource = shared(org.stateCoverage);
  const citations = new Map(org.sources.map((source, index) => [source.url, index + 1]));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Chapter directories', href: '/chapters' }, { label: `${org.short} Chapters` }]} />
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{org.name} Chapters</h1>
      {historical && <p className="mb-4 rounded bg-amber-50 px-4 py-3 font-semibold">{chapterCoverageLabel(org)}. Verify the organization before making plans.</p>}
      <div className="space-y-4 text-lg text-gray-600 mb-6">
        {org.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <p className="text-gray-600 mb-6">
        {org.chapters.length > 0
          ? `${org.chapters.length} ${historical ? 'historical' : 'source-listed'} US chapter locations in ${groups.length} states.`
          : 'City-level chapter coverage pending.'}
        {org.website && canOfferLink(org.website) && <> <a href={org.website} rel="noopener noreferrer" className="text-amber-700 hover:underline">Visit the organization&apos;s site</a>.</>}
        {' '}<Link href="/contact" className="text-amber-700 hover:underline">Send a correction</Link>.
      </p>

      <section aria-label="Coverage limitations" className="bg-gray-50 border border-gray-200 rounded-lg p-5 mb-8">
        <h2 className="text-lg font-bold text-gray-900 mb-2">Coverage limitations</h2>
        {org.coverageNotes.map((note) => <p key={note} className="text-gray-600 mb-2">{note}</p>)}
        {roster && <p className="text-sm text-gray-700 mb-2">
          {canOfferLink(roster.url)
            ? <a href={roster.url} rel="noopener noreferrer" className="text-amber-800 underline">Source for the city listings</a>
            : 'Historical city list'}
          {' · Checked '}<time dateTime={roster.checkedAt}>{roster.checkedAt}</time>
        </p>}
        <p className="text-sm text-gray-600">A city listing does not establish a public clubhouse address or permission to visit. Check for a public invitation before visiting.</p>
      </section>

      {groups.length > 0 && (
        <nav aria-label={`${org.short} chapters by state`} className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-3">Chapters by state</h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-3">
            {groups.map((group) => (
              <li key={group.code}><a href={`#state-${group.code}`} className="inline-block py-2.5 text-amber-800 underline">{group.name}</a> ({group.chapters.length})</li>
            ))}
          </ul>
        </nav>
      )}

      <div className="space-y-8 mb-10">
        {groups.map((group) => (
          <section key={group.code} aria-labelledby={`state-${group.code}`}>
            <h2 id={`state-${group.code}`} className="scroll-mt-24 text-xl font-bold text-gray-900 mb-3">{group.name}</h2>
            <p className="text-gray-700 mb-2 empty:hidden">{chapterCoverageNote(org.slug, group.code)}</p>
            {indexableStates.has(group.code) && <Link href={`/state/${group.code}`} className="inline-block text-sm text-amber-700 hover:underline mb-3">All {group.name} clubs</Link>}
            <ul className="divide-y divide-gray-200 border-y border-gray-200">
              {group.chapters.map((chapter) => {
                const profile = getVerifiedChapterProfile(chapter);
                const source = sources.get(chapter.sourceUrl)!;
                const chapterUrl = chapter.website && chapter.website !== org.website
                  && chapter.website !== source.url && canOfferLink(chapter.website) ? chapter.website : undefined;
                const details = [...new Set(chapter.descriptionEvidence?.map(item => item.url))]
                  .filter(url => canOfferLink(url) && url !== source.url && url !== chapterUrl);
                const distinct = chapter.city.toLowerCase() !== chapter.name.toLowerCase();
                const year = chapter.description?.match(/^The .+ charter dates to (\d{4})\.$/)?.[1];
                return (
                  <li key={chapter.id} className="py-3">
                    <p className="text-gray-900">
                      <span className="font-semibold">{chapter.name}</span>
                      {distinct && <> · {capitalizeCity(chapter.city)}</>}
                      {year && <span className="text-gray-600"> · Chartered {year}</span>}
                    </p>
                    {chapter.description && !year && <p className="mt-1 text-gray-700">{chapter.description}</p>}
                    {chapter.address ? <p className="text-sm text-gray-600 mt-1">Public address: {chapter.address}</p>
                      : !roster && <p className="text-sm text-gray-600 mt-1">City only. No public street address reviewed.</p>}
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-gray-700 empty:hidden">
                      {!roster && <>
                        {canOfferLink(source.url) ? <a href={source.url} rel="noopener noreferrer" className="text-amber-800 underline">Chapter source</a> : <span>Source link withheld</span>}
                        <span>Checked <time dateTime={source.checkedAt}>{source.checkedAt}</time></span>
                      </>}
                      {chapterUrl && <a href={chapterUrl} rel="noopener noreferrer" className="py-2 text-amber-800 underline">Chapter page</a>}
                      {details.map(url => {
                        const citation = citations.get(url);
                        return citation
                          ? <a key={url} href={'#source-' + citation} className="py-2 text-amber-800 underline">Source {citation}</a>
                          : <a key={url} href={url} rel="noopener noreferrer" className="py-2 text-amber-800 underline break-all">{new URL(url).hostname}</a>;
                      })}
                      {chapter.descriptionVerifiedAt && <span>Information checked <time dateTime={chapter.descriptionVerifiedAt}>{chapter.descriptionVerifiedAt}</time></span>}
                      {chapter.mapsUrl && canOfferLink(chapter.mapsUrl) && <a href={chapter.mapsUrl} rel="noopener noreferrer" className="text-amber-800 underline">View source map</a>}
                      {profile && <Link href={`/clubs/${profile.slug}`} className="text-amber-800 underline">Detailed club profile</Link>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {org.stateCoverage && org.stateCoverage.length > 0 && (
        <section aria-label="States listed by the organization" className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-3">States listed by the organization</h2>
          <p className="text-gray-600 mb-4">These sources name a state but establish no city locations for these entries. State listings are separate from the chapter locations above.</p>
          {stateSource && <p className="mb-4 text-sm">
            {canOfferLink(stateSource.url) ? <a href={stateSource.url} rel="noopener noreferrer" className="text-amber-800 underline">State source</a> : 'State roster'}
            {' · Checked '}<time dateTime={stateSource.checkedAt}>{stateSource.checkedAt}</time>
          </p>}
          <ul className="grid gap-3 text-sm sm:grid-cols-2">
            {org.stateCoverage.map((entry) => {
              const state = states.find((item) => item.code === entry.state)!;
              const source = sources.get(entry.sourceUrl)!;
              return (
                <li key={entry.state} className="scroll-mt-24 py-2" id={cityStates.has(entry.state) ? undefined : `state-${entry.state}`}>
                  <span className="font-semibold text-gray-900">{state.name}</span>
                  {!stateSource && <>{' '}{canOfferLink(source.url) ? <a href={source.url} rel="noopener noreferrer" className="text-amber-700 hover:underline">State source</a> : <span>Source link withheld</span>}
                  <span className="text-gray-600"> · Checked <time dateTime={source.checkedAt}>{source.checkedAt}</time></span></>}
                  {indexableStates.has(entry.state) && <> · <Link href={`/state/${entry.state}`} className="text-amber-700 hover:underline">All {state.name} clubs</Link></>}
                  <p className="text-gray-700 empty:hidden">{chapterCoverageNote(org.slug, entry.state)}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-label="Sources and review dates" className="border-t border-gray-200 pt-6">
        <h2 className="text-xl font-bold text-gray-900 mb-3">Sources and review dates</h2>
        {historical ? <p className="text-gray-700">Source link withheld. We could not verify a reliable public destination for this roster. The dates above refer to earlier checks.</p> : <>
        <p className="text-gray-600 mb-4">These public sources support the organization context and chapter locations above. Review dates describe when the sources were checked.</p>
        <ul className="space-y-3 text-sm">
          {org.sources.map((source, index) => (
            <li id={'source-' + (index + 1)} className="scroll-mt-24 target:bg-amber-50" key={canOfferLink(source.url) ? source.url : `withheld-${index}`}>
              <span className="font-medium">Source {index + 1} · </span>
              {canOfferLink(source.url) ? <a href={source.url} rel="noopener noreferrer" className="text-amber-700 hover:underline break-all">{source.url}</a> : <span>Source link withheld</span>}
              <span className="block text-gray-600">Checked <time dateTime={source.checkedAt}>{source.checkedAt}</time></span>
            </li>
          ))}
        </ul>
        </>}
      </section>
    </div>
  );
}
