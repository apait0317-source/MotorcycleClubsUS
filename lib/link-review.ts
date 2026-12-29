// Manually withheld after failures, stale pages or unrelated content. Keep monitoring
// the exact URLs in the evidence archive. Remove a hold only after inspecting
// the restored page. An access failure does not establish a club closure.
export const withheldUrls: readonly string[] = [
  // December 29. Legacy club paths loop to themselves or fail certificate checks.
  'http://borinqueneersmc.com/chapters-capitolos/ct/',
  'http://borinqueneersmc.com/requirements/',
  'https://www.eceacompetitiondirtriders.com/about-us.html',
  'http://www.eceacompetitiondirtriders.com/about-us.html',
  'http://www.eceacompetitiondirtriders.com/contact-us.html',
  'https://iera22.com/enduros/dallas/',
  // Broken secure links and superseded unencrypted contact form. Use the national contact.
  'https://www.usvmcoh.com/',
  'https://www.usvmcoh.com/veteran-support.html',
  'https://www.usvmcoh.com/vetfest-ohio-1.html',
  'http://www.usvmcoh.com/contact-us-1.html',
  // These look like local chapters but send visitors to the national homepage.
  'http://11-5.wacvma.org/',
  'http://11-6.wacvma.org/',
  // Chapter links returning sign-in, hosting placeholders or parking pages.
  'https://www.cvma3-4ironplains.com/',
  'https://sites.google.com/site/cvma132/',
  'https://cvma14-1.org/',
  'http://www.combatvetmaryland.org/',
  'https://cvma4-3mo.com/',
  'https://cvmanc15-8.vet/',
  'http://cvma224.com/',
  'http://www.sdcvma.com/',
  'http://www.cvma2310.com/',
  // Missing flyer and inaccessible document viewer.
  'http://www.gktrailriders.com/images/2024_goblin_flyer.pdf',
  'https://embed-rech-01.dialog.cm/americanmotorcyclist/docs/oct_digital_issue',
  // Parking redirect, unavailable flyers and articles.
  'https://hycolakemagazine.com/wp-content/uploads/2020/Vol-3/Hyco-Lake-Magazine-2020-3.pdf',
  'http://www.gktrailriders.com/images/booger_flyer_layout_2024.pdf',
  'https://magazine.americanmotorcyclist.com/6927/club-spotlight-bulldog-riders-mc-celebrates-70th/',
  'https://www.niagara.afrc.af.mil/Media/News/Article/178800/who-are-the-patriot-guard-riders/',
  // December 18 California review. DNS failure and HTTP 401 respectively.
  'http://jackrabbitsmc.com',
  'http://www.haywardmc.com',
  // CERA could not be reached. The Black Widows hosts failed HTTPS checks.
  'https://cera.org/',
  'http://www.blackwidowspokerrun.org',
  // California lookup review. Parked, unrelated, inaccessible or placeholder domains.
  'http://desertdaisies.forumland.com/',
  'http://rchri09.com/',
  'http://gwrra-ca1c.org/',
  'http://www.silverfoxbikers.it/',
  'http://www.badgersmc.org/',
  'http://www.ghettogirlzmc.org/',
  'http://www.renegadebanditsmc.com/',
  'http://viewfindersmc.com/',
  'http://www.rutsnorth.org/',
  // December 12 review.
  'http://borinqueneersmc.org/',
  'http://gktrailriders.com',
  'http://www.eccuma.com/',
  'http://www.meteormc.com',
  'http://www.norcalmc.net/',
  'http://www.phmc-usa.com/',
  'http://www.rockstarsmc.com',
  'http://www.sjer.org',
  'https://dirtdiggersnorthmc.com/',
  'https://gktrailriders.com/about-us',
  'https://gktrailriders.com/annual-events',
  'https://sjer.org/index.html',
  'http://stocktonmc.org',
  'http://www.onebloodmc35.com/',
  'https://bmwmoa.org/event-organizer/bmw-club-of-northern-california/',
  'https://supportbikers.com/events-calendar/united-states/washington/ocean-shores/all-events/eagle-riders-mra-rick-stutsman-memorial-ride/',
  'https://www.indianmotorcycle.com/en-us/riders-group/chapters/',
  'https://www.lamaqueens.com/membership',
  'https://www.onebloodmc35.com/',
  'https://www.onebloodmc35.com/blank-1',
  'https://www.visitmtsthelens.com/event/dino-daze-at-toutle-motorsports-park/',
];
const unavailable = new Set(withheldUrls.map(url => new URL(url).href));

// Block all paths and subdomains when a host serves unrelated material.
const withheldDomains = [
  'kanakahekili.com', // Former club domain redirects to unrelated content
  'nalcvma.com', // Unrelated sports streams
  'midwestmc.com', // Disconnected Wix domain
  'vagosmc.com', // Pharmaceutical spam
  'cvmapa22-6.com', // Unrelated commercial site
  'marineridersmichiana.org', // Domain marketplace overlay on archived pages
];

export function canOfferLink(url: string): boolean {
  const parsed = URL.parse(url);
  if (!parsed || !['https:', 'http:'].includes(parsed.protocol)) return false;
  parsed.hash = '';
  if (parsed.href === 'http://n/a' || unavailable.has(parsed.href)) return false;
  const host = parsed.hostname.replace(/\.$/, '');
  return !withheldDomains.some(domain => host === domain || host.endsWith('.' + domain));
}
