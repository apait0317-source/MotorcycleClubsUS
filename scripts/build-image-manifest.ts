// The reviewed records are the manifest. Never infer permission or identity
// from filenames. This command checks them without modifying editorial data.
import { resolve } from 'node:path';
import { checkClubPhotos } from './check-club-photos';

const manifest = checkClubPhotos(resolve(__dirname, '..'));
console.log(`Approved club photos: ${[...manifest.values()].flat().length} for ${manifest.size} clubs`);
