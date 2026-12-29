import type { ClubDiscovery, ClubKind, GuestScope, RidingActivity } from './types';

export interface PublicComparisonRow {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  profileHref: string;
  facts: ClubDiscovery;
  sources: Partial<Record<keyof ClubDiscovery, { url: string; checkedAt: string }[]>>;
}

export const KIND_LABELS: Record<ClubKind, string> = {
  'traditional-mc': 'Motorcycle club (MC)', 'riding-club': 'Riding club', 'brand-owners': 'Brand / owners group',
  'offroad-racing': 'Off-road / racing club', advocacy: 'Rider advocacy', volunteer: 'Volunteer organization', other: 'Other published kind',
};
export const ACTIVITY_LABELS: Record<RidingActivity, string> = {
  'road-social': 'Road / social riding', touring: 'Touring', 'adventure-dual-sport': 'Adventure / dual-sport',
  'trail-offroad': 'Trail / off-road', racing: 'Racing',
};
export function hasGuestInformation(facts?: ClubDiscovery): boolean {
  return Boolean(facts?.contactUrl && facts.guestParticipation);
}

export const VISIT_LABELS: Record<GuestScope, string> = {
  road: 'Guest road rides',
  trail: 'Guest trail rides',
  meeting: 'Meetings and socials',
  event: 'Event entry and volunteering',
  invitation: 'Invitation or sponsor needed',
  limited: 'Restricted or unclear access',
  dated: 'Specific event notices',
  past: 'Past event examples',
};

export function matchesVisit(facts: ClubDiscovery | undefined, filter: GuestScope | '1', activity?: RidingActivity) {
  if (!hasGuestInformation(facts)) return false;
  if (filter === '1') return true;
  if (facts?.guestScope !== filter) return false;
  // A club can run both public street rides and members-only dirt rides.
  // The discipline on the invitation must agree with the requested activity.
  if (filter === 'road' && activity) return activity === 'road-social' || activity === 'touring';
  if (filter === 'trail' && activity) return activity === 'trail-offroad';
  return true;
}

export const VISIT_OPTIONS = ['road', 'trail', 'meeting', 'event', 'invitation'] as const satisfies readonly GuestScope[];

export function hasVisitOption(facts?: ClubDiscovery) {
  return VISIT_OPTIONS.some(option => matchesVisit(facts, option));
}

export function hasVisitorInformation(facts: ClubDiscovery): boolean {
  return Boolean(facts.contactUrl && (facts.guestParticipation || facts.membershipEligibility || facts.bikeRequirements));
}

// Describe the destination accurately when the path goes through an association or a form.
export function contactLabel(url: string) {
  const { hostname, pathname } = new URL(url);
  if (hostname === 'www.harleyofjackson.com') return 'Contact the Jackson chapter sponsor';
  if (hostname === 'www.cyclecityltd.com') return 'Honolulu chapter via Cycle City';
  if (hostname === 'www.namknights.org') return 'Capital Chapter via the national roster';
  if (hostname === 'scrcnational.com') return 'Chapter contact via Southern Cruisers';
  if (hostname === 'www.vespaclubpuertorico.com') return 'Club phone and membership (Spanish)';
  if (hostname === 'www.motorsport-pr.com') return 'Guaynabo sponsor contact';
  if (hostname === 'www.northeastfrontierbstmc.com') return 'Chapter officer directory';
  if (hostname === 'northmiamiharley.com') return 'Chapter ride hotline';
  if (hostname === 'www.woodscyclecountry.com') return 'Dealer contact for the local group';
  if (hostname === 'www.usveteransmc.org' && pathname === '/contact') return 'National club contact';
  if (hostname === 'www.amervoyassoc.org' && pathname === '/membership_form.php') return 'Membership application or renewal';
  if (hostname === 'www.cfmrhq.com' && pathname === '/auth/signup') return 'Sign up for a free Rider account';
  if (hostname === 'www.gideonsmcusa.com' && pathname === '/') return 'Contact form on mobile';
  if (hostname === 'suncoastbrotherhood.com' && pathname === '/contact.php') return 'Start an email in your mail app';
  if (hostname === 'gulfportdragway.com' && pathname.endsWith('/Memorial-Day-Blowout-2.jpg')) return 'Asgard information line on flyer (image)';
  if (hostname === 'www.vipride.net' && pathname === '/charity.html') return 'Find MCA’s charity email';
  if (hostname === 'www.instagram.com' && pathname === '/p/DfumDlDFe2k/embed/') return 'Joint Toy Run inquiry line (Instagram flyer, sign-in may be required)';
  if (hostname === 'www.instagram.com' && pathname === '/p/DfTFN1GxnD4/') return 'Anniversary discussion (Instagram sign-in required to comment)';
  if (hostname === 'northtxpgr.org' && pathname === '/contact-us/') return 'General volunteer inquiries';
  if (hostname === 'bacaworld.org' && pathname === '/indiana/contact-indiana-state-president/') return 'Ask the Indiana state president';
  if (hostname === 'services.americanmotorcyclist.com') return 'Club contact via AMA';
  if (hostname === 'www.alrdoc.org' && pathname === '/alr_chapterView.php') return 'Chapter contact via California Legion Riders';
  if (hostname === 'www.ama-d36-road-rider.org') return 'Club contact via District 36';
  if (hostname === 'results.ama-d36.org' && pathname.endsWith('.pdf')) return 'Race contact and rules (PDF)';
  if (hostname === 'www.facebook.com' || hostname === 'facebook.com') {
    if (pathname === '/MarineRidersMichiana') return 'Find the club email on Facebook (sign-in may be required)';
    if (pathname === '/MidwestMotorcycleClub/posts/1605186854988185/') return 'Rally signup discussion (Facebook sign-in required to comment)';
    if (pathname.endsWith('/4542064832678862/')) return 'Columbus event contact on flyer (Facebook sign-in may be required)';
    if (pathname.endsWith('/1213583517467832/') || pathname.endsWith('/1121101586921778/')) {
      return 'Club event discussion (Facebook sign-in required to comment)';
    }
    return pathname.startsWith('/groups/') ? 'Find the club group (Facebook sign-in may be required)' : 'Club on Facebook (sign-in may be required)';
  }
  if (hostname === 'www.ppimrg.com') return 'Find the chapter group';
  if (hostname === 'patriotsmcutah.org') return 'Find the Chapter IV phone line';
  if (hostname === 'ecea.org') return 'Club contact via ECEA';
  if (hostname === 'iera22.com') return 'Find the club in the IERA directory';
  if (hostname === 'anyflip.com') return 'Find contacts in the newsletter';
  if (hostname.endsWith('.list-manage.com')) return 'Prospective member mailing list';
  if (hostname === 'www.meetup.com') return 'View group on Meetup';
  if (pathname.toLowerCase().endsWith('.pdf')) return 'Membership form (PDF)';
  return 'Official contact or join page';
}

export const UNKNOWN_FACT = 'Not published in the sources reviewed';

export function filterComparisonRows(rows: PublicComparisonRow[], filters: { kind?: ClubKind; activity?: RidingActivity }): PublicComparisonRow[] {
  return rows.filter(row => (!filters.kind || row.facts.kind === filters.kind)
    && (!filters.activity || row.facts.activities?.includes(filters.activity)));
}

export function comparisonCoverage(rows: PublicComparisonRow[]): { missingKind: number; missingActivities: number } {
  return { missingKind: rows.filter(row => !row.facts.kind).length,
    missingActivities: rows.filter(row => !row.facts.activities?.length).length };
}
