/**
 * Renders the PNG app icons from the SVG seal. Run with `npm run icons` after changing the mark.
 * Needs Playwright (`npm i --no-save playwright && npx playwright install chromium`) and a CJK font.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

// Playwright is deliberately not a project dependency; the generated icons are committed.
const { chromium } = createRequire(import.meta.url)('playwright');

const SEAL = '#cf4630';
const mark = (size, inset) => {
  const r = Math.round(size * 0.22);
  const font = Math.round(size * (inset ? 0.46 : 0.62));
  const y = Math.round(size * (inset ? 0.66 : 0.72));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${inset ? 0 : r}" fill="${SEAL}"/>
  <text x="${size / 2}" y="${y}" font-size="${font}" text-anchor="middle" fill="#fff"
    font-family="'Noto Serif CJK JP','Hiragino Mincho ProN','Yu Mincho',serif" font-weight="700">話</text>
</svg>`;
};

const targets = [
  { file: 'public/icon-192.png', size: 192, inset: false },
  { file: 'public/icon-512.png', size: 512, inset: false },
  // Maskable icons are cropped by the OS, so the glyph sits well inside the safe zone.
  { file: 'public/icon-maskable-512.png', size: 512, inset: true },
  { file: 'public/apple-touch-icon.png', size: 180, inset: true },
];

await mkdir('public', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const t of targets) {
  await page.setViewportSize({ width: t.size, height: t.size });
  await page.setContent(
    `<body style="margin:0;background:transparent">${mark(t.size, t.inset)}</body>`,
  );
  const png = await page.screenshot({ omitBackground: true });
  await writeFile(t.file, png);
  console.log('wrote', t.file);
}
await browser.close();
await writeFile('public/favicon.svg', mark(64, false).replace('width="64" height="64" ', ''));
console.log('wrote public/favicon.svg');
