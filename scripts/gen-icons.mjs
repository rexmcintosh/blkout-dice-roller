// One-shot icon generator. Reads public/icons/icon-source.svg and emits the PNG sizes
// PWA + iOS need.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const svgPath = resolve(root, 'public/icons/icon-source.svg');
const svg = readFileSync(svgPath);

const targets = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-256.png', size: 256 },
  { name: 'icon-384.png', size: 384 },
  { name: 'icon-512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },     // iOS home screen
  { name: 'icon-maskable-512.png', size: 512 },    // maskable variant (uses safe area)
  { name: 'favicon-32.png', size: 32 },
];

for (const { name, size } of targets) {
  const out = await sharp(svg, { density: 384 })
    .resize(size, size, { fit: 'contain', background: { r: 11, g: 11, b: 13, alpha: 1 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
  writeFileSync(resolve(root, 'public/icons', name), out);
  console.log(`wrote public/icons/${name} (${size}x${size})`);
}

// Favicon ICO as a PNG (modern browsers accept PNG-encoded .ico). Keep it simple.
const ico = await sharp(svg, { density: 384 }).resize(32, 32).png().toBuffer();
writeFileSync(resolve(root, 'public/favicon.ico'), ico);
console.log('wrote public/favicon.ico');
