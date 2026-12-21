import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ConsentHead from "@/app/ConsentHead";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { DirectoryAnalytics } from "@/components/DirectoryAnalytics";
import { SITE_NAME, SITE_DESCRIPTION, SITE_URL, SITE_TAGLINE } from "@/lib/utils";

// Keep the first painted typeface if fonts arrive late. A mid-read swap
// rewraps the navigation and the visitor instructions on narrow screens.
// Let the blocking stylesheet load before fetching fonts on a cold visit.
const inter = localFont({
  src: './fonts/Inter-Latin.woff2',
  weight: '100 900',
  display: 'optional',
  preload: false,
  adjustFontFallback: false,
  // Cover the menu and external link glyphs even on a slow first visit.
  fallback: ['InterExtended', 'Arial', 'Segoe UI Symbol', 'Apple Symbols', 'DejaVu Sans', 'sans-serif'],
});
const display = localFont({
  src: './fonts/BarlowCondensed-Bold.woff2',
  weight: '700',
  variable: '--font-heading',
  display: 'optional',
  preload: false,
});
const displayHeavy = localFont({
  src: './fonts/BarlowCondensed-ExtraBold-Latin.woff2',
  preload: false,
  weight: '800',
  variable: '--font-heading-heavy',
  display: 'optional',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} - ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["motorcycle clubs", "MC", "riding clubs", "veteran motorcycle clubs", "motorcycle clubs near me", "USA"],
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  // Index and follow are the defaults. Explicit global grants also end up
  // on Next's noindex error documents, producing conflicting directives.
  robots: {
    googleBot: {
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <ConsentHead />
      <body className={`${inter.className} ${display.variable} ${displayHeavy.variable} bg-white text-gray-900 antialiased`}>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <GoogleAnalytics />
        <DirectoryAnalytics />
        <div className="min-h-screen flex flex-col">
          <Header />
          <main id="main-content" className="flex-grow">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
