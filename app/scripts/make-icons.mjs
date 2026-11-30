// Generates the app icons (home screen, splash, favicon) from the AFORA monogram.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
const mono = here + '../public/assets/mono-light.png';
const out = here + '../public/icons/';
mkdirSync(out, { recursive: true });
const BG = '#4d2535';
async function icon(file, size, scale) {
  const inner = Math.round(size * scale);
  const glyph = await sharp(mono).resize({ height: inner, kernel: 'lanczos3' }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([{ input: glyph, gravity: 'center' }]).png().toFile(out + file);
}
await icon('icon-192.png', 192, 0.56);
await icon('icon-512.png', 512, 0.56);
await icon('icon-maskable-512.png', 512, 0.44);
await icon('apple-touch-icon.png', 180, 0.56);
console.log('icons written to', out);
