'use client';

import Script from 'next/script';
import { googleAnalyticsInitialization } from '@/lib/consent';
import { measurementId } from '@/lib/measurement';

const GA_MEASUREMENT_ID = measurementId();

export default function GoogleAnalytics() {
  if (!GA_MEASUREMENT_ID) {
    return null;
  }

  return (
    <>
      <Script id="google-analytics" strategy="afterInteractive">
        {googleAnalyticsInitialization(GA_MEASUREMENT_ID)}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
    </>
  );
}
