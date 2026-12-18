import { track } from '@vercel/analytics';

export function measurementId(): string | undefined {
  const value = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return value && /^G-[A-Z0-9]+$/.test(value) ? value : undefined;
}

// Call only with the allowlisted payloads built by the event helpers.
// An AdSense-only page also defines gtag, even without an Analytics destination.
export function measure(name: string, params: Record<string, string | number>) {
  if (typeof window === 'undefined') return;
  try {
    const { gtag } = window as Window & { gtag?: (...args: unknown[]) => void };
    if (measurementId() && typeof gtag === 'function') {
      gtag('event', name, params);
    } else {
      track(name, params);
    }
  } catch { /* Never interfere with navigation or a worksheet. */ }
}

export function stripParameters(url: string) {
  return url.split(/[?#]/, 1)[0];
}
