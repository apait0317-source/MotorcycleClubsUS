import { getMarketClubs, getMarketGuideGate } from './markets';
export interface GuideSection {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  references?: { title: string; url: string }[];
}

export interface Guide {
  marketId?: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  published: string; // Original publication date, preserved on revision.
  updated: string; // ISO date
  readingMinutes: number;
  sources?: { title: string; url: string }[];
  sections: GuideSection[];
}

const standardGuides: Guide[] = [
  {
    slug: 'how-to-join-a-motorcycle-club',
    title: 'How to Join a Motorcycle Club: A Practical Guide for New Riders',
    shortTitle: 'How to Join a Club',
    description:
      'What to expect when you approach a motorcycle club, from the first ride to prospecting, dues, bylaws, and the questions to ask before you commit.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 6,
    sources: [
      { title: 'NHTSA helmet fit and certification guide', url: 'https://www.nhtsa.gov/motorcycle-safety/choose-right-motorcycle-helmet' },
      { title: 'CVMA: Mission and membership categories', url: 'https://www.combatvet.us/' },
      { title: 'Harley-Davidson: H.O.G. membership benefits and requirements', url: 'https://www.harley-davidson.com/us/en/content/hog/membership-benefits.html' },
      { title: 'AMA: Start a Motorcycle Club and bylaw templates', url: 'https://americanmotorcyclist.com/organizers/charter-your-organization-getting-started/start-a-motorcycle-club/' },
    ],
    sections: [
      {
        paragraphs: [
          'Finding a club starts with deciding what kind of riding and commitment fits your life. A name or patch does not tell you whether a group welcomes guests, requires a particular motorcycle, or expects attendance every week. This guide offers questions to use while comparing clubs. Each organization sets its own rules, so confirm its current membership process directly before making a commitment.',
        ],
      },
      {
        heading: 'Start with what you want from a club',
        paragraphs: [
          'Clubs differ far more in their demands than in their logos. Some meet once a month and ride when the weather is good. Others expect attendance at weekly meetings, mandatory rides, fundraisers, and events several weekends a year. Before you contact anyone, answer four questions honestly.',
        ],
        list: [
          'How many days a month can you ride and attend meetings without strain on work or family?',
          'Do you want long-distance touring, local weekend rides, off-road days, or track time?',
          'Does a cause matter to you, such as veteran support, charity rides, faith, or sobriety?',
          'Do you want a social riding group, or the structure and brotherhood of a traditional MC?',
        ],
      },
      {
        heading: 'A club comparison worksheet',
        paragraphs: [
          'Copy these prompts once for each club on your shortlist. Record the answer, the official page or person who supplied it, and the date. Write "not confirmed" in empty fields instead of assuming that a missing rule means there is no rule. This is a personal comparison aid, not a membership application.',
        ],
        list: [
          'Identity and fit: What is the exact club and chapter name? Which location and riding activities match what you want?',
          'Eligibility and guests: What published membership requirements apply? Has the chapter confirmed whether a specific activity is open to you?',
          'Time: Which meetings, rides, travel, and volunteer duties are required? Can you meet them during a typical month and a busy month?',
          'Money: What dues, application charges, event costs, and travel expenses should you budget for? Which amounts are confirmed, and what remains to ask?',
          'Ride expectations: What route length, pace, fuel stops, and briefing practices does the group describe? How can a rider decline or leave a ride?',
          'Decision: What fits, what conflicts with your limits, and which unanswered question must be resolved before you commit?',
        ],
      },
      {
        heading: 'Know the kinds of clubs before you knock',
        paragraphs: [
          'A traditional MC may use sponsorship and a prospecting period, while a riding association or brand chapter may use an application and dues. The labels are not a complete set of rules. For example, the Combat Veterans Motorcycle Association distinguishes full, supporter, and auxiliary membership, and Harley-Davidson publishes its own H.O.G. membership requirements. Read the organization\'s rules and ask the local chapter which guest activities are open before assuming that one club works like another.',
        ],
      },
      {
        heading: 'Find clubs that are active near you',
        paragraphs: [
          'Use the state and city pages to build a shortlist, then check the club\'s own website, public calendar, and official social pages. Recent notices can help you find a current contact, but an old post or failed website does not prove that a club has closed. Look for matching addresses and chapter names, and ask for confirmation before traveling. Local motorcycle shops and publicly advertised rides can also help you find the right organization.',
        ],
      },
      {
        heading: 'Make first contact the right way',
        paragraphs: [
          'Follow the club\'s published contact or application process. If an event is open to guests, confirm the venue and guest requirements before visiting. Introduce yourself and ask how the group prefers people to get involved. Motorcycle ownership, brand, engine size, experience, and passenger participation rules can differ. A public event is an opportunity to learn about the organization, not proof that membership is available or that a guest should attend every activity.',
          'If a club has a public email or contact form, a short message works too. State who you are, where you ride, what draws you to the club, and ask whether they have open rides or meetings a guest can attend.',
        ],
      },
      {
        heading: 'A first-contact message you can adapt',
        paragraphs: [
          'Use the published contact channel and replace the brackets. Keep personal details brief. A directory listing or public email address is not an invitation to visit a clubhouse.',
          'Hello [club or chapter contact], my name is [name] and I ride in [area]. I am interested in [specific activity or purpose described on your website]. Could you point me to your current membership requirements and explain the appropriate first step? If you offer an activity open to prospective members or guests, could you confirm who may attend, any registration or bike requirements, and the location and time? Thank you.',
          'Wait for a clear answer about the particular activity. If the response gives only a general calendar link, ask which event, if any, is appropriate for a first visit. Do not treat silence as permission.',
        ],
      },
      {
        heading: 'Prepare for an invited guest ride',
        paragraphs: [
          'Once the host confirms a guest spot, ask about gear, pace, route, fuel range and the briefing time. Try your gear on together at home. A jacket collar that pushes your helmet up when you turn to look behind you is easier to spot before the group sets off.',
          'NHTSA recommends trying a new helmet on for 30 to 45 minutes before riding to check for pressure points. A DOT label represents the manufacturer’s certification. Check its details against the examples in the NHTSA guide, which also illustrates misleading labels.',
        ],
      },
      {
        heading: 'Hang-around, prospect, patch',
        paragraphs: [
          'Some traditional MCs use a staged process with guest participation, sponsorship, prospecting, and a membership vote. The stages, duration, responsibilities, and decision rules belong to that club. Ask which activities are open to applicants and which obligations apply before accepting a role. Other organizations use different application and eligibility systems; an owners group or rider association should not be assumed to admit everyone who pays dues.',
          'Compare the applicant requirements with the expectations for full members. Ask about attendance, travel, volunteering, and what happens if work, health, or family commitments interrupt participation. A demanding application process is a reason to ask further questions, not a reliable measure of every later obligation.',
        ],
      },
      {
        heading: 'Questions to ask before you commit',
        list: [
          'What are the annual dues, and what do they cover?',
          'How many meetings and rides per month are mandatory?',
          'Are there bike requirements for brand, engine size, or age?',
          'Does the club have written bylaws, and may a prospect read them?',
          'How are chapter funds handled, and who signs on the account?',
          'What is the policy on family members riding along or attending events?',
          'How does a member leave in good standing, and what happens to the patch?',
          'Does the club carry event insurance for the rides it organizes?',
        ],
      },
      {
        heading: 'Warning signs',
        paragraphs: [
          'Decline any request to break the law, hand over sensitive financial information, or pay unexplained fees. Ask how dues are used and whether the club can explain its membership and exit rules. Pressure to decide immediately or hostility toward reasonable questions is a reason to step back. A directory listing does not establish that a club is safe, active, or suitable for a particular rider.',
        ],
      },
      {
        heading: 'Two $25 applications with different rules',
        paragraphs: [
          'Atlanta H.O.G. and Central Arkansas H.O.G. both require current national Harley Owners Group membership and charge $25 in local dues. The same application routine could cost you a second trip.',
          'Atlanta asks applicants to type their details before printing the form, then send it with a check. Central Arkansas asks for a handwritten form with an ink signature and declines emailed applications. It accepts the form and dues by mail, at the dealership or at a social. Check the payment options for the way you plan to submit it.',
          'If you already belong to the national group, use $25 as the local starting cost. Otherwise add the current national fee as well. Check the renewal date and guest policy before paying.',
        ],
        references: [
          { title: 'Atlanta application instructions', url: 'https://atlantahog.com/about/join-us/' },
          { title: 'Central Arkansas application instructions', url: 'https://www.cachog.com/join' },
          { title: 'Compare the two chapters and estimate first-year costs', url: '/compare?club=atlanta-hog-atlanta-ga&club=central-arkansas-chapter-harley-owners-group-little-rock-ar' },
        ],
      },
      {
        heading: 'What it costs',
        paragraphs: [
          'Ask for the current dues, application fees, required gear, event costs, and travel expectations in writing. National membership and local chapter dues may be separate. Add fuel, lodging, and the time needed for meetings and rides to the comparison. There is no single reliable cost or attendance requirement for every MC or riding club. Check the full commitment before accepting sponsorship or paying a fee.',
        ],
      },
    ],
  },
  {
    slug: 'types-of-motorcycle-clubs',
    title: 'Types of Motorcycle Clubs Explained: MC, RC, Veteran, Brand, and More',
    shortTitle: 'Types of Clubs',
    description:
      'The difference between a motorcycle club and a riding club, what veteran, women\'s, brand, ministry, off-road, and rights organizations do, and what the 1% patch means.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 4,
    sources: [
      { title: 'CVMA: Mission and membership categories', url: 'https://www.combatvet.us/' },
      { title: 'Harley-Davidson: H.O.G. membership benefits and requirements', url: 'https://www.harley-davidson.com/us/en/content/hog/membership-benefits.html' },
      { title: 'AMA: Charter types and event insurance access', url: 'https://americanmotorcyclist.com/organizers/charter-your-organization-getting-started/which-charter-is-right-for-me/' },
      { title: 'Women On Wheels: About the organization and its members', url: 'https://womenonwheels.org/about/' },
    ],
    sections: [
      {
        paragraphs: [
          'The word "club" covers organizations that have almost nothing in common beyond motorcycles. A Harley Owners Group chapter that meets for breakfast rides and a traditional three-piece-patch MC with a prospecting process are both clubs, but joining one tells you nothing about the other. This guide sorts the clubs you will find in this directory into the categories riders use, with the markers that let you tell them apart.',
        ],
      },
      {
        heading: 'Traditional motorcycle clubs (MC)',
        paragraphs: [
          'The letters MC stand for motorcycle club. A club may have elected officers, bylaws, member sponsors and a probationary period. San Francisco Motorcycle Club, for example, welcomes visitors to meetings and rides but requires a vote to admit a prospect. Ask the chapter about its own process before judging how open it is to newcomers.',
        ],
        references: [
          { title: 'SFMC on visiting and applying', url: 'https://www.sf-mc.org/faq' },
        ],
      },
      {
        heading: 'Riding clubs (RC) and riding associations',
        paragraphs: [
          'A riding club can organize casual day rides, tours or overnight trips. The club may put a limit on guest rides, require advance registration or accept a fee for each outing. Ask when dues become necessary and check whether the group has the right pace and range for your motorcycle.',
        ],
        references: [
          { title: 'Compare two clubs’ schedules and costs', url: '/guides/mc-vs-riding-club' },
        ],
      },
      {
        heading: 'Brand and owners groups',
        paragraphs: [
          'Brand owners groups connect riders around a manufacturer or type of motorcycle. Harley Owners Group is Harley-Davidson\'s official riding club; its published membership terms distinguish motorcycle owners from passenger arrangements. Other organizations have their own eligibility rules and may welcome several makes. Check national requirements and local chapter requirements separately instead of assuming that every owners group requires the same bike or offers the same benefits.',
        ],
      },
      {
        heading: 'Veteran and military clubs',
        paragraphs: [
          'Veteran organizations differ in mission and eligibility. CVMA identifies full members with verified combat service, supporters with non-combat military service, and auxiliary members who are spouses of full or supporter members. It calls itself an association rather than an MC. American Legion Riders is a separate program with its own membership rules. Some organizations focus on a branch of service or a specific cause; confirm which category applies rather than treating all veteran clubs as interchangeable.',
        ],
      },
      {
        heading: 'Women\'s clubs',
        paragraphs: [
          'Women On Wheels welcomes riders and passengers. Motor Maids requires a valid license with a motorcycle endorsement. An applicant must legally own and operate her motorcycle or operate one belonging to an immediate family member. An event organizer can set a different attendance rule from the group that hosts it.',
        ],
        references: [
          { title: 'Compare eligibility for riders and passengers', url: '/guides/womens-motorcycle-clubs' },
          { title: 'Motor Maids application requirements', url: 'https://www.motormaidsinc.org/join-today/' },
        ],
      },
      {
        heading: 'Law enforcement and first responder clubs',
        paragraphs: [
          'The Blue Knights accept active and retired law enforcement officers. The Red Knights serve firefighters, and similar clubs exist for emergency medical personnel and corrections officers. These clubs are structured like MCs, often with three-piece patches, and they fundraise heavily for the families of fallen officers and firefighters.',
        ],
      },
      {
        heading: 'Ministries and recovery clubs',
        paragraphs: [
          'Motorcycle ministries, such as chapters of the Christian Motorcyclists Association and independent church-based clubs, ride to serve rather than to compete for territory. Many wear patches with crosses and avoid MC symbols. Recovery clubs, including Sober Riders MC and local clean-and-sober groups, require members to maintain sobriety and provide a riding community for people who no longer go to bars. Both kinds of clubs tend to be welcoming to new riders and to families.',
        ],
      },
      {
        heading: 'Off-road, trail, and competition clubs',
        paragraphs: [
          'Off-road clubs may organize trail rides, competition, riding-area maintenance, and work with land managers. An AMA charter can be relevant to these activities, but the charter type matters. AMA distinguishes event-sanctioning charters from social and other non-sanctioning charters. Eligible sanctioning organizers can obtain event insurance through the available program; a charter by itself does not establish that a particular ride is insured.',
        ],
      },
      {
        heading: 'Rider rights organizations',
        paragraphs: [
          'An advocacy group can be a good starting point for someone interested in access, legislation or public education. Check the state organization’s own eligibility rules. ABATE of Ohio accepts people age 18 or older who share its aims, charges $20 annually and does not require a motorcycle. Ask a local chapter which meeting covers the issue you care about.',
        ],
        references: [
          { title: 'ABATE of Ohio membership and dues', url: 'https://abate.com/membership/' },
        ],
      },
      {
        heading: 'What the 1% patch means',
        paragraphs: [
          'Some clubs use a 1% diamond as part of an outlaw-club identity. A patch, a search result, or inclusion in this directory is not enough to establish an organization\'s conduct, legal status, membership rules, or relationship with other clubs. Do not infer criminality or an invitation to visit from clothing. Use the club\'s own public information and respect whether an event is private or open to guests.',
        ],
      },
    ],
  },
  {
    slug: 'motorcycle-club-etiquette-and-patches',
    title: 'Motorcycle Club Etiquette: Patches, Clubhouses, and Group Rides',
    shortTitle: 'Club Etiquette and Patches',
    description:
      'How to read a cut, what not to do around club members, how to behave at a clubhouse or club event, and the rules of riding in a pack.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 4,
    sources: [
      { title: 'Motorcycle Safety Foundation: Guide to Group Riding', url: 'https://msf-usa.org/documents/library/group-riding/' },
    ],
    sections: [
      {
        paragraphs: [
          'Start with the host’s invitation. The same club may hold a public ride, a private business meeting and a ticketed benefit in one week. Ask which parts of the day are open to you, who is organizing them and where to check in.',
        ],
      },
      {
        heading: 'Reading a cut',
        paragraphs: [
          'A cut is a vest or jacket that carries insignia. A three-piece layout can include a curved patch above a central emblem and another below it. The curved pieces are often called rockers. Look for a chapter name, a memorial or an office held by the wearer. An MC tab carries the initials for motorcycle club. Ask the organization what its symbols mean and which gatherings welcome visitors.',
        ],
      },
      {
        heading: 'Questions about patches and photographs',
        paragraphs: [
          'Ask the organizer about the dress policy if you ride with another group. A benefit patch sold at registration may commemorate the day. A membership patch identifies a relationship with a club. Before using a design, find out who issues it, who can wear it and whether it must be returned.',
          'Ask before handling someone’s vest or taking a photograph. A public event can still have a private meeting area. If you are unsure where guests belong, the check-in desk is a better source than a patch or a photograph online.',
        ],
      },
      {
        heading: 'Visiting a clubhouse or club event',
        paragraphs: [
          'Use an advertised public event or an invitation as the starting point for a visit. Confirm the venue, guest rules, parking, and schedule with the organizer. Introduce yourself, follow directions about private areas, and ask before taking photographs. Do not assume that every event is a fundraiser or that buying a drink is expected. Participation and donations should remain voluntary.',
          'Ask before taking photos, and never photograph members without permission. Do not wander into back rooms or sit at a table that appears reserved. Do not discuss other clubs, politics between clubs, or anything you have read online about the club you are visiting. Leave when the public portion ends unless a member asks you to stay.',
        ],
      },
      {
        heading: 'Riding in a group',
        paragraphs: [
          'Agree on the route, stops, lead and sweep riders, regrouping plan, and signals before departure. The Motorcycle Safety Foundation recommends a manageable group, ideally five to seven riders, and smaller subgroups when needed. Ride within your ability and leave enough room for braking and maneuvering. Membership or a patch does not give anyone authority to override traffic rules.',
          'Use the signals explained at the briefing rather than assuming that every club uses the same informal gestures. MSF recommends staggered spacing where appropriate and single file when road conditions need more maneuvering room. Do not pass another rider within the lane. If separated, follow the agreed regrouping procedure instead of speeding or running a signal to catch up.',
        ],
      },
      {
        heading: 'Escorts and memorial rides',
        paragraphs: [
          'For a memorial, verify that the family has invited the organization and that the mission organizer has a role for guests. Follow the family’s wishes about photographs and attendance. Check where to report and who will coordinate the flag line or escort.',
        ],
        references: [
          { title: 'Patriot Guard Riders mission statement', url: 'https://patriotguard.org/about-us/' },
        ],
      },
      {
        heading: 'Online conduct',
        paragraphs: [
          'Club business stays inside the club. Do not post photos of members, clubhouse interiors, or ride routes without permission, and do not tag a club in posts about events you attended as a guest. The same rule covers messaging a club on social media to argue, ask for a patch, or report rumors. Public contact details listed in this directory are for genuine questions about riding and membership.',
        ],
      },
      {
        heading: 'The short version',
        paragraphs: [
          'Before departure, ask what to do if you miss a turn or get separated at a light. Follow the agreed regrouping plan. The Motorcycle Safety Foundation advises riders to stay within their skills and obey the law even when the group gets ahead. Skip a ride if the pace or plan feels unsafe.',
        ],
        references: [
          { title: 'Motorcycle Safety Foundation group riding guidance', url: 'https://msf-usa.org/documents/library/group-riding/' },
        ],
      },
    ],
  },

  {
    slug: 'how-motorcycle-clubs-work',
    title: 'How Motorcycle Clubs Work: Structure, Officers, Meetings, and Money',
    shortTitle: 'How Clubs Work',
    description:
      'The internal mechanics of a motorcycle club: officer roles, chapters and national boards, meetings, voting, dues, and the bylaws that hold it together.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 3,
    sources: [
      { title: 'Sand Dollar Motorcycle Club constitution and bylaws', url: 'https://www.sanddollarmc.com/constitution-bylaws' },
      { title: 'AMA: Start a Motorcycle Club and bylaw templates', url: 'https://americanmotorcyclist.com/organizers/charter-your-organization-getting-started/start-a-motorcycle-club/' },
      { title: 'IRS: Tax-exempt social clubs', url: 'https://www.irs.gov/charities-non-profits/other-non-profits/social-clubs' },
      { title: 'IRS: Charitable contributions and benefits received', url: 'https://www.irs.gov/taxtopics/tc506' },
    ],
    sections: [
      {
        paragraphs: [
          'Who decides whether you can lead a ride, vote on a dues increase or be reimbursed for an event expense? Take one decision you might face and trace it through the club’s rules. Sand Dollar Motorcycle Club publishes its constitution and bylaws together, so a prospective member can follow the process before joining.',
        ],
      },
      {
        heading: 'The officer slate',
        paragraphs: [
          'Officer titles and authority come from the organization\'s bylaws. Common roles include a president, secretary, treasurer, and a ride leader or road captain, but a small riding group may use a simpler structure. Ask who handles membership, money, safety planning, and complaints rather than inferring authority from a title. The AMA publishes constitution and bylaws templates that show how a club can document its own responsibilities.',
          'For example, Sand Dollar gives its president, vice president, secretary, treasurer and road captain seats on its executive board. The bylaws require AMA membership to hold office. A person who qualifies to vote may have one more step to take before running for office.',
        ],
      },
      {
        heading: 'Chapters, mother chapters, and national boards',
        paragraphs: [
          'If a local contact mentions a national office or a founding chapter, ask which decisions belong to each. Start with a specific problem. If you move after paying dues, can you transfer membership, keep your number or apply a credit to a new chapter? Ask for both the national policy and the local fee schedule.',
        ],
      },
      {
        heading: 'Meetings',
        paragraphs: [
          'Ask how often the club meets, whether attendance is required, and how members can give notice when unavailable. A meeting may include financial reports, ride planning, membership matters, and votes, but the actual order and access rules belong in that club\'s procedures. Some groups use the informal term church for a meeting. Neither the term nor the type of patch establishes a universal schedule or attendance penalty.',
        ],
      },
      {
        heading: 'Voting and bylaws',
        paragraphs: [
          'Start with the denominator. Sand Dollar’s constitution calls for a written amendment, four weeks of notice and approval from two-thirds of all active members in good standing. Honorary membership uses two-thirds of those present at the meeting.',
          'Imagine 30 active members in good standing, with 18 of them present and eligible to vote and no one else in attendance. An honorary membership could pass with 12 votes. A constitutional amendment needs 20, so even 18 yes votes in the room fall short. Check the quorum rule and any provision for absentee voting separately.',
        ],
      },
      {
        heading: 'Where the money goes',
        paragraphs: [
          'Suppose you buy supplies for a club picnic. Who approves the expense and who reimburses you? Sand Dollar requires its board to approve bills before payment. The bylaws call for numbered cash receipts, two officers on checks and a monthly written statement for members. Check the spending limit before committing your own money.',
          'Dues, event registration and a gift to a charity can go to three different recipients. The IRS has distinct rules for social clubs and charitable contributions. Ask for an itemized receipt and check the recipient before treating any payment as a donation.',
        ],
      },
      {
        heading: 'Discipline and leaving',
        paragraphs: [
          'Read the written rules for complaints, discipline, resignation, dues, and returning club property before joining. Ask who makes decisions, whether a member can respond to a complaint, and which obligations continue after resignation. These arrangements vary by organization. A friendly introduction is useful, but it does not substitute for understanding a commitment or make coercive conduct acceptable.',
        ],
      },
      {
        heading: 'Why this matters to a new rider',
        paragraphs: [
          'A club with clear officers, written bylaws, open books, and a known exit process is a club that will treat you predictably. The friendliest group at a bike night can still be a poorly run organization. Use the directory to find candidates, then use these questions to sort them.',
        ],
      },
    ],
  },
  {
    slug: 'mc-vs-riding-club',
    title: 'Motorcycle Club or Riding Club? Compare Two Real Schedules',
    shortTitle: 'MC vs. Riding Club',
    description: 'Compare visiting, dues and time commitments at San Francisco Motorcycle Club and South Florida Riders Club, then apply the same test to two local clubs.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 3,
    sections: [
      {
        paragraphs: [
          'What if you can ride on Sundays but work every Thursday night? The answer changes depending on whether you want to visit or to join. San Francisco Motorcycle Club and South Florida Riders Club both welcome guests on rides. A look at their calendars reveals very different commitments after the first ride.',
        ],
        references: [{ title: 'Open both clubs in the comparison worksheet', url: '/compare?club=sfmc-san-francisco-ca&club=south-florida-riders-club-boynton-beach-fl' }],
      },
      {
        heading: 'The first two visits',
        paragraphs: [
          'In San Francisco, a visitor can attend the Thursday business meeting at 8:30 p.m. or join a ride. SFMC schedules two official rides a month from March through October and informal rides throughout the year. Coming on a ride gives a Thursday shift worker a way to meet members.',
          'In Delray Beach, South Florida Riders Club permits two rides before joining. A summer breakfast run can be 50 to 125 miles round trip. Cooler-season outings can reach 250 to 400 miles. Riders need a motorcycle endorsement, a roadworthy motorcycle and a helmet.',
          'Read the departure instructions before following a pin. The Sunday map can show lunch, miles from the Wawa where the group meets. Ask about pace too. The organizer describes highway speeds above the posted limit. Obey speed limits and ask about a slower group or meeting at the destination. Agree on a regrouping point before starting.',
        ],
        references: [
          { title: 'San Francisco Motorcycle Club FAQ', url: 'https://www.sf-mc.org/faq' },
          { title: 'South Florida Riders Club ride policy', url: 'https://www.meetup.com/south-florida-riders-club/' },
          { title: 'MSF guidance on safe regrouping', url: 'https://msf-usa.org/documents/library/group-riding/' },
        ],
      },
      {
        heading: 'Can I meet the attendance rule?',
        paragraphs: [
          'SFMC requires two member recommendations, a partly refundable application fee, a three-month prospect period and a vote. During that period, applicants must attend and help at 66% of the meetings and 66% of the rides. Count the two sets separately.',
          'Imagine 12 meetings and six rides during that period. Eight meetings and four rides would each clear 66%. Six meetings and all six rides would give the same total of 12 appearances, but only half the meetings. Ask the club how it counts cancellations, informal rides and a winter application.',
          'South Florida Riders Club describes its Sunday rides as optional. A rider with a changing work schedule could use the two guest dates to try a short run and a long one before deciding.',
        ],
      },
      {
        heading: 'What does a year cost?',
        paragraphs: [
          'South Florida lists $40 for a calendar year, with no proration or refund. Before paying late in the year, ask which renewal date applies. SFMC describes an application fee without quoting its amount in the FAQ. Leave that cost blank until you have an answer.',
          'Consider a 300-mile round trip on a bike averaging 40 miles per gallon. At a hypothetical $4 a gallon, that is 7.5 gallons or $30 per visit. In the worksheet, enter $30 under “Entry and travel per visit”. Four visits and $40 dues total $160. Add travel to the departure point, meals and any passenger charges to your estimate.',
        ],
        references: [{ title: 'Estimate costs for both clubs', url: '/compare?club=sfmc-san-francisco-ca&club=south-florida-riders-club-boynton-beach-fl' }],
      },
      {
        heading: 'Run the same comparison close to home',
        list: [
          'Mark the dates you can actually attend on the next three months of your calendar.',
          'Ask which meetings, rides and volunteer shifts count toward membership and who records them.',
          'Write down what is due before the first ride, what renews each year and what is refundable.',
          'If you plan to bring a passenger, ask about guest limits and whether your passenger needs a separate registration.',
          'Ask what happens to a deposit, patch or other club property if you withdraw.',
        ],
        references: [
          { title: 'Find guest road rides by state', url: '/search?guest=road' },
          { title: 'How prospecting works', url: '/guides/prospecting-for-a-motorcycle-club' },
        ],
      },
    ],
  },
  {
    slug: 'prospecting-for-a-motorcycle-club',
    title: 'Prospecting: What the Process Looks Like and How to Get Through It',
    shortTitle: 'Prospecting',
    description:
      'The stages of joining a traditional motorcycle club, what prospects are asked to do, what they are not allowed to do, and how the final vote works.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 3,
    sources: [
      { title: 'Sand Dollar membership process', url: 'https://www.sanddollarmc.com/constitution-bylaws' },
      { title: 'San Francisco MC prospect period', url: 'https://www.sf-mc.org/faq' },
      { title: 'Blue Knights membership process', url: 'https://bki.blueknights.org/about.php' },
      { title: 'AMA: Start a Motorcycle Club and bylaw templates', url: 'https://americanmotorcyclist.com/organizers/charter-your-organization-getting-started/start-a-motorcycle-club/' },
      { title: 'CVMA: Mission and membership categories', url: 'https://www.combatvet.us/' },
    ],
    sections: [
      {
        paragraphs: [
          'Does this club even have a prospect period? The Blue Knights law enforcement motorcycle club explicitly says it has none. San Francisco Motorcycle Club and Sand Dollar Motorcycle Club both have a trial period, with different starting points and obligations. Look for the rule that starts the clock before counting your first visit.',
        ],
      },
      {
        heading: 'Stage one: hang-around',
        paragraphs: [
          'Some clubs use hang-around for a guest who is getting to know the members before applying. Ask which invitations, activities, conduct rules, and insignia restrictions apply. There is no universal duration or list of duties for this stage. Use the visits to assess how the organization treats guests and explains its expectations, rather than assuming that attendance commits either side to membership.',
        ],
      },
      {
        heading: 'Stage two: sponsorship',
        paragraphs: [
          'Sand Dollar requires one recommendation from a member in good standing. Payment of dues starts one month of probation. The road captain checks the motorcycle and the applicant must demonstrate group riding skills. If your bike is in the shop, ask when that check can happen before you pay.',
          'San Francisco MC requires two member recommendations and an application fee. Prospects spend three months attending and helping at a minimum of 66% of meetings and 66% of rides. The club then votes. A riding partner who can recommend you may be able to introduce you to a second member before you apply.',
        ],
      },
      {
        heading: 'Stage three: prospect',
        paragraphs: [
          'A club that uses prospecting should explain the expected events, responsibilities, insignia, voting rules, and any parts of meetings reserved for full members. Ask for those expectations before accepting. Helping with lawful event setup is different from accepting an unsafe or coercive demand. The club\'s own rules should establish the scope of the commitment.',
          'The length of a prospecting period varies. Some clubs specify a minimum period or attendance requirements; others do not use prospecting at all. Obtain the local requirements and ask what happens if work, family, health, or riding conditions interrupt participation. This guide does not establish a standard number of months for membership.',
        ],
      },
      {
        heading: 'Restrictions to ask about before accepting',
        list: [
          'Which insignia may an applicant wear, and who owns it?',
          'Who may speak for the organization or represent it at another club\'s event?',
          'Which events are open to guests, and is an invitation or registration required?',
          'Which information is confidential, and where can an applicant raise a concern?',
          'What ride-briefing and formation rules apply to applicants and guests?',
        ],
      },
      {
        heading: 'The vote',
        paragraphs: [
          'If membership is decided by a vote, ask who votes, what threshold applies, how an applicant is informed, and whether an unsuccessful applicant can reapply. Do not assume a unanimous vote or a particular ceremony is required by every club. Clear procedures help both the applicant and the members understand the decision.',
        ],
      },
      {
        heading: 'Keeping your life intact',
        paragraphs: [
          'Block off your next twelve weeks. Mark work shifts, care commitments and dates when your motorcycle will be unavailable. Show the sponsor the conflicts and ask whether you can start later. Clarify what happens to your application fee, dues and status if you need to withdraw halfway through.',
        ],
      },
      {
        heading: 'Lines you should not cross',
        paragraphs: [
          'Decline demands to commit a crime, surrender a vehicle title, share bank credentials, or abandon outside support. Leave a situation that feels coercive or unsafe and seek appropriate help if threatened. A club name, patch, charitable claim, or directory listing does not establish that an organization deserves trust.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-start-a-motorcycle-club',
    title: 'How to Start a Motorcycle Club or Riding Club',
    shortTitle: 'Starting a Club',
    description:
      'The practical steps to found a club: deciding what kind, writing bylaws, choosing a name and patch without stepping on an existing club, incorporating, insurance, and growing membership.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 3,
    sources: [
      { title: 'USPTO guidance on searching for similar trademarks', url: 'https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks' },
      { title: 'AMA: Start a Motorcycle Club and bylaw templates', url: 'https://americanmotorcyclist.com/organizers/charter-your-organization-getting-started/start-a-motorcycle-club/' },
      { title: 'AMA: Charter types and event insurance access', url: 'https://americanmotorcyclist.com/organizers/charter-your-organization-getting-started/which-charter-is-right-for-me/' },
      { title: 'IRS: Tax Exempt Organization Search', url: 'https://www.irs.gov/charities-non-profits/tax-exempt-organization-search' },
      { title: 'IRS: Charitable contributions and benefits received', url: 'https://www.irs.gov/taxtopics/tc506' },
    ],
    sections: [
      {
        paragraphs: [
          'Imagine six friends want a regular breakfast ride and one public benefit ride next year. They can settle the breakfast schedule in an afternoon. The benefit ride raises more questions. Who can sign for the venue, account for the entry fees and check event insurance? Use the first few meetings to decide which commitments you can actually take on.',
        ],
      },
      {
        heading: 'Decide what you are building',
        paragraphs: [
          'Write a one-sentence invitation with the purpose, frequency and intended participants. Then test it against the riders you know. Can a passenger vote? May someone on another make of motorcycle attend? Do you have a qualified volunteer for each role? A local ride and an event run under a national organization may require different arrangements.',
        ],
      },
      {
        heading: 'Write the bylaws first',
        paragraphs: [
          'Try a practice vote before adopting bylaws. With six members, what happens if only four attend, two support a proposal, one opposes and one abstains? Decide how to count the quorum, abstentions, ties and any conflict of interest. The AMA publishes sample governing documents you can adapt.',
          'Record eligibility, admissions, dues, officer duties and terms, removal and appeals, how to amend the rules and who takes custody of money and property if the group stops meeting. Give every member a copy.',
        ],
      },
      {
        heading: 'Name and patch clearance',
        paragraphs: [
          'Search for similar names, abbreviations and designs before commissioning artwork. The US Patent and Trademark Office recommends checking pending and registered federal marks, state records and existing use in the marketplace. A free web address tells you little about those other uses. Get advice from a trademark attorney if there is a possible conflict.',
          'A local council may explain its own customs. Ask directly if you want to participate. For a manufacturer or national affiliation, obtain the organization’s written naming and logo rules before placing an order.',
        ],
      },
      {
        heading: 'Make it legal',
        paragraphs: [
          'Discuss formation, state registration and who can sign agreements with a qualified local adviser. Check the bank’s account and signatory requirements. Nonprofit incorporation, federal tax status and permission to solicit donations are separate questions. Check what your recipient qualifies to receive before making any promise about deductions.',
        ],
      },
      {
        heading: 'Insurance',
        paragraphs: [
          'If the group wants an AMA charter, compare the options before budgeting. AMA lists a minimum of five AMA members and a $50 annual fee for a non-sanctioning charter. With six AMA members, the group could meet that number but could not sanction an event with that charter.',
          'For an eligible service club seeking to sanction events, AMA lists at least ten AMA members, a legal entity, governing documents, two letters of recommendation and a $100 annual fee. A charter can give access to insurance options. Ask an insurer to confirm the specific date, route, participants, venue, exclusions and any required certificates in writing before advertising.',
        ],
      },
      {
        heading: 'Dues, officers, and the first year',
        paragraphs: [
          'Price each plan before collecting money. If six riders split $300 of shared costs, dues of $50 each cover the budget with nothing left over. With one withdrawal, the remaining five would need $60 each or a $50 cut in spending. Decide in advance who approves a change and how members can inspect the accounts.',
        ],
      },
      {
        heading: 'Growing without losing the plot',
        paragraphs: [
          'Admit members slowly. Every new member changes the character of a small club, and a bad fit admitted quickly costs more than a good fit admitted late. Keep the bylaws current, keep the money transparent, keep the website and social media pages updated so riders can tell you are active, and submit the club to this directory so riders in your area can find you.',
        ],
      },
    ],
  },
  {
    slug: 'motorcycle-rallies-and-events',
    title: 'Motorcycle Rallies and Events: The Annual Calendar and How Clubs Use It',
    shortTitle: 'Rallies and Events',
    description:
      'The major American motorcycle rallies month by month, what each one is like, how clubs participate, and how to plan a first rally trip.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 3,
    sources: [
      { title: 'South Dakota 511 road conditions for Sturgis', url: 'https://www.sd511.org/' },
    ],
    sections: [
      {
        paragraphs: [
          'For 2027, the four events below range from four to ten calendar days. Work backward from the specific ride or gathering you want to attend. A rally date tells you when the wider event runs. The sign-in window, ride departure and campsite checkout may fall on different days.',
          'For example, staying through the last day of Daytona Bike Week after arriving on opening day means nine nights if you leave on March 14. Arriving the night before and leaving the morning after adds two more nights. A day pass or concert ticket may cover just one venue.',
        ],
      },
      {
        heading: 'March 5–14, 2027 · Daytona Bike Week, Florida',
        paragraphs: [
          'The rally spans March 5 through 14. If you plan to camp at Daytona 200 Motorcycle Club, check the year on its Bike Week page. The 2026 instructions tell campers to bring their own tent, while the general camping page advertises tent rentals. Ask the camping coordinator which options apply for 2027, when check-in opens and what a reservation includes before leaving a tent at home.',
        ],
        references: [
          { title: 'Official Bike Week calendar', url: 'https://officialbikeweek.com/' },
          { title: 'Camping coordinator', url: 'https://www.daytona200mc.com/contact-us.html' },
          { title: 'Club campground and rentals', url: 'https://www.daytona200mc.com/daytona-beach-camping.html' },
          { title: 'Daytona 200’s earlier Bike Week instructions', url: 'https://www.daytona200mc.com/bikeweek.html' },
          { title: 'Daytona 200 Motorcycle Club and camping information', url: '/clubs/daytona-200-motorcycle-club-deland-fl' },
        ],
      },
      {
        heading: 'Spring: benefit rides and Memorial Day events',
        paragraphs: [
          'Spring benefit rides and Memorial Day events can be opportunities to meet local organizations at public activities. Look for the host\'s current announcement, beneficiary, registration arrangements, and guest requirements. A previous event or a familiar holiday does not establish that a particular ride will run again. Confirm any route, escort, or ceremony instructions with the actual organizer.',
        ],
      },
      {
        heading: 'June 12–20, 2027 · Laconia Motorcycle Week',
        paragraphs: [
          'The New Hampshire rally covers two weekends. If you can attend only one, compare each day’s host and departure town before choosing lodging. A Saturday morning ride may require a Friday arrival. Ask whether the host takes advance registrations for guests.',
        ],
        references: [
          { title: 'Laconia Motorcycle Week dates', url: 'https://laconiamcweek.com/' },
        ],
      },
      {
        heading: 'August 6–15, 2027 · Sturgis Motorcycle Rally',
        paragraphs: [
          'The Sturgis Area Chamber lists August 6 through 15 for the South Dakota rally. Separate a group day in the Black Hills from any fixed-time event in town. Set a place and time to meet if part of the group returns early. Check the ride organizer’s cancellation channel before leaving.',
        ],
        references: [
          { title: 'Sturgis Area Chamber rally dates', url: 'https://sturgisareachamber.com/visit-sturgis/sturgis-motorcycle-rally-resources/' },
        ],
      },
      {
        heading: 'Autumn: confirm seasonal schedules',
        paragraphs: [
          'Autumn events have their own schedules and weather risks. Check the organizer\'s current site for dates, venue changes, cancellation terms, and public access. Daylight can be limited on the ride home, and a warm destination does not mean the mountain or overnight portions of the route will be comfortable. Build a plan that allows a rider to leave early or change routes safely.',
        ],
      },
      {
        heading: 'November 4–7, 2027 · Lone Star Rally',
        paragraphs: [
          'Visit Galveston lists a four-day Texas rally. The Strand and Pier 21 are distinct destinations. Pick the exact meeting spot before sharing a route. Match the year on parking and access passes to the date on your booking. Old passes may still appear alongside new dates.',
        ],
        references: [
          { title: 'Visit Galveston dates and venues', url: 'https://www.visitgalveston.com/events/annual-events/lone-star-rally/' },
          { title: 'Lone Star Rally organizer', url: 'https://lonestarrally.com/' },
        ],
      },
      {
        heading: 'How clubs participate',
        paragraphs: [
          'Clubs ride to rallies as a pack, camp or rent houses together, run a booth or a hospitality tent, host a party, or support a charity event inside the larger rally. For a prospect, a rally run is often the longest test of the prospecting period. For a visitor, a rally is the easiest place to see dozens of clubs in one weekend and to notice which ones you would want to ride with.',
        ],
      },
      {
        heading: 'Planning a first rally',
        list: [
          'Put the campsite check-in deadline, the host’s sign-in window and the ride departure on one timeline. Confirm which times are local if you cross a time zone.',
          'Ask whether the rally pass covers the ride, parking and overnight access. Record each cancellation deadline before paying.',
          'Identify the last fuel stop before the venue and one meeting point away from the entrance in case the group gets separated.',
          'Check road conditions, ride-day weather and the motorcycle before you set out. Take a backup route and leave a margin for stops.',
        ],
      },
    ],
  },
  {
    slug: 'group-riding-safety',
    title: 'Group Riding Safety: The Pre-Ride Briefing, Formation, and Pace',
    shortTitle: 'Group Riding Safety',
    description:
      'How well-run clubs keep a pack safe: the briefing, the roles, staggered formation, following distance, intersections, passing, fuel stops, and what to do when something goes wrong.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 5,
    sources: [
      { title: 'MSF T-CLOCS pre-ride inspection checklist', url: 'https://msf-usa.org/documents/library/t-clocs-pre-ride-inspection-checklist/' },
      { title: 'Motorcycle Safety Foundation: Guide to Group Riding', url: 'https://msf-usa.org/documents/library/group-riding/' },
    ],
    sections: [
      {
        paragraphs: [
          'A group ride needs a shared plan and enough space for each rider to make independent decisions. This guide draws on the Motorcycle Safety Foundation\'s group-riding guidance and highlights questions to resolve before departure. It supplements rider training and the traffic rules for the roads being used. It does not establish that a listed club has safe practices or that a formation is suitable in every situation.',
        ],
      },
      {
        heading: 'The pre-ride briefing',
        paragraphs: [
          'Before leaving, agree on the route, fuel and rest stops, hand signals, lead and sweep riders, and what to do if someone becomes separated. Tell the leader about experience levels and any concerns about the planned ride. Arrive with a prepared motorcycle and enough fuel. MSF recommends that lead and sweep riders be experienced and familiar with group-riding procedures.',
        ],
      },
      {
        heading: 'A reusable pre-ride briefing template',
        paragraphs: [
          'Fill this in before departure and review it with every subgroup. These prompts turn the MSF guidance below into a discussion; they are not a substitute for rider training or a guarantee that a ride is safe. Leave time for riders to raise concerns and change or decline the plan.',
        ],
        list: [
          'Ride and route: Date, destination, route version, expected conditions, and an alternative if weather or road access changes: ____.',
          'People: Lead and sweep for each manageable subgroup, rider experience concerns, and how subgroup assignments will be explained: ____.',
          'Stops: First fuel stop, later fuel and rest stops suited to the shortest range, and places large enough to stop safely: ____.',
          'Spacing and pace: When conditions allow staggered formation, when to use single file, and how to keep safe gaps without pressure to catch up: ____.',
          'Signals: Demonstrate the agreed hand signals and explain how a rider can request a stop or leave the ride: ____.',
          'Separation: Safe regrouping locations, route information each rider carries, and the contact plan if a rider gets lost: ____. Nobody should run a light or speed to catch up.',
          'Problems: Who carries a phone, first-aid supplies, and tools? How will the group share an emergency location and reach emergency services without creating another traffic hazard? ____.',
          'Final check: Does every rider understand the next stop, have enough fuel, and feel able to ride the planned route at a safe pace? Changes to make before departure: ____.',
        ],
      },
      {
        heading: 'Communication and a backup plan',
        paragraphs: [
          'Before leaving, have each rider point out the next stop on a saved map. If two groups leave ten minutes apart, put a first-aid kit and tools in each group. MSF recommends each rider carry a phone. A single phone on the lead bike is of little use to a rider at the back with a flat tire.',
          'Check the bikes together using the MSF T-CLOCS checklist. If riders use headsets, try the connection at a standstill and agree on hand signals for anyone without audio. Pull off somewhere safe to adjust the equipment or consult the route.',
        ],
      },
      {
        heading: 'Roles',
        paragraphs: [
          'The lead rider helps the group follow the route, while the sweep rides at the rear and helps notice problems. Agree on how a rider can leave the ride or ask for help. Carry a phone and arrange for a first-aid kit and tools in each subgroup. These roles do not give riders authority to block traffic or direct other road users.',
        ],
      },
      {
        heading: 'Formation and spacing',
        paragraphs: [
          'MSF recommends staggered formation where conditions allow: alternate between the left and right thirds of the lane, keeping at least one second to the offset rider ahead. That arrangement leaves at least two seconds to the motorcycle directly ahead in the same track. Use single file with a minimum two-second following distance on curves, poor surfaces, in poor visibility, when entering or leaving highways, and whenever more maneuvering room is needed. Increase the space when conditions require it, and avoid side-by-side formation.',
        ],
      },
      {
        heading: 'Pace',
        paragraphs: [
          'MSF recommends a manageable group, ideally five to seven riders, with separate lead and sweep riders for additional subgroups. Monitor following riders in the mirrors and use a pace that avoids pressuring anyone to exceed their ability. If someone falls behind, follow the agreed plan. Do not treat staying with the group as more important than a safe speed, an adequate gap, or the traffic rules.',
        ],
      },
      {
        heading: 'Intersections, lights, and highways',
        paragraphs: [
          'Each rider must respond to signals, signs, and the traffic around them. Do not run a red light, stop in an unsafe place, or exceed your ability to keep the group together. Agree before departure on safe regrouping points and use them when separated. MSF recommends single file when entering or leaving a highway. Do not assume that a civilian ride leader can close an intersection to other traffic.',
        ],
      },
      {
        heading: 'Passing',
        paragraphs: [
          'Each rider must make an independent decision about whether a pass or lane change is safe and lawful. A leader\'s signal does not establish that the road is clear for everyone behind. Do not pass another rider within the same lane or rely on a sweep rider to reserve a traffic lane. Discuss the regrouping plan beforehand so nobody feels pressured to follow a maneuver they cannot safely complete.',
        ],
      },
      {
        heading: 'Stops',
        paragraphs: [
          'Plan fuel and rest stops around the motorcycles and riders in the group rather than a universal mileage or time interval. Choose places where the whole group can stop safely, and agree on the next destination before leaving. If fatigue, weather, or a mechanical problem changes the plan, allow time to adjust it instead of rushing to keep a schedule.',
        ],
      },
      {
        heading: 'When something goes wrong',
        paragraphs: [
          'Move out of immediate danger if it is safe to do so and call emergency services for a medical emergency. Give a clear location and follow dispatcher instructions. Do not create another hazard by stopping in a traffic lane or attempting to control traffic without authority. MSF recommends a phone, first-aid supplies, and tools within the group. Riders should use only the assistance and training they can safely provide.',
        ],
      },
    ],
  },

  {
    slug: 'veteran-motorcycle-clubs',
    title: 'Veteran Motorcycle Clubs and Volunteer Rides',
    shortTitle: 'Veteran Clubs',
    description: 'Compare CVMA membership, American Legion Riders eligibility and Patriot Guard volunteering. Decide who to contact and when documents are needed.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 3,
    sections: [
      {
        paragraphs: [
          'A veteran looking for regular rides, a spouse who wants to help at events and a neighbor who wants to stand a flag line can start in different places. Before gathering documents, decide whether you want chapter membership or a volunteer assignment. An invitation to a memorial has its own rules.',
        ],
      },
      {
        heading: 'Which CVMA membership fits?',
        paragraphs: [
          'The Combat Veterans Motorcycle Association supports veterans and care facilities. Its national membership categories distinguish verified combat service from other military service. Full membership is for combat veterans. Supporter membership is for people with noncombat military service who are committed to helping veterans. Auxiliary membership is for spouses of full or supporter members.',
          'The national interest form puts you in touch with a state representative. It starts a conversation. Before submitting an application, ask which membership category and vehicle requirements apply. Someone without military service who wants to help can ask about volunteer assignments or a public fundraiser.',
        ],
        references: [
          { title: 'CVMA membership categories', url: 'https://www.combatvet.us/' },
          { title: 'Contact a CVMA state representative', url: 'https://www.combatvet.us/become-a-member' },
          { title: 'Find a CVMA chapter by state', url: '/chapters/cvma' },
        ],
      },
      {
        heading: 'What a first month can look like in Fayetteville',
        paragraphs: [
          'North Carolina Chapter 15-1 starts with a motorcycle inspection and a mentor. It encourages applicants to attend three or more chapter events, including two meetings, before applying. If the only date you can make is a fundraiser, ask for the next two meeting dates before planning your application.',
          'Wait for the chapter to review the paperwork before paying. The chapter separates inspection, application, fees, patch ordering and induction. It asks for different documents from riders and auxiliary applicants. Its instructions tell applicants to obscure Social Security and Department of Defense identification numbers. Check the current instructions for your chapter and confirm the submission method with its secretary.',
        ],
        references: [
          { title: 'Chapter 15-1 application sequence', url: 'https://www.cvma15-1.net/portal.php' },
          { title: 'Compare other first visits in North Carolina', url: '/guides/north-carolina-motorcycle-clubs-first-visit' },
        ],
      },
      {
        heading: 'Already part of the American Legion family?',
        paragraphs: [
          'American Legion Riders requires good standing in The American Legion, American Legion Auxiliary or Sons of The American Legion. Members must be registered motorcycle owners or the registered owner’s spouse under the program’s rules. Operators also need the appropriate license and insurance.',
          'A passenger who is a spouse should check both requirements. Ask the post which membership it can verify, what it needs for the motorcycle and whether the next event has a passenger registration form.',
        ],
        references: [{ title: 'American Legion Riders eligibility', url: 'https://www.legion.org/get-involved/community-programs/american-legion-riders' }],
      },
      {
        heading: 'Can I help without a motorcycle?',
        paragraphs: [
          'Patriot Guard Riders welcomes volunteers without a motorcycle or military service. It charges no dues. Its members attend funeral services when a family invites the organization. Look for a mission briefing and check with the ride captain about a flag line or other assignment. Respect the family’s wishes, including privacy and attendance limits.',
        ],
        references: [{ title: 'Patriot Guard Riders mission and volunteering', url: 'https://patriotguard.org/about-us/' }],
      },
      {
        heading: 'A first message that keeps records private',
        paragraphs: [
          '“I live near [town] and want to [join the chapter / volunteer at an event]. Is there a public meeting I can attend? Which membership category or volunteer role should I ask about, and who handles the next step?”',
          'Leave service records, license images and identification numbers out of that message. Verify the chapter through the national organization. This directory cannot approve membership or accept records on a club’s behalf.',
        ],
        references: [{ title: 'How to verify a chapter contact', url: '/guides/how-to-verify-a-motorcycle-club' }],
      },
    ],
  },
  {
    slug: 'womens-motorcycle-clubs',
    title: 'Women’s Motorcycle Clubs for Riders and Passengers',
    shortTitle: 'Women’s Clubs',
    description: 'Compare motorcycle ownership, passenger eligibility and family participation in Motor Maids and Women On Wheels. Check which local events accept guests.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 3,
    sections: [
      {
        paragraphs: [
          'If you share a motorcycle with someone in your household, ride as a passenger or own a scooter, start with the membership language. Two national organizations answer those questions differently. The local calendar adds another distinction between who can join and who can attend a particular event.',
        ],
      },
      {
        heading: 'I ride a family member’s motorcycle',
        paragraphs: [
          'Motor Maids started in 1940 with 51 charter members. Its application is more specific than the short history on its About page. It asks for a valid license with a motorcycle endorsement and allows a woman to ride her own motorcycle or one owned by an immediate family member.',
          'A shared address alone leaves a question unanswered. Before sending money, ask the membership secretary whether your relationship to the bike’s owner qualifies. The first year costs $60 by mailed check or $62.75 by online card payment, including the processing fee.',
          'Ask which district covers your area and whether a guest can attend a gathering before applying. If you always travel as a passenger, the next organization offers a different option.',
        ],
        references: [
          { title: 'Motor Maids history', url: 'https://www.motormaidsinc.org/about/' },
          { title: 'Application and first-year fees', url: 'https://www.motormaidsinc.org/join-today/' },
        ],
      },
      {
        heading: 'I ride pillion or use a scooter',
        paragraphs: [
          'Women On Wheels began in 1982. It explicitly welcomes women who ride as passengers, people new to motorcycling, and riders on scooters as well as motorcycles. Its family options include support membership for partners and membership for children.',
          'At current US rates, $70 buys either one annual membership with a printed magazine or a $45 membership with an online magazine plus a $25 support membership for a spouse or partner. A child under 16 can join for $10. Confirm separately which activities your guests can attend.',
          'For a scooter outing, ask about freeway segments and the longest stretch between fuel stops. For two people on a motorcycle, ask whether to register twice or list the passenger on the rider’s entry.',
        ],
        references: [
          { title: 'Women On Wheels membership options', url: 'https://womenonwheels.org/about/' },
          { title: 'Women On Wheels annual dues and family rates', url: 'https://womenonwheels.org/join-today/' },
          { title: 'Current chapter locator', url: 'https://womenonwheels.org/chapters/' },
          { title: 'Browse Women On Wheels chapter listings', url: '/chapters/wow' },
        ],
      },
      {
        heading: 'My riding partner wants to come, too',
        paragraphs: [
          'Warrior Angel Riders in Tacoma describes its riding community as a group for women. Its 2026 Washington challenge was open to all genders and affiliations. Riders visited destinations on their own schedules from March 20 through September 30. That edition has ended.',
          'A self-guided challenge can work well for two people on different schedules. If you want riding partners, ask whether anyone is organizing a group departure. If you want to enter together, check the rules for this year’s event before paying either entry fee.',
        ],
        references: [
          { title: 'Warrior Angel Riders in Tacoma', url: '/clubs/warrior-angel-riders-renton-wa' },
          { title: '2026 challenge rules and dates', url: 'https://www.warchallengeride.com/' },
        ],
      },
      {
        heading: 'What would make the first outing work?',
        list: [
          'For a first group ride, ask who briefs new riders, where the group regroups and whether you can finish at the lunch stop.',
          'For a meeting, ask whether it is a business session, a guest social or both. Get the arrival time for visitors.',
          'For a longer trip, ask about deposits and room sharing before committing to the whole weekend.',
          'For a family outing, check passenger registration and age restrictions with the host of that specific event.',
        ],
        references: [
          { title: 'Find clubs with public meeting or social information', url: '/search?guest=meeting' },
          { title: 'Check a guest ride invitation', url: '/guides/can-i-ride-as-a-guest' },
        ],
      },
    ],
  },
  {
    slug: 'charity-rides-and-poker-runs',
    title: 'Charity Rides and Poker Runs: Before You Register',
    shortTitle: 'Charity Rides',
    description: 'Read a benefit flyer, check what reaches the beneficiary, plan who can ride and compare state restrictions on poker runs.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 3,
    sections: [
      {
        paragraphs: [
          'Imagine a flyer that says “$25 per bike, food at noon, proceeds to the rescue squad.” A rider with a passenger has three questions before leaving home. Does the fee cover two people? Does the group leave before lunch? How much of that $25 reaches the rescue squad?',
          'Start with the host’s dated announcement. Write down the event contact and the beneficiary as separate entries. If the club is collecting money for another organization, look for the same event on that organization’s calendar or confirm it with the beneficiary.',
        ],
      },
      {
        heading: 'Build a timeline from the flyer',
        paragraphs: [
          'Registration, the briefing, departure and the last return time are different deadlines. A ride with a fixed group start may turn away a late arrival. A self-guided ride may let you start over a longer window, with an earlier-than-expected cutoff at the last stop.',
          'For example, a 10 a.m. departure and 1 p.m. return give you three hours. Subtract two 20-minute stops and 15 minutes to refuel. That leaves two hours and five minutes for riding, detours and any delays. Ask about a shorter route if the plan looks tight. Never try to recover lost time by speeding.',
        ],
        list: [
          'Confirm passenger charges, minimum age, waivers and whether food is included.',
          'Ask whether there is a group briefing, a marked route or a downloadable route sheet. Check the longest distance without fuel.',
          'Save a phone number for cancellations or a breakdown. Ask how to check out if you leave early.',
          'Check where a non-riding friend can help, whether the finish is open to the public and who can accept a separate donation.',
        ],
        references: [
          { title: 'Plan a group ride and an early exit', url: '/guides/group-riding-safety' },
        ],
      },
      {
        heading: 'Why the state matters for poker runs',
        paragraphs: [
          'A poker run can use a hand of cards accumulated at stops to determine who receives a prize. The charitable purpose alone tells you very little about whether that activity is allowed.',
          'Wisconsin’s Department of Administration lists traditional poker runs as illegal gambling. Washington has a specific rule for a licensed raffle operator using a poker run as an alternative drawing format. That rule applies within Washington’s licensing system. It gives no general permission to run a fundraiser across state lines.',
          'Before advertising or collecting money, ask the appropriate state regulator about the exact format, eligibility and licensing. For an unresolved question, pause the prize activity. Riders can ask whether there is a separate ride or a way to support the beneficiary directly.',
        ],
        references: [
          { title: 'Wisconsin Department of Administration raffle questions', url: 'https://doa.wi.gov/Pages/LicensesHearings/Common-Questions-Regarding-Raffles.aspx' },
          { title: 'Washington rule on alternative drawing formats', url: 'https://app.leg.wa.gov/wac/default.aspx?cite=230-11-055' },
        ],
      },
      {
        heading: 'Follow the money from entry to handoff',
        paragraphs: [
          'If 40 bikes each pay $25, the club collects $1,000. With $275 spent from that pool on the venue, food and supplies, $725 remains. That works out to $18.13 per bike after rounding. A sponsor covering those expenses separately would change the result. Ask whether the flyer promises a fixed amount per entry, gross receipts or what remains after costs.',
          'A useful follow-up from the host gives the amount collected, costs, transfer date and beneficiary acknowledgment. Ask for an itemized receipt if part of the payment buys lunch or a shirt. IRS Publication 526 excludes raffle tickets and payments to play games of chance from charitable deductions. Check separate gifts against the recipient’s status and current IRS guidance.',
        ],
        references: [
          { title: 'IRS Publication 526 on charitable contributions', url: 'https://www.irs.gov/publications/p526' },
          { title: 'IRS Tax Exempt Organization Search', url: 'https://www.irs.gov/charities-non-profits/tax-exempt-organization-search' },
        ],
      },
      {
        heading: 'A question to send the organizer',
        paragraphs: [
          '“Two of us would like to come on one motorcycle. Is the fee per bike or per person, what time do we need to be at the start, and can we attend lunch if the ride is canceled? We’d also like the link for a direct gift to the rescue squad.”',
        ],
      },
    ],
  },
  {
    slug: 'best-motorcycle-roads-in-the-us',
    title: 'Planning a Motorcycle Route on Four Scenic US Roads',
    shortTitle: 'Scenic Roads',
    description: 'Check Blue Ridge Parkway mileposts, Glacier motor access, two Texas River Roads and Arizona’s Oak Creek detour before a club ride.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 4,
    sections: [
      {
        paragraphs: [
          'A road name in a group text can leave a lot undecided. Which entrance? Is the whole road open to motor vehicles? Do the start and finish have fuel? These four route checks catch different planning mistakes. Use the linked road reports again on departure day.',
        ],
      },
      {
        heading: 'Blue Ridge Parkway, North Carolina · Check the entire milepost range',
        paragraphs: [
          'Suppose a ride joins the Parkway at NC 16, milepost 261.2, and exits at US 321, milepost 291.8. The Parkway portion measures 30.6 miles in one direction, or 61.2 miles if you return the same way. Your total also includes the approach, fuel detours and the trip home.',
          'Read each row of the National Park Service closure table overlapping 261.2 through 291.8. A gate near one end can make both meeting points reachable by other roads while cutting the planned ride in two. Write down a fallback route before starting. There are no gas stations on the Parkway itself.',
          'The park recommends single file for motorcycles on these winding roads. Choose legal pullouts large enough for the group and give each rider the milepost of the next stop.',
        ],
        references: [
          { title: 'Parkway access points and fuel planning', url: 'https://www.nps.gov/blri/planyourvisit/auto-touring.htm' },
          { title: 'NPS closures by milepost', url: 'https://www.nps.gov/blri/planyourvisit/roadclosures.htm' },
          { title: 'Parkway motorcycle guidance', url: 'https://www.nps.gov/blri/planyourvisit/motorcycle-safety.htm' },
        ],
      },
      {
        heading: 'Going-to-the-Sun Road, Montana · Check which vehicles can pass',
        paragraphs: [
          'Glacier National Park distinguishes access for hikers and bicyclists from motor vehicle access. A hiker or cyclist reaching a landmark in a recent photo tells you little about how far a motorcycle can travel. Check both entrances and the entire route before committing to lodging on the other side.',
          'The park estimates roughly two hours to travel the full 50 miles without stopping. If you return the same way, budget roughly four hours of riding before overlooks, lunch, entrance queues or traffic. A group leaving at 10 a.m. and aiming to finish by 3 p.m. has about an hour for all those extras. Check the park’s current entry arrangements and agree on a turnaround time.',
        ],
        references: [
          { title: 'Glacier road access and closures', url: 'https://www.nps.gov/glac/planyourvisit/directions.htm' },
          { title: 'Going-to-the-Sun distance and travel time', url: 'https://www.nps.gov/glac/planyourvisit/gtsrinfo.htm' },
        ],
      },
      {
        heading: 'Big Bend, Texas · Two different River Roads',
        paragraphs: [
          'For a ride along the Rio Grande in Big Bend Ranch State Park, send the highway number FM 170 and the state park map. Check that everyone’s device draws the same road.',
          'Big Bend National Park has its own 51-mile River Road. The National Park Service describes desert washes, rough surfaces and a high-clearance four-wheel-drive vehicle requirement. Leave that road off the motorcycle itinerary. If a route download includes it, correct the route and send a new copy to every rider.',
        ],
        references: [
          { title: 'Texas Parks and Wildlife map showing FM 170', url: 'https://tpwd.texas.gov/state-parks/big-bend-ranch/map' },
          { title: 'National park River Road vehicle limits', url: 'https://www.nps.gov/bibe/planyourvisit/river-road.htm' },
        ],
      },
      {
        heading: 'Oak Creek Canyon, Arizona · Confirm the through route',
        paragraphs: [
          'In a December 22, 2026 update, Arizona DOT reported a flood closure on SR 89A from Pine Flat Campground to Oak Creek Vista. It directed Sedona–Flagstaff traffic to SR 179 and Interstate 17, with repairs expected to extend through much of 2027. Check AZ511 for changes before heading out.',
          'The detour uses an interstate. If a rider planned a trip without freeway segments, revisit the destination before the group leaves. A repair estimate is no guarantee of a reopening date.',
        ],
        references: [
          { title: 'ADOT flood repair and alternate route bulletin', url: 'https://azdot.gov/news/reconstruction-damaged-sections-sr-89a-set-begin-january' },
          { title: 'AZ511 current restrictions', url: 'https://az511.gov/' },
        ],
      },
      {
        heading: 'Riding them with a club',
        paragraphs: [
          'Put the ride date, entrance, exit, fuel plan, meeting time, turnaround time and alternate route on one page. Ask a second rider to open the route on their own phone and read the road numbers back to you. Fix a mismatch before distributing the link.',
          'At the briefing, confirm who has the shortest fuel range, how to leave the ride early and where to regroup. Check each rider’s gear for the temperatures and weather expected at elevation as well as at the departure point.',
        ],
        references: [
          { title: 'Use the pre-ride briefing checklist', url: '/guides/group-riding-safety' },
          { title: 'Find clubs with public guest road rides', url: '/search?guest=road' },
        ],
      },
    ],
  },
  {
    slug: 'motorcycle-club-glossary',
    title: 'Motorcycle Club Glossary: Terms You Will Hear',
    shortTitle: 'Club Glossary',
    description:
      'Plain definitions of the words used in and around motorcycle clubs, from cut and colors to church, run, sweep, nomad, and COC.',
    published: '2026-10-15',
    updated: '2026-12-29',
    readingMinutes: 4,
    sources: [
      { title: 'How Blue Knights handles membership', url: 'https://bki.blueknights.org/about.php' },
      { title: 'Women On Wheels support membership', url: 'https://womenonwheels.org/join-today/' },
      { title: 'AMA: Start a Motorcycle Club and bylaw templates', url: 'https://americanmotorcyclist.com/organizers/charter-your-organization-getting-started/start-a-motorcycle-club/' },
      { title: 'CVMA: Mission and membership categories', url: 'https://www.combatvet.us/' },
      { title: 'Motorcycle Safety Foundation: Guide to Group Riding', url: 'https://msf-usa.org/documents/library/group-riding/' },
    ],
    sections: [
      {
        paragraphs: [
          'These terms appear in motorcycle-club conversations, bylaws, ride briefings, and public listings. Meanings and practices vary by organization. Use this glossary as a starting point for questions rather than proof of a club\'s membership rules, conduct, or legal status. The references below explain specific charter, association, and group-riding practices; they are not a universal code of club culture.',
        ],
      },
      {
        heading: 'People and membership',
        list: [
          'A member has been admitted under a club’s own rules. Some groups use full patch or patch holder for members entitled to wear the complete insignia.',
          'Prospect, probate, or probationary: a rider in the probationary period before the vote.',
          'Hang-around: a rider invited to attend open events before prospecting.',
          'Sponsor: the full member who vouches for a prospect and guides them through the process.',
          'Supporter can be a formal membership. CVMA specifies noncombat military service for this category. Women On Wheels offers a support membership for a spouse or partner.',
          'An auxiliary or associate is a membership category with its own privileges. CVMA includes spouses of full or supporter members in its auxiliary. Ask separately about riding and voting.',
          'Nomad: a member not attached to a specific chapter, usually by seniority or role.',
          'Independent: a rider who belongs to no club. Not an insult.',
          'Citizen: a non-rider, in the usage of some traditional clubs.',
        ],
      },
      {
        heading: 'Officers',
        list: [
          'President, vice president, secretary, treasurer: the executive officers of a chapter.',
          'Sergeant at arms: keeps order and holds club property.',
          'Road captain: plans and leads rides.',
          'Enforcer: enforces club rules, in clubs that use the position.',
          'Tail gunner or sweep: rides last in the pack.',
          'Chaplain: leads prayers and handles funerals and crises, common in veteran and ministry clubs.',
        ],
      },
      {
        heading: 'Insignia',
        list: [
          'Cut, colors, or vest: the sleeveless vest or jacket that carries the patches.',
          'Patch: any sewn insignia; "the patch" means the club\'s main emblem.',
          'Rocker: a curved patch above or below the center patch carrying the club name or territory.',
          'Three-piece patch: top rocker, center patch, bottom rocker. One-piece and two-piece patches are the alternatives.',
          'An MC tab or cube carries the initials for motorcycle club. The organization can explain its own insignia.',
          'Side rocker or tab: a small patch denoting office, chapter, years, or honors.',
          'Memorial patch: worn for a deceased member.',
          'A support patch expresses support. It tells you little about voting rights or eligibility for rides.',
          '1% or 1%er: a diamond symbol used by some clubs as part of an outlaw-club identity. It does not by itself establish conduct, legal status, or whether visitors are welcome.',
          'Property patch: a patch some traditional clubs issue to partners of members. Many clubs do not use it.',
        ],
      },
      {
        heading: 'Organizations',
        list: [
          'MC stands for motorcycle club. Check the admission process because some clubs, including Blue Knights, have no prospect period.',
          'RC stands for riding club. A guest ride may have a limit or a registration requirement.',
          'MM: motorcycle ministry, a faith-based club.',
          'LEMC: law enforcement motorcycle club.',
          'Mother chapter: the founding or governing chapter of a multi-chapter club.',
          'National: the governing body of a multi-chapter club.',
          'COC or confederation of clubs: a regional council where clubs coordinate and settle protocol.',
          'AMA: the American Motorcyclist Association, which charters clubs and sanctions events.',
          'ABATE: a state-level motorcyclists\' rights organization; the letters stand for different phrases in different states.',
          'H.O.G.: the Harley Owners Group, the manufacturer-sponsored brand club.',
        ],
      },
      {
        heading: 'Activities',
        list: [
          'Church: the regular members\' meeting of a traditional MC.',
          'Run: an organized ride, especially a multi-day one. A mandatory run is one all members must attend.',
          'A poker run uses cards drawn along a route to determine a result. State rules can restrict or prohibit this format.',
          'Pack: the group riding in formation.',
          'In a staggered formation riders alternate lane positions. Curves, poor visibility and other conditions may call for single file.',
          'Blessing of the bikes: a season-opening event, usually in spring, often at a church.',
          'Toy run: a holiday charity ride collecting toys for children.',
          'A bike night is a gathering of motorcyclists. Check whether the venue welcomes visitors and whether a ride is part of the schedule.',
          'Rally: a large multi-day event drawing riders from many clubs.',
          'Flag line: a row of riders holding flags at a funeral or ceremony.',
        ],
      },
      {
        heading: 'Standing',
        list: [
          'Good standing: a current member in compliance with the bylaws, or a former member who left properly.',
          'Bad standing: a member expelled or who left owing money or in a dispute.',
          'Out: no longer a member. "Out in good standing" and "out bad" are the two common forms.',
          'Pulled patch: colors taken back by the club as discipline or on expulsion.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-verify-a-motorcycle-club',
    title: 'How to Verify a Club Is Legitimate and Active Before You Reach Out',
    shortTitle: 'Verifying a Club',
    description:
      'A short research routine for checking that a club still exists, is what it says it is, and is one you want to contact, using public records and a little observation.',
    published: '2026-10-15',
    updated: '2026-11-01',
    readingMinutes: 4,
    sources: [
      { title: 'IRS: Tax Exempt Organization Search', url: 'https://www.irs.gov/charities-non-profits/tax-exempt-organization-search' },
      { title: 'AMA: Charter types and event insurance access', url: 'https://americanmotorcyclist.com/organizers/charter-your-organization-getting-started/which-charter-is-right-for-me/' },
      { title: 'CVMA: Mission and membership categories', url: 'https://www.combatvet.us/' },
    ],
    sections: [
      {
        paragraphs: [
          'Directories, this one included, carry listings for clubs that have merged, gone dormant, or changed character since the listing was created. Before you ride across the state to a meeting, spend thirty minutes confirming that the club is active and is what you expect. The routine below uses only public information.',
        ],
      },
      {
        heading: 'Check for recent activity',
        paragraphs: [
          'Read the club\'s official website, calendar, and public social pages for recent notices and a current contact. An old post or unavailable website is a reason to investigate, not proof that the group has closed. Compare the name, chapter, address, and contact details across official sources. If the only information available is a directory listing, treat activity and membership availability as unverified.',
        ],
      },
      {
        heading: 'Look it up in public registries',
        paragraphs: [
          'If a club says it is incorporated, check the relevant state business registry using its legal name. If it claims federal tax exemption or accepts deductible charitable gifts, use the IRS Tax Exempt Organization Search and examine the applicable status and filings. Informal groups may not appear in those records, and a registration is not an endorsement or proof of recent riding activity. The AMA also provides information about its chartered organizations and different charter types.',
        ],
      },
      {
        heading: 'Understand which kind of club it is',
        paragraphs: [
          'Treat the directory category, name, and photographs as starting points. Read the organization\'s own description and membership rules. A patch layout does not reliably establish eligibility, safety, conduct, or an invitation to visit. For example, CVMA explicitly calls itself an association, uses a one-piece patch, and distinguishes several membership categories. Confirm the specific chapter rather than inferring its rules from appearance.',
        ],
      },
      {
        heading: 'Ask around',
        paragraphs: [
          'Independent motorcycle shops, dealership event coordinators, and the organizers of local charity rides know which clubs are active, which are welcoming, and which have a reputation. Ask open questions. "What can you tell me about this club?" gets a better answer than "Is this club any good?" Members of other clubs will also talk about neighboring clubs if you ask respectfully at a public event.',
        ],
      },
      {
        heading: 'Go see for yourself',
        paragraphs: [
          'If the organizer confirms that an event is open to you, a visit can add context to the public record. Observe how guests are treated and ask about the activities and expectations that matter to you. One event is a limited observation, not proof of the club\'s overall conduct or a guarantee about later rides. Confirm a meeting or guest invitation before traveling.',
        ],
      },
      {
        heading: 'Reasons to pause and ask for clarification',
        list: [
          'Only a directory listing is available, so identity, activity, and a suitable contact remain unconfirmed.',
          'A registry result conflicts with the organization\'s current claim. Confirm the legal entity and ask about the discrepancy before relying on that claim.',
          'Members who will not say what the club does or what membership involves.',
          'Pressure to pay money before you have attended anything.',
          'Public posts that threaten other clubs or boast about confrontations.',
        ],
      },
      {
        heading: 'Keep a verification record, not a legitimacy score',
        paragraphs: [
          'Copy the fields below for each listing you investigate. Separate what a source actually establishes from what remains unknown. Multiple matching pages may repeat the same old information; a registry entry, patch, or recent event photo alone cannot establish safety, character, current activity, or an invitation to join.',
        ],
        list: [
          'Identity checked: Exact name, chapter, city, official URL, and how you distinguished it from similarly named groups: ____.',
          'Claim checked: The specific question, such as a meeting date, current contact, or a claimed tax status: ____.',
          'Evidence: Source URL or public contact channel, date checked, and the limited fact it supports: ____. Record what was said without treating it as an endorsement.',
          'Gaps and conflicts: Details that disagree, pages that could not be reached, and facts still not confirmed: ____. A failed page fetch is not proof of closure.',
          'Next step: Who can clarify the unresolved question? What confirmation is needed before traveling, applying, or paying? ____.',
          'Decision for now: Ready to ask a specific question, waiting for confirmation, or choosing not to proceed: ____. This records your next action, not a certified status for the organization.',
        ],
      },
      {
        heading: 'Help us keep the directory accurate',
        paragraphs: [
          'If you find that a listing on this site is out of date, use the contact page to tell us. Listings are compiled from public sources and club submissions, and corrections from riders and club officers are how it improves.',
        ],
      },
    ],
  },
  {
    slug: 'can-i-ride-as-a-guest',
    title: 'Can I ride as a guest if the meeting is public?',
    shortTitle: 'Can I ride as a guest?',
    description: 'Read a club calendar, distinguish a social invitation from permission to ride, and send a useful first message. Check a breakfast ride, a race waiver and access to private trails.',
    published: '2026-12-12',
    updated: '2026-12-29',
    readingMinutes: 4,
    sections: [
      {
        paragraphs: [
          'Treat the meeting and the ride as two separate decisions. You might have enough information to join the group for coffee and still need an answer about the ride. Before you pack, find the sentence that tells you who may attend each part.',
          'Start with the dated entry on the club’s own calendar. Read the year, town and event title together. A search result for a monthly ride can land on last year’s sign-up page. If you see only a past date, ask for the next one.',
        ],
      },
      {
        heading: '“Stop by” can be enough for breakfast',
        paragraphs: [
          'Rose City Motorcycle Club invites visitors to its third-Saturday social. The calendar lists the venue and time, and describes a possible ride afterward if the weather cooperates. A good first plan is to come for the meal. Ask the organizer whether a first-time guest can join the group afterward and where the ride ends.',
          'If you can spare just the morning, find out whether you can leave at the first stop. That answer matters more than the distance on the flyer when you need to get home by noon.',
        ],
        references: [
          { title: 'Rose City meeting FAQ', url: 'https://www.rosecitymotorcycleclub.org/about2' },
          { title: 'Rose City calendar', url: 'https://www.rosecitymotorcycleclub.org/events2' },
        ],
      },
      {
        heading: 'An invitation and a reservation can both matter',
        paragraphs: [
          'Border Riders asks prospective guests to seek an invitation from a member. Its weekend rides and campouts also require registration. If a friend invites you, ask for the registration link and check whether your passenger needs a separate place.',
          'The club specifies a motorcycle capable of freeway speeds. Describe your bike and your comfortable cruising range when you ask about the route. A machine that can keep up on the highway might still need fuel sooner than the planned stop.',
        ],
        references: [
          { title: 'Border Riders guest invitations', url: 'https://www.borderriders.com/' },
          { title: 'Weekend registration and bike requirements', url: 'https://www.borderriders.com/what-we-do' },
        ],
      },
      {
        heading: 'Resolve conflicting directions before leaving',
        paragraphs: [
          'Lobos lists the same Thursday meeting time in Clackamas on two pages, but the street numbers differ. Send the two links and ask which entrance to use. Save the reply with the date. A map pin alone cannot resolve the discrepancy.',
          'A mailing city can also be miles from the ride. The Motorcycle Riders Association lists Medford for correspondence and describes staging areas near Jacksonville for Johns Peak. Ask which staging area the group will use and read the current property notices before loading a trailer.',
        ],
        references: [
          { title: 'Lobos meeting details', url: 'https://www.lobosmc.com/' },
          { title: 'Lobos visitor directions', url: 'https://www.lobosmc.com/getinvolved' },
          { title: 'MRA contact page', url: 'https://motorcycleridersassociation.org/Contact' },
          { title: 'Johns Peak staging areas', url: 'https://motorcycleridersassociation.org/mra-property' },
          { title: 'Current property notices', url: 'https://motorcycleridersassociation.org/notices' },
        ],
      },
      {
        heading: 'If the club ran a race there, can I ride the course later?',
        paragraphs: [
          'On Oregon’s John’s Peak, the Motorcycle Riders Association distinguishes two staging areas. Pair A Dice is day use only. At Lily Prairie, OHV users can camp on a first-come basis. The site has no water. A friend sharing a track from one of those sites may have different overnight plans from yours.',
          'Check the trail map and the association’s notices together. The road beyond the green gate below the radar tower leads onto private property. Stay out even if your GPS draws a loop there. Review seasonal fire restrictions, required equipment, tags and closures for your date before unloading.',
        ],
        references: [
          { title: 'MRA staging areas and trail map', url: 'https://motorcycleridersassociation.org/mra-property' },
          { title: 'MRA private roads, camping and fire restrictions', url: 'https://motorcycleridersassociation.org/notices' },
        ],
      },
      {
        heading: 'Read the entry rules again, even at a familiar venue',
        paragraphs: [
          'At Springfield Motorcycle Club, a rider comparing two 2026 trials would have needed two different checklists. June’s championship round required both AMA and New England Trials Association membership, with a day pass available for the latter. The November memorial trial required neither membership. Everyone entering the property still had to sign a waiver. Youth riders also needed a separate AMA waiver signed by both parents or a legal guardian, plus a guardian escort throughout the event.',
          'Tell the organizer whether you plan to ride, help at a section or watch. Ask what each person in your party needs to bring. A rider’s registration may leave a spectator’s paperwork unresolved.',
        ],
        references: [
          { title: 'Springfield’s championship round', url: 'https://springfieldmotorcycleclub.wordpress.com/' },
          { title: 'New England Trials Association memorial event', url: 'https://newenglandtrials.com/11-1-2026-bertrand-family-fun-trial/' },
        ],
      },
      {
        heading: 'Send one message the organizer can answer',
        paragraphs: [
          '“Hi, I’m interested in the [date] social in [town]. Can I attend as a first-time guest and join the ride afterward? I ride a [bike] and usually refuel after [miles]. Do I need an invitation, registration or waiver? Where and when is the rider briefing, and where will you post a cancellation?”',
          'Use the official contact or joining page on the profile. Leave personal documents out of a first inquiry. If you only receive a welcome to the social, plan for the social. If access is still unclear, wait for a reply before heading to a private address or trail.',
        ],
        references: [{ title: 'Compare the Oregon clubs in this guide', url: '/state/or' }],
      },
    ],
  },
];

const bayAreaGuide: Guide = {
  slug: 'motorcycle-clubs-san-francisco-bay-area',
  marketId: 'sf-bay-area',
  title: 'Motorcycle Clubs in the San Francisco Bay Area',
  shortTitle: 'Bay Area Club Guide',
  description: 'Compare published riding activities, membership requirements and visiting arrangements for selected Bay Area motorcycle clubs, with official sources.',
  published: '2026-11-01', updated: '2026-12-29', readingMinutes: 3,
  sources: [
    { title: 'San Francisco Motorcycle Club: Membership and visiting FAQ', url: 'https://www.sf-mc.org/faq' },
    { title: 'Oakland Motorcycle Club: About the club', url: 'https://oaklandmc.org/about' },
    { title: 'Oakland Motorcycle Club: Schedule a visit', url: 'https://oaklandmc.org/schedule-a-visit' },
    { title: 'San Jose Dons meeting and dinner ride schedule', url: 'https://www.sanjosedonsmc.com/' },
    { title: 'San Jose Dons: Membership and guest FAQ', url: 'https://www.sanjosedonsmc.com/about-1' },
    { title: 'Ghostriders MC: Club and meeting information', url: 'https://www.ghostridersmc.net/' },
    { title: 'Ghostriders MC: Membership', url: 'https://www.ghostridersmc.net/membership' },
    { title: 'Timekeepers MC: Club and meeting information', url: 'https://timekeepersmc.com/' },
    { title: 'Timekeepers MC: Contact', url: 'https://timekeepersmc.com/contact/' },
    { title: 'Rip City Riders California: Club and mission', url: 'https://ripcityriders.org/rcr/' },
    { title: 'Rip City Riders California: Contact and clubhouse', url: 'https://ripcityriders.org/contact/' },
    { title: 'North Bay Motorcycle Club: Clubhouse and contact', url: 'https://northbaymc.org/the-clubhouse/' },
    { title: 'Marin County Motorcycle Association: Membership and waitlist', url: 'https://mcmadirt.com/become-a-member' },
  ],
  sections: [
    { paragraphs: [
      'A rider free on Wednesday nights can meet three very different groups in the Bay Area. The week of the month determines whether that evening involves a clubhouse visit, an enduro discussion over pizza or a dinner ride. A Thursday shift can rule out some meetings without ruling out the club’s weekend rides.',
    ] },
    { heading: 'One Campbell venue, two clubs', paragraphs: [
      'Two off-road groups list Mountain Mike’s Pizza at 301 E. Hamilton Avenue in Campbell. Ghostriders MC explicitly invites visitors to stop by at 6:30 p.m. on the third Thursday. Timekeepers MC meets at 7:30 p.m. on the second Wednesday. Members often arrive at 7 for conversation. Ask Timekeepers about joining that discussion as a guest.',
      'A saved restaurant pin will work for either meeting. Put the name of the club and the weekday in your calendar too. If you want a dirt ride, ask which event welcomes newcomers and what a first-time entrant needs to bring.',
    ], references: [
      { title: 'Compare Ghostriders and Timekeepers side by side', url: '/compare?club=ghostriders-mc-san-jose-ca&club=timekeepers-motorcycle-club-san-jose-ca' },
    ] },
    { heading: 'Plan a Wednesday visit', paragraphs: [
      'Oakland Motorcycle Club opens its doors at 7 p.m. on Wednesdays. The meeting starts at 8. Use its signup calendar to choose a date and spend the first hour asking members about street, adventure and dirt rides.',
      'At San Jose Dons, business starts at 7:30 p.m. on the first and third Wednesdays. On the last Wednesday of the month the group leaves for dinner at 6:30 p.m. Showing up at the meeting time then would put you an hour behind the ride. Confirm the departure and take the bike you plan to use on a freeway.',
      'If Thursday works better, San Francisco Motorcycle Club holds its business meeting at 8:30 p.m. A rider who works every Thursday can join an outing first. Ask about attendance before applying, since the club counts meetings and rides separately.',
    ] },
    { heading: 'Compare membership commitments before applying', paragraphs: [
      'San Francisco Motorcycle Club and San Jose Dons publish sponsorship and prospecting steps. The Dons FAQ also names a motorcycle license, insurance and AMA membership among its requirements. Ghostriders describes meeting attendance and working its annual race as part of full membership. These are different commitments, so ask which current rules apply to you rather than treating a club name or patch as an application checklist.',
      'Marin County Motorcycle Association describes a waitlist application at a general meeting with sponsorship from a current member in good standing. Its five-to-six-year wait estimate is explicitly dated April 2025. Ask the club about the current wait rather than assuming that older estimate describes a new application.',
      'A missing requirement in the comparison means it was not published in the sources reviewed. It does not mean membership is open to everyone, dues are zero, or the club is accepting applications. Use the official joining or contact route on each profile to ask a specific question.',
    ] },
    { heading: 'Distinguish an invitation from a public address', paragraphs: [
      'Oakland Motorcycle Club offers a visitor-signup calendar for meetings. San Francisco Motorcycle Club publishes visiting information in its FAQ. San Jose Dons generally welcomes guests to its calendar rides and meetings, with current arrangements best checked against club notices. Follow the particular invitation instead of assuming that a published address is permission to arrive at any time.',
      'Rip City Riders California describes both public and private fundraising events and publishes a Petaluma clubhouse contact. Check the event notice or ask the club which activities are open to guests. An event invitation and eligibility for membership answer different questions.',
      'North Bay Motorcycle Club publishes a Fulton clubhouse address and visiting times on its contact page. Confirm the arrangements before going. Marin County Motorcycle Association publishes a Petaluma clubhouse address but states that all events are private; its membership page describes occasional riding events for people on the waitlist. A published address alone is not a drop-in invitation.',
    ] },
    { heading: 'Make a useful first-contact shortlist', paragraphs: [
      'Open the profiles that fit your interests and keep the unanswered questions together. Ask about your preferred riding, guest arrangements, bike eligibility, dues and attendance expectations. If a meeting date matters to your plans, confirm it directly before traveling. The comparison records what sources said when checked; it cannot promise that a schedule or membership policy remains unchanged.',
    ], list: [
      'Which upcoming activity is appropriate for a first-time guest, and what should you do before attending?',
      'What riding experience, motorcycle and documents does that specific activity require?',
      'What recurring time and financial commitments would membership involve?',
    ] },
  ],
};
const floridaGuide: Guide = {
  marketId: 'florida',
  slug: 'florida-motorcycle-clubs-first-ride',
  title: 'Florida Motorcycle Clubs: Where to Take a First Ride',
  shortTitle: 'A First Club Ride in Florida',
  description: 'Compare six Florida clubs by guest access, ride length, bike requirements and meeting place. Find a first ride you can actually attend.',
  published: '2026-11-14', updated: '2026-12-29', readingMinutes: 2,
  sources: [
    { title: 'South Florida Riders Club ride lengths, guest rules and departures', url: 'https://www.meetup.com/south-florida-riders-club/' },
    { title: 'Sand Dollar Motorcycle Club ride policy and calendar', url: 'https://www.sanddollarmc.com/rides-events' },
    { title: 'Sand Dollar membership and motorcycle requirements', url: 'https://www.sanddollarmc.com/about' },
    { title: 'MSF guidelines for group rides', url: 'https://msf-usa.org/documents/library/group-riding/' },
    { title: 'Sand Dollar dues, sponsorship and riding check', url: 'https://www.sanddollarmc.com/constitution-bylaws' },
    { title: 'Daytona 200 meetings, guest rides and socials', url: 'https://www.daytona200mc.com/meetings-and-events.html' },
    { title: 'Central Florida Cruisers clubhouse and meetings', url: 'https://www.centralfloridacruisers.org/' },
    { title: 'Ronin Riding Club motorcycle requirements', url: 'https://www.roninridingclub.org/faqs' },
    { title: 'Ronin Lee County events and chapter contact', url: 'https://www.roninridingclub.org/lee-county-fl' },
    { title: 'Apollo Motorcycle Club meetings and trail work', url: 'https://apollomotorcycleclub.com/about-the-club/' },
  ],
  sections: [
    { paragraphs: ['A Sunday breakfast run in Delray Beach, a potluck in Daytona Beach and a trail-work day near Cocoa each introduce you to a different side of riding in Florida. Pick a starting point by how far you want to ride, whether you want to meet people before riding and what motorcycle you have. The six clubs below publish enough information to plan that first contact.'] },
    { heading: 'Two clubs let you try two rides', paragraphs: [
      'At South Florida Riders Club, the season changes the time commitment. Its May through September breakfast rides run about 50 to 125 miles round trip. From October through April the club describes full-day outings of roughly 250 to 400 miles. The organizer gives a Delray Beach starting point and holds a briefing before departure. Check the distance on the particular ride before offering to bring a passenger.',
      'Sand Dollar in Fort Walton Beach describes day rides of 80 to 180 miles. Most rides are open to guests, with a limit of two visits before joining. Both groups require helmets and a motorcycle endorsement. Sand Dollar also requires riders to keep up at highway speeds and prohibits alcohol until the ride ends. The club aims for six hours’ notice of a weather cancellation. Check again before leaving.',
      'A South Florida map pin can mark the lunch stop. The usual meeting point is the Wawa at Atlantic Avenue and US 441 in Delray Beach. The general briefing time is 8:20 a.m., but the January 3 and 10, 2027 listings show 8:15. Confirm both the time and the starting location in the event text.',
          'Check pace before you RSVP. South Florida’s organizer describes highway speeds above the posted limit. Keep within the law and your own ability. Ask whether there is a slower group or a way to meet at lunch. The MSF advises agreeing on a regrouping plan so no one feels pressed to catch up.',
          'Joining near year-end? South Florida charges $40 per calendar year with no refund or partial-year rate. Sand Dollar charges $35 a year plus a separate initial insignia fee. Its bylaws allow a new applicant to pay $3 per month on a prorated basis. Ask what is due today and when the next full payment comes due.',
    ], references: [
      { title: 'Compare these two guest policies', url: '/compare?club=sand-dollar-mc-inc-fort-walton-beach-fl&club=south-florida-riders-club-boynton-beach-fl' },
    ] },
    { heading: 'Meet the group before committing to a day on the road', paragraphs: [
      'Daytona 200 welcomes prospective members at its business meeting and first-Friday socials. The monthly meeting usually leads into a dinner ride, so you can ask about the route in person. Central Florida Cruisers meets at its Umatilla clubhouse on State Road 19, north of Eustis. Its regular second-Sunday meeting has holiday exceptions. Contact the club before making a special trip.',
      'If charitable work is what draws you, Ronin’s Lee County chapter invites visitors to its events. It welcomes men and women and requires riders to own a motorcycle. Its website lists chapters in several states. Use the Lee County contact form for an event in that area.',
    ] },
    { heading: 'For dirt riding, start with the event organizer', paragraphs: [
      'Apollo’s members meet in Cocoa and help lay out and maintain trails, staff registration and run off-road events. Sharpes is the mailing address. Use the club contact on its About page to ask which event suits your bike and experience. Get the start location from that event’s organizer before you load your trailer.',
    ] },
  ],
};

const northCarolinaGuide: Guide = {
  marketId: 'north-carolina',
  slug: 'north-carolina-motorcycle-clubs-first-visit',
  title: 'North Carolina Motorcycle Clubs: Five Ways to Make a First Visit',
  shortTitle: 'A First Club Visit in North Carolina',
  description: 'Find a meeting open to guests, a trials mentor, a motocross practice contact or a local veterans chapter. Compare the first step for five North Carolina clubs.',
  published: '2026-11-14', updated: '2026-12-29', readingMinutes: 2,
  sources: [
    { title: 'Charlotte Concerned Bikers Association meetings and membership', url: 'https://charlottecba.com/about/' },
    { title: 'Charlotte chapter event calendar', url: 'https://charlottecba.com/events/' },
    { title: 'Carolina Virginia Observed Trials Club mentor program', url: 'https://www.cvotc.com/new-page-1' },
    { title: 'Carolina Virginia Observed Trials Club competition information', url: 'https://www.cvotc.com/the-club' },
    { title: 'Elizabeth City Motocross Club guest privileges and work commitments', url: 'https://ecmx.com/membership' },
    { title: 'Fayetteville Combat Veterans Motorcycle Association application process', url: 'https://www.cvma15-1.net/portal.php' },
    { title: 'Fayetteville chapter membership categories', url: 'https://www.cvma15-1.net/' },
    { title: 'Iron Order Asheville chapter inquiry form', url: 'https://www.iomcasheville.com/contact' },
  ],
  sections: [
    { paragraphs: ['The right first step depends on what you want to do. You can attend a motorcycle-rights meeting without owning a bike, request a mentor for your first observed trial, or apply to a member-run motocross track. A veterans association and a traditional motorcycle club offer different ways to make contact. These five organizations publish their own instructions.'] },
    { heading: 'Attend a meeting or contact the chapter', paragraphs: [
      'The Charlotte chapter of the Concerned Bikers Association invites nonmembers to its business meeting. Its published venue is in Concord. The calendar shows a 7 p.m. meeting on the second Wednesday. Check the dated event listing before traveling, since the officers page gives conflicting weekdays. Riders and non-riders can join, making this a practical first contact for someone interested in advocacy, motorcycle awareness or helping with an event.',
      'In Asheville, Iron Order’s Freak City Crew identifies as a traditional motorcycle club and provides a contact form routed to a local member. If you want an introduction, ask the charter which upcoming occasion is open to visitors. Its public inquiry form gives you a way to ask without assuming a meeting or clubhouse is open.',
    ] },
    { heading: 'Choose between a mentored trial and a motocross track', paragraphs: [
      'Carolina Virginia Observed Trials Club pairs a first-time entrant with an experienced rider for the day. An officer can help arrange the pairing ahead of the event. A mentor can walk you through how scoring works and help you choose a line through a section. Use the individual round’s directions to find the venue. The city on a directory record is a poor substitute for the start location.',
      'Elizabeth City Motocross Club has a fixed sand track and accepts applicants at the registration tent on race or practice days. Members can bring two guests on non-race days. Someone hoping to practice as a guest should arrange that visit with a member first. If you plan to join, budget time to help at a work party for each event and to assist on race weekends.',
    ] },
    { heading: 'Check the Fayetteville chapter’s application sequence', paragraphs: [
      'Combat Veterans Motorcycle Association Chapter 15-1 distinguishes full membership for verified combat veterans from supporter membership for veterans with noncombat service. Its local process starts with a bike inspection and a mentor. The chapter encourages applicants to attend three events, including two chapter meetings, before submitting paperwork. Use the new-member portal to find the chapter secretary and check which category and steps apply to you.',
    ] },
  ],
};

const regionalGuides = [bayAreaGuide, floridaGuide, northCarolinaGuide];
for (const guide of [...standardGuides, ...regionalGuides]) {
  guide.readingMinutes = Math.max(1, Math.ceil(guideWordCount(guide) / 200));
}

export function selectPublishedGuides(standard: Guide[], candidates: Guide[], isEligible: (marketId: string) => boolean): Guide[] {
  return [...standard, ...candidates.filter(guide => guide.marketId && isEligible(guide.marketId))];
}

export const guides: Guide[] = selectPublishedGuides(standardGuides, regionalGuides, id => getMarketGuideGate(getMarketClubs(id)).eligible);

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

export function guideWordCount(guide: Guide): number {
  return guide.sections.reduce((n, s) => {
    const text = [...(s.paragraphs || []), ...(s.list || [])].join(' ');
    return n + text.split(/\s+/).filter(Boolean).length;
  }, 0);
}
