// Denied defaults are worldwide. The published CMP controls its own audience.
// Google may update only the advertising signals. Keep analytics_storage denied
// unless the CMP supplies a separate analytics decision. Never infer a grant
// from a tag load, an expired timeout or a different purpose's consent.

export function googleConsentDefaults(): string {
  const defaults = {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500,
  };
  return `
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
    if (!window.mcusConsentInitialized) {
      window.gtag('consent', 'default', ${JSON.stringify(defaults)});
      window.mcusConsentInitialized = true;
    }
  `;
}

export function googleAnalyticsInitialization(measurementId: string): string {
  const id = JSON.stringify(measurementId).replace(/</g, '\\u003c');
  return `
    ${googleConsentDefaults()}
    if (!window.mcusAnalyticsInitialized) {
      window.mcusAnalyticsInitialized = true;
      window.gtag('js', new Date());
      if (window.location) {
        window.gtag('set', { page_location: window.location.origin + window.location.pathname,
          page_referrer: document.referrer.split(/[?#]/)[0] });
      }
      window.gtag('config', ${id});
    }
  `;
}

// Static markup only. No publisher IDs, measurement IDs or request input here.
export function googleConsentHead(): string {
  return process.env.NEXT_PUBLIC_ADSENSE_ID || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
    ? `<script id="google-consent-defaults">${googleConsentDefaults()}</script>`
    : '';
}
