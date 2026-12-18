import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

test('CSV conversion and image reset work outside the root and legacy downloads cannot republish photos', t => {
  // Keep the CLI and its relative data paths together in a disposable fixture.
  // The parent supplies the installed sharp package. No network downloads.
  const root = mkdtempSync(join(process.cwd(), '.cli-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'scripts'));
  mkdirSync(join(root, 'data'));
  const run = (name: string) => {
    for (const extension of ['js', 'mjs']) {
      const relative = join('scripts', name + '.' + extension);
      copyFileSync(relative, join(root, relative));
    }
    execFileSync(process.execPath, [join(root, 'scripts', name + '.js')], { cwd: join(root, 'data'), stdio: 'pipe' });
  };
  const read = (file: string) => JSON.parse(readFileSync(join(root, 'data', file + '.json'), 'utf8'));

  writeFileSync(join(root, 'usa_motorcycle_clubs_comprehensive_chapters - Dataset.csv'),
    'name,City,State,place_id,featured_image\n"Fixture, One",Test City,CA,fixture,\n');
  run('convert-csv-to-json');
  assert.equal(read('clubs')[0].slug, 'fixture-one-test-city-ca');
  assert.equal(read('cities')[0].slug, 'test-city');
  assert.equal(read('states')[0].code, 'ca');

  const images = join(root, 'public', 'images', 'clubs');
  mkdirSync(images, { recursive: true });
  writeFileSync(join(images, 'fixture.webp'), Buffer.alloc(2048));
  assert.throws(() => run('download-images'), /downloads are disabled/);
  assert.ok(!read('clubs')[0].featured_image);
  writeFileSync(join(root, 'data', 'clubs.json'), JSON.stringify([{ featured_image: '/images/clubs/fixture.webp' }]));
  run('reset-images');
  assert.equal(read('clubs')[0].featured_image, '');
});
