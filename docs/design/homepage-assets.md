# Homepage assets

The black/silver/orange direction was selected in the design conversation. The approved visual reference is `docs/superpowers/specs/motorcycle-style-reference.png`.

## Photography

All four homepage photographs were generated for this redesign with OpenAI image generation. They are illustrations, not documentary evidence of a listed club or an endorsement by pictured people. The hero and guide section carry that distinction in visible captions. No Google-hosted club photography was added or repurposed.

- `motorcycle-hero.webp`: black motorcycle machinery, workshop gathering; 1536 × 1024, about 126 KiB. Wide desktop crop; center-right subject with dark left space for typography.
- `guide-joining.webp`: helmet and gloves; 800 × 533.
- `guide-clubs.webp`: riders talking outside a workshop; 800 × 533.
- `guide-riding.webp`: riders on a rural road; 800 × 533.

Generated PNG masters remain in the workspace's generated_images folder; web assets are encoded as WebP using Sharp. Guide images lazy-load; the hero has explicit responsive sizing and priority loading.

## Fonts

Barlow Condensed Bold/ExtraBold and Inter Variable are distributed by Google Fonts under the SIL Open Font License. Source: https://github.com/google/fonts/tree/main/ofl/barlowcondensed and https://github.com/google/fonts/tree/main/ofl/inter . License files accompany the fonts in `app/fonts`.

The header uses Barlow Condensed ExtraBold. The 700 weight loads on demand for subheadings. Body text uses a Latin subset of Inter with the optical size and weight axes preserved. Extended Latin, Greek and Cyrillic can still use the full local font. The three source files and their licenses remain in `app/fonts`.

The browser requests fonts as CSS needs them. Preloading both faces competed with the render-blocking stylesheet on a cold mobile visit. Barlow ExtraBold uses a 13 KB Latin subset for the wordmark and display headings. With `font-display: optional`, a slow first visit may keep the fallback typeface until the next navigation. This avoids shifting the menu and rewrapping the profile as a rider reads. To test, delay WOFF2 responses until after first paint. At 320, 360, 390 and 1440 CSS pixels, compare the header height and first heading position before and after releasing the requests. Check that the menu is reachable on narrow screens and that no content overflows.

To regenerate the subsets with FontTools and Brotli from the repository root, run

```sh
pyftsubset app/fonts/Inter-Variable.woff2 --unicodes='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-0301,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+2215,U+2605-2606,U+2713,U+2717,U+FEFF,U+FFFD' --flavor=woff2 --output-file=app/fonts/Inter-Latin.woff2 --name-IDs='*'
pyftsubset app/fonts/BarlowCondensed-ExtraBold.woff2 --unicodes='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-0301,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+2215,U+2605-2606,U+2713,U+2717,U+FEFF,U+FFFD' --flavor=woff2 --output-file=app/fonts/BarlowCondensed-ExtraBold-Latin.woff2 --name-IDs='*' --no-hinting
```
