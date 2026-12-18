'use client';

import { googleConsentHead } from '@/lib/consent';

// React hoists async scripts before ordinary head children. Put the static
// defaults first, but keep the prop stable across App Router transitions.
// Reassigning head.innerHTML would remove Next's styles and route metadata.
const consent = { __html: googleConsentHead() };

export default function ConsentHead() {
  return <head dangerouslySetInnerHTML={consent} />;
}
