// Generates a branded QR code poster pointing to the app URL.
// Usage: node scripts/make-qr.mjs <url> <out.png>
import QRCode from 'qrcode';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
const [url, out = 'afora-qr.png'] = process.argv.slice(2);
if (!url) throw new Error('usage: node scripts/make-qr.mjs <url> [out.png]');
const here = fileURLToPath(new URL('.', import.meta.url));
const W = 1080, H = 1440, Q = 760;
const qr = await QRCode.toBuffer(url, { errorCorrectionLevel: 'H', width: Q, margin: 2, color: { dark: '#4d2535', light: '#eee0d1' } });
const badge = await sharp(here + '../public/icons/icon-192.png').resize(150).toBuffer();
const logo = await sharp(here + '../public/assets/logo-light.png').resize({ width: 520 }).toBuffer();
const txt = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <text x="50%" y="1255" text-anchor="middle" font-family="Georgia,serif" font-size="46" fill="#eee0d1">Aponte a câmera e saia do automático.</text>
  <text x="50%" y="1325" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="26" letter-spacing="6" fill="#c9b3a6">BRASÍLIA · DF</text></svg>`;
await sharp({ create: { width: W, height: H, channels: 4, background: '#4d2535' } })
  .composite([
    { input: logo, top: 110, left: (W - 520) / 2 },
    { input: await sharp({ create: { width: Q + 40, height: Q + 40, channels: 4, background: '#eee0d1' } }).png().toBuffer(), top: 380, left: (W - Q - 40) / 2 },
    { input: qr, top: 400, left: (W - Q) / 2 },
    { input: badge, top: 400 + (Q - 150) / 2, left: (W - 150) / 2 },
    { input: Buffer.from(txt), top: 0, left: 0 }
  ]).png().toFile(out);
console.log('QR ->', out, 'for', url);
