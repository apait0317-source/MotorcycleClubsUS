// Editorial questions only. Never feed unanswered questions into the activity,
// guest or eligibility filters, or count them as checked information.
const questions: Record<string, { riding?: string; joining?: string }> = {
  'midwest-mc-indianapolis-in': {
    riding: 'Will the next rally include a road route or only a gathering at the start?',
    joining: 'Is there a public meeting where I can ask about joining outside the rally?',
  },
  'motorcycle-charity-associates-inc-huntington-beach-ca': {
    joining: 'Can I register for one benefit ride without joining, and does my passenger need a separate ticket?',
  },
  'rip-city-riders-clubhouse-petaluma-ca': {
    joining: 'Can I volunteer for a fundraiser before applying, and who handles membership inquiries?',
  },
  'borinqueneers-mc-motorcycle-club-hartford-ct': {
    riding: 'Which Connecticut rides can I observe before starting probation?',
  },
  'eternal-kings-motorcycle-society-phoenix-az': {
    riding: 'Does the Phoenix event include a group ride or only a show and gathering?',
  },
  'marin-county-motorcycle-association-san-rafael-ca': {
    riding: 'What terrain and skill level should I expect at the next waitlist ride?',
  },
  'patriot-guard-riders-texas-north-dallas-tx': {
    riding: 'Does this mission involve riding in a procession or standing a flag line at one site?',
  },
  'soldiers-of-the-cross-motorcycle-ministry-modesto-ca': {
    riding: 'Is the next ride a local ministry visit or a longer trip, and where are the planned stops?',
  },
};

export function visitorQuestions(slug: string) {
  return Object.hasOwn(questions, slug) ? questions[slug] : undefined;
}
