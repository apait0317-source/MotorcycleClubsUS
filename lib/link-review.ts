// Manually withheld after failures, stale pages or unrelated content. Keep monitoring
// the exact URLs in the evidence archive. Remove a hold only after inspecting
// the restored page. An access failure does not establish a club closure.
export const withheldUrls: readonly string[] = [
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
  'https://www.portstocktonmc.com/',
  'https://www.visitmtsthelens.com/event/dino-daze-at-toutle-motorsports-park/',
];
const unavailable = new Set(withheldUrls);

export function canOfferLink(url: string): boolean {
  return url !== 'http://n/a' && !unavailable.has(url);
}
