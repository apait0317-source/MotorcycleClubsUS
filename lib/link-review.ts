// Manually withheld after error pages or repeated access failures on December 12, 2026. Keep monitoring
// the exact URLs in the evidence archive. Remove a hold only after inspecting
// the restored page. An access failure does not establish a club closure.
export const withheldUrls: readonly string[] = [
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
  return !unavailable.has(url);
}
