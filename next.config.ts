import type { NextConfig } from "next";
import { checkClubPhotos } from './scripts/check-club-photos';
import aliases from './data/club-aliases.json';
import { buildAliasRedirects } from './lib/club-aliases';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.usmotorcycleclubs.com').replace(/\/$/, '');
const PRIMARY_HOST = new URL(SITE_URL).host;

// Every other host that resolves to this deployment. Each one 301s to the
// primary host so search engines see a single canonical origin.
const SECONDARY_HOSTS = [
  'usmotorcycleclubs.com',
  'motorcycleclubs.us',
  'www.motorcycleclubs.us',
  'motorcycle-clubs-us.vercel.app',
].filter((host) => host !== PRIMARY_HOST);

checkClubPhotos(process.cwd());

const nextConfig: NextConfig = {
  async redirects() {
    return [...SECONDARY_HOSTS.map((host) => ({
      source: '/:path*',
      has: [{ type: 'host' as const, value: host }],
      destination: `${SITE_URL}/:path*`,
      permanent: true,
    })), ...buildAliasRedirects(aliases)];
  },
};

export default nextConfig;
