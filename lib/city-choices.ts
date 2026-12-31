import type { PublicComparisonRow } from './market-discovery';
import type { ClubDiscovery } from './types';

// Each comparison depends on specific local evidence. A move, hold or removed
// fact must also take the associated advice out of the city page.
interface Choice {
  heading: string;
  advice: string;
  requires: [string, ...Array<keyof ClubDiscovery>][];
}

export const cityChoices: Record<string, Choice> = {
  'ak/anchorage': {
    heading: 'Are you looking for training or a chapter event?',
    advice: 'For a riding class, ask the ABATE of Anchorage education coordinator about the next course. The registration notice covers 2026. To meet Second to None, check for a new invitation from the Anchorage chapter before traveling. Its August anniversary party has passed.',
    requires: [
      ['abate-of-anchorage-inc-anchorage-ak', 'ridingArea', 'contactGuidance'],
      ['stnmc-anchorage-ak', 'guestParticipation', 'guestScope'],
    ],
  },
  'tx/houston': {
    heading: 'Can you bring your bike on a first ride?',
    advice: 'Breakaways accepts several makes but excludes trikes. If you plan to bring something other than a cruiser or bagger, check with the club first. Sovereign Souls allows two-wheelers that can keep pace on a ride and has separate bike requirements for membership. Ask each club for an open run and its starting point.',
    requires: [
      ['breakaways-riding-club-cypress-tx', 'bikeRequirements', 'guestParticipation'],
      ['sovereign-souls-motorcycle-club-houston-tx', 'bikeRequirements', 'guestParticipation'],
    ],
  },
  'ne/omaha': {
    heading: 'Can you join on short notice?',
    advice: 'For a Wednesday dinner with Heartland Wings, send a head count by 5 p.m. In summer the ride leaves at 6. For a DHD Omaha ride, allow time to contact the Head Road Captain and arrange a host. Check the event type before asking for a waiver.',
    requires: [
      ['heartland-wings-gwta-chapter-a-omaha-ne', 'ridingArea', 'guestParticipation', 'calendarUrl'],
      ['dhd-omaha-hog-chapter-4411-omaha-ne', 'guestParticipation', 'contactGuidance'],
    ],
  },
  'nv/reno': {
    heading: 'Are you looking for a ride or a meeting?',
    advice: 'High Beemers organizes breakfast rides within reach of Reno and accepts all makes. Ask for the next destination and whether you can try a ride. For Dust Devils, use the local calendar to find a meeting that welcomes guests. Its Sparks charter address can send you to the wrong city.',
    requires: [
      ['high-beemers-motorcycle-club-of-northern-nevada-reno-nv', 'ridingArea', 'membershipEligibility'],
      ['dust-devils-mc-sun-valley-nv', 'ridingArea', 'guestParticipation', 'calendarUrl'],
    ],
  },
  'ny/queens': {
    heading: 'Which Thursday is open, and will your motorcycle qualify?',
    advice: 'If you want to sit in on a Queensboro meeting, email ahead for the last Thursday. Other Thursdays allow conversation before or after the meeting. If you are considering LAMA Queens with a bike between 600 and 649 cc, ask the chapter about the conflicting engine minimums on its homepage and FAQ before applying.',
    requires: [
      ['queensboro-mc-bellerose-ny', 'guestParticipation', 'contactUrl'],
      ['latin-american-motorcycle-association-of-queens-incorporated-queens-ny', 'bikeRequirements', 'contactUrl'],
    ],
  },
  'ma/boston': {
    heading: 'Which Sunday meeting can you reach without a car?',
    advice: 'The Boston listing for Yankee Beemers can mean a trip to Mendon for breakfast. Register for the meal and check the venue, especially in summer when it moves. Moving Violations welcomes guests by Zoom as well as in person. Email first to arrange access and save the trip across town.',
    requires: [
      ['yankee-beemers-boston-ma', 'guestParticipation', 'ridingArea'],
      ['moving-violations-motorcycle-club-boston-ma', 'guestParticipation', 'contactGuidance'],
    ],
  },
  'mi/oxford': {
    heading: 'Are you looking for a fire service club or a trials event?',
    advice: 'For Axemen Chapter 7, ask the Pontiac chapter how your current or retired firefighter union status affects eligibility. For an observed trials event, look up the host town before booking a place to stay. Oxford is the charter town, and the East Side rounds on the 2027 schedule are in Marlette.',
    requires: [
      ['axemen-mc-mi-7-oxford-mi', 'membershipEligibility', 'contactUrl'],
      ['michigan-ontario-trials-association-oxford-mi', 'ridingArea', 'calendarUrl'],
    ],
  },
  'fl/orlando': {
    heading: 'Looking for a group ride or a school partnership?',
    advice: 'For a first outing with Central Florida Motorcycle Riders, ask about the pace group and confirm the venue before leaving. The restaurant tour changed stops. For an education project, use the Buffalo Soldiers chapter form to ask about the next scholarship cycle. Its Orlando post office box is for mail.',
    requires: [
      ['central-florida-motorcycle-riders-headquarters-orlando-fl', 'membershipEligibility', 'ridingArea'],
      ['buffalo-soldiers-motorcycle-club-dallastexas-orlando-fl', 'contactUrl', 'contactGuidance'],
    ],
  },
  'az/phoenix': {
    heading: 'How often can you get to a meeting?',
    advice: 'Fast’R expects monthly attendance. Ask for the next two dates and compare both with your work schedule. Ask Eternal Kings what a typical month involves. For a dirt bike outing with Arizona Trail Riders, check membership first. Only full membership includes club rides.',
    requires: [
      ['fastr-mc-phoenix-az', 'membershipEligibility'],
      ['eternal-kings-motorcycle-society-phoenix-az', 'membershipEligibility'],
      ['arizona-trail-riders-cave-creek-az', 'activities', 'membershipEligibility'],
    ],
  },
  'az/tucson': {
    heading: 'A Sunday social or a trail meeting?',
    advice: 'For a first introduction without choosing a route, Old Pueblo welcomes visitors at its Sunday meeting. If your goal is dual-sport riding, contact Trail Riders before the second Tuesday. Ask where that month’s meeting will be and whether you can sit in.',
    requires: [['old-pueblo-riders-tucson-az', 'guestParticipation'], ['trail-riders-of-southern-arizona-tucson-az', 'activities', 'membershipEligibility']],
  },
  'ca/anaheim': {
    heading: 'How far will you tow, and when do you need to arrive?',
    advice: 'Anaheim is the charter city for both clubs. For a Hilltoppers weekend, check the drive to Twentynine Palms and budget separately for gate and race entry. For Prairie Dogs at Glen Helen, complete waivers for spectators as well as riders. Online entry for the March 2027 round closes March 3, before the race weekend.',
    requires: [['hilltoppers-mc-inc-anaheim-ca', 'ridingArea', 'guestParticipation'], ['prairie-dogs-mc-anaheim-ca', 'ridingArea', 'guestParticipation']],
  },
  'ca/chico': {
    heading: 'A trail work day or a road ride?',
    advice: 'Paradise Ridge Riders welcomes visitors at the first Wednesday meeting. Ask about trail tools and the next work day. For an Old Crows hamburger run, check the Harley-Davidson and age rules for membership, then ask separately about riding as a guest.',
    requires: [['paradise-ridge-riders-chico-ca', 'guestParticipation', 'activities'], ['old-crows-chico-ca', 'bikeRequirements', 'membershipEligibility']],
  },
  'ca/cypress': {
    heading: 'Which commitments fit your riding?',
    advice: 'For Marine Riders, check Marine or Fleet Marine Force corpsman eligibility and whether your bike can maintain highway speed. For Racers Under the Son, read the statement of faith and ask about the annual race volunteer shift. A first Monday meeting lets you do that before applying.',
    requires: [['marine-riders-teuful-hunden-cypress-ca', 'membershipEligibility', 'bikeRequirements'], ['racers-under-the-son-inc-cypress-ca', 'guestParticipation', 'membershipEligibility']],
  },
  'ca/folsom': {
    heading: 'Where can a family watch or enter a race?',
    advice: 'The Polka Dots welcomed spectators at Bear Mountain in 2026. For the Trailblazer Grand Prix at Prairie City, families needed a parent or guardian at sign-up and a place for children to wait outside the pits. Ask for the new spectator map before choosing a spot to watch.',
    requires: [['polka-dots-motorcycle-club-folsom-ca', 'guestParticipation'], ['womens-dirt-bike-racing-association-folsom-ca', 'ridingArea', 'guestParticipation']],
  },
  'ca/huntington-beach': {
    heading: 'Where will you actually start?',
    advice: 'A Huntington Beach search can turn up a desert race and a past fundraiser on the coast. For the race, secure a pit spot and get camp directions. For the fundraiser, ask for a current registration page and start city before arranging a rental.',
    requires: [['huntington-beach-mc-ca', 'ridingArea', 'guestParticipation'], ['motorcycle-charity-associates-inc-huntington-beach-ca', 'ridingArea', 'contactGuidance']],
  },
  'ca/los-angeles': {
    heading: 'Do you need a British classic to get started?',
    advice: 'BSA opens street rides to nonmembers on any make. Its dual-sport events require both a British bike and club membership. Norton also accepts other makes, so check the route and pace. If you’re interested in an antique motorcycle road run, ask SoCal AMCA which model years qualify before submitting the online form or mailing dues.',
    requires: [['the-bsa-owners-club-los-angeles-ca', 'guestParticipation'], ['southern-california-norton-owners-club-los-angeles-ca', 'bikeRequirements', 'ridingArea'], ['classic-and-antique-motorcycle-club-los-angeles-ca', 'membershipEligibility', 'activities']],
  },
  'ca/modesto': {
    heading: 'What happens after the first evening?',
    advice: 'A Wednesday chapter meeting and a Thursday ministry dinner offer different introductions. If you want to join, check your national H.O.G. status before applying locally. For the ministry, ask how to meet a sponsor and read the statement of faith before committing.',
    requires: [['modesto-hog-chapter-257-modesto-ca', 'guestParticipation', 'membershipEligibility'], ['soldiers-of-the-cross-motorcycle-ministry-modesto-ca', 'guestParticipation', 'membershipEligibility']],
  },
  'ca/petaluma': {
    heading: 'Can you attend before joining?',
    advice: 'Start with a Rip City notice explicitly marked public if you want a date you can plan around. At Marin County Motorcycle Association, first ask how to find a sponsor. Even a place on the waitlist leaves you dependent on an invitation for an occasional ride.',
    requires: [['rip-city-riders-clubhouse-petaluma-ca', 'guestParticipation'], ['marin-county-motorcycle-association-san-rafael-ca', 'guestParticipation', 'membershipEligibility']],
  },
  'ca/sacramento': {
    heading: 'A first club ride or a charity poker run?',
    advice: 'Capital City offers rides without a membership commitment. Ask which one fits your experience. For the Black Widows poker run, check the start separately from the place named on the calendar. In 2026 the dealer listed a Folsom start while the AMA listed Ryde.',
    requires: [['capital-city-motorcycle-club-sacramento-ca', 'guestParticipation'], ['black-widows-inc-sacramento-ca', 'ridingArea', 'guestParticipation']],
  },
  'ca/san-luis-obispo': {
    heading: 'Which Central Coast outing fits your plans?',
    advice: 'For a road day without annual dues, ask Coast Riders which outings accept the per-ride payment. For dirt, decide whether you want a campus group or a Pozo trail event. Ask the Penguins about campus eligibility and storage. Pozo Riders postponed the New Year’s ride for weather. Check the closure notice and wait for a new date before loading a trailer.',
    requires: [['coast-riders-motorcycle-club-inc-san-luis-obispo-ca', 'guestParticipation'], ['penguins-motorcycle-club-at-cal-poly-san-luis-obispo-ca', 'membershipEligibility'], ['central-coast-trail-riders-association-san-luis-obispo-ca', 'ridingArea', 'guestParticipation']],
  },
  'ca/south-el-monte': {
    heading: 'A meeting first or a two-day ride?',
    advice: 'Big Bear Trail Riders opens the second Saturday meeting to visitors. Check access to the ride separately. For LA-Barstow-to-Vegas, compare fuel range on both days before choosing a route. In 2026 the easy option had the longer stretch between fuel stops on day two.',
    requires: [['big-bear-trail-riders-inc-south-el-monte-ca', 'guestParticipation'], ['ama-district-37-dual-sport-south-el-monte-ca', 'ridingArea', 'bikeRequirements']],
  },
  'ca/stockton': {
    heading: 'Which Stockton club do you mean?',
    advice: 'Use the founding year when asking District 36 for an introduction. The Wednesday meeting lead belongs to Stockton Motorcycle Club (1924). If you mean Port Stockton (1937), ask its contact which gathering to try. Include “Port” in the subject line.',
    requires: [['port-stockton-motorcycle-club-stockton-ca', 'contactGuidance', 'guestParticipation'], ['stockton-motorcycle-club-inc-stockton-ca', 'membershipEligibility']],
  },
  'co/colorado-springs': {
    heading: 'Local departure or an overnight trip?',
    advice: 'Pikes Peak has documented a lunch ride out of Colorado Springs. Ask the chapter about the next local departure. For the Colorado 600, budget travel to South Fork separately and check which track suits your bike before you register. The alliance’s mailing city can be misleading for travel planning.',
    requires: [['pikes-peak-imrg-2049-colorado-springs-co', 'ridingArea', 'guestParticipation'], ['trails-preservation-alliance-colorado-springs-co', 'ridingArea', 'guestParticipation']],
  },
  'ca/oakland': {
    heading: 'Which Oakland invitations still apply?',
    advice: 'Use Oakland Motorcycle Club’s visit calendar to reserve a meeting. The East Bay Rats Monday ride notice names a clubhouse that closed in 2019. Treat that route as history and ask for a new invitation and meeting point.',
    requires: [['oakland-motorcycle-club-inc-san-francisco-ca', 'guestParticipation'], ['east-bay-rats-mc-berkeley-ca', 'guestParticipation', 'ridingArea']],
  },
  'de/newark': {
    heading: 'Want to help with an enduro or bring the family?',
    advice: 'Visit a first Tuesday meeting of Delaware Enduro Riders to ask about a checkpoint shift and the commitment expected of candidates. For a family day out, ask Four Seasons which public event has activities for non-riders. Get directions for the event itself before driving to either clubhouse.',
    requires: [['delaware-enduro-riders-wilmington-de', 'guestParticipation', 'ridingArea'], ['four-seasons-mc-newark-de', 'guestParticipation']],
  },
  'id/boise': {
    heading: 'One race or a household membership?',
    advice: 'Owyhee gives nonmembers a race registration path. Check whether you need the track or meeting venue before setting your destination. If the whole household wants to get involved in trail riding, compare Treasure Valley’s family option and ask what a non-riding family member can do.',
    requires: [['owyhee-motorcycle-club-boise-id', 'guestParticipation', 'ridingArea'], ['treasure-valley-trail-machine-association-tvtma-boise-id', 'activities', 'membershipEligibility']],
  },
  'in/indianapolis': {
    heading: 'Looking for a rally or a veterans’ meeting?',
    advice: 'At Mid-West’s 2026 Hangover Rally, road conditions canceled the timed run while the dart run stayed on the schedule. Check the club’s morning update for your run before setting out. If your goal is veterans’ advocacy, a Rolling Thunder meeting lets you ask about the chapter’s POW and MIA work and pick up an application.',
    requires: [['midwest-mc-indianapolis-in', 'ridingArea', 'guestParticipation'], ['rolling-thunder-chapter-1-indiana-indianapolis-in', 'guestParticipation', 'membershipEligibility']],
  },
  'nm/albuquerque': {
    heading: 'What needs to happen before you ride?',
    advice: 'For a first Sandia track day, ask about novice preparation. Check AMA requirements separately if you move into racing. For a Turquoise Trail road ride, find a date marked open and allow time for a guest release and briefing.',
    requires: [['sandia-motorcycle-roadracing-inc-albuquerque-nm', 'membershipEligibility', 'guestParticipation'], ['turquoise-trail-hog-albuquerque-nm', 'guestParticipation']],
  },
  'or/portland': {
    heading: 'How much notice can you give?',
    advice: 'If your schedule opens up late, check Rose City’s breakfast calendar. Decide whether the visit is worth it even if weather cancels the ride. For a camping weekend with Border Riders, allow time to meet a member, get invited and register before booking travel.',
    requires: [['rose-city-motorcycle-club-portland-or', 'guestParticipation'], ['border-riders-motorcycle-club-portland-or', 'guestParticipation']],
  },
  'tx/dallas': {
    heading: 'Which membership comes first?',
    advice: 'Check whether you already qualify through the Eagles or its Ladies Auxiliary before pursuing Eagle Riders. For a Patriot Guard flag line, start with national registration, then sign up for North Texas mission emails. A car is fine.',
    requires: [['patriot-guard-riders-texas-north-dallas-tx', 'membershipEligibility', 'bikeRequirements'], ['dallas-eagle-riders-dallas-tx', 'membershipEligibility']],
  },
  'ut/helper': {
    heading: 'Who handles race entry, points and club membership?',
    advice: 'Start with UMORA if season points matter. Check the individual promoter’s notice for equipment and staging. Firebirds’ Jericho instructions show how a single race can add requirements. A Sage Riders application is a separate step for someone looking to join a club.',
    requires: [['utah-motorcycle-off-road-racing-association-helper-ut', 'membershipEligibility'], ['firebirds-mc-helper-ut', 'bikeRequirements', 'ridingArea'], ['sage-riders-mc-helper-ut', 'membershipEligibility']],
  },
  'wa/seattle': {
    heading: 'Meeting people or planning a route?',
    advice: 'For a conversation with classic bike owners, check the Vintage Motorcycle Enthusiasts meeting venue. A Backcountry Discovery Routes search points to a Seattle office. Choose a route first, then measure the longest gap between fuel stops against your loaded bike’s range.',
    requires: [['vintage-motorcycle-enthusiasts-vashon-wa', 'guestParticipation'], ['backcountry-discovery-routes-seattle-wa', 'bikeRequirements', 'ridingArea']],
  },
  'wa/tacoma': {
    heading: 'Would you rather start on the road or with a work party?',
    advice: 'If you’re ready for a road outing, look for a Seattle-Tacoma chapter ride marked open and ask about guest terms. If you want to maintain trails, ask Tacoma Trail Cruisers where the next work crew meets. Get directions for that day separately from the clubhouse address.',
    requires: [['seattle-hog-seattle-wa', 'guestParticipation', 'activities'], ['tacoma-trail-cruisers-tacoma-wa', 'membershipEligibility', 'guestParticipation']],
  },
  'ca/campbell': {
    heading: 'How much race-day work can you take on?',
    advice: 'Ghostriders spells out an annual work commitment at the Phantom Harescramble. If your weekends are limited, check that date first. Ask Timekeepers how many work days it expects so you can compare two similar riding programs on time away from home.',
    requires: [['ghostriders-mc-san-jose-ca', 'membershipEligibility'], ['timekeepers-motorcycle-club-san-jose-ca', 'membershipEligibility', 'activities']],
  },
};

export function cityChoice(state: string, slug: string, rows: PublicComparisonRow[]) {
  const choice = cityChoices[`${state}/${slug}`];
  if (!choice?.requires.every(([profile, ...fields]) => {
    const row = rows.find(item => item.slug === profile);
    return row && fields.every(field => row.facts[field] && row.sources[field]?.length);
  })) return undefined;
  return choice;
}
