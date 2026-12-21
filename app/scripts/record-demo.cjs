// Records a scripted "screen recording" of someone using the AFORA app, with a visible finger.
// Usage (from app/): npm run build && npx vite preview --port 4173, then
//   node scripts/record-demo.cjs <out-dir> 'http://localhost:4173/?acesso=<chave>'   -> a .webm; convert with ffmpeg to public/pitch/img/s09-uso-app.mp4
const { chromium } = require('playwright');
const OUT = process.argv[2];
const URL = process.argv[3] || 'http://localhost:4173/';

const FINGER = `
(() => {
  const f = document.createElement('div');
  f.id = '__finger';
  Object.assign(f.style, { position: 'fixed', left: '0', top: '0', width: '46px', height: '46px', margin: '-23px 0 0 -23px', borderRadius: '50%',
    background: 'rgba(255,255,255,.42)', border: '2px solid rgba(255,255,255,.85)', boxShadow: '0 4px 14px rgba(0,0,0,.28)', zIndex: 2147483647,
    pointerEvents: 'none', opacity: '0', transition: 'opacity .25s, transform .12s, background .12s', transform: 'translate(195px,600px)' });
  let x = 195, y = 600;
  const place = () => { f.style.transform = 'translate(' + x + 'px,' + y + 'px)' + (f.dataset.down ? ' scale(.82)' : ''); };
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const anim = (ms, step) => new Promise(r => { const t0 = performance.now(); const tick = now => { const k = Math.min(1, (now - t0) / ms); step(ease(k), k); if (k < 1) requestAnimationFrame(tick); else r(); }; requestAnimationFrame(tick); });
  window.__show = on => { f.style.opacity = on ? '1' : '0'; };
  window.__press = on => { if (on) { f.dataset.down = '1'; f.style.background = 'rgba(255,255,255,.62)'; } else { delete f.dataset.down; f.style.background = 'rgba(255,255,255,.42)'; } place(); };
  window.__moveTo = (tx, ty, ms = 450) => { const sx = x, sy = y; return anim(ms, e => { x = sx + (tx - sx) * e; y = sy + (ty - sy) * e; place(); }); };
  const scroller = (px, py, horiz) => {
    const z = parseFloat(document.documentElement.style.zoom) || 1;
    let el = document.elementFromPoint(px * z, py * z);
    if (!el || el === document.documentElement) el = document.elementFromPoint(px, py);
    while (el && el !== document.body) {
      const cs = getComputedStyle(el);
      if (horiz ? (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2) : (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2)) return el;
      el = el.parentElement;
    }
    return null;
  };
  // finger drag that scrolls whatever is under it, with a little momentum after release
  window.__drag = async (x1, y1, x2, y2, ms = 700) => {
    const horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1);
    const el = scroller(x1, y1, horiz);
    if (el) { el.style.scrollSnapType = 'none'; }
    await window.__moveTo(x1, y1, 380);
    window.__press(true);
    const s0 = el ? (horiz ? el.scrollLeft : el.scrollTop) : 0;
    const d = horiz ? (x1 - x2) : (y1 - y2);
    await anim(ms, (e, k) => { x = x1 + (x2 - x1) * k; y = y1 + (y2 - y1) * k; place(); if (el) { if (horiz) el.scrollLeft = s0 + d * k; else el.scrollTop = s0 + d * k; } });
    window.__press(false);
    if (el) { const s1 = horiz ? el.scrollLeft : el.scrollTop; await anim(520, e => { if (horiz) el.scrollLeft = s1 + d * .35 * e; else el.scrollTop = s1 + d * .35 * e; }); }
  };
  const add = () => { if (!document.getElementById('__finger')) document.body.appendChild(f); };
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);
})();`;

(async () => {
  const b = await chromium.launch();
  // render the 390x844 phone layout at 2x: big viewport + CSS zoom, so the video is sharp
  const ctx = await b.newContext({ viewport: { width: 780, height: 1688 }, deviceScaleFactor: 1,
    recordVideo: { dir: OUT, size: { width: 780, height: 1688 } } });
  await ctx.addInitScript(() => { const z = () => { document.documentElement.style.zoom = '2'; }; document.addEventListener('DOMContentLoaded', z); addEventListener('load', z); });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('afora:v1', JSON.stringify({ user: { name: 'Marina Alves', email: 'marina.alves@email.com', bairro: 'Asa Sul', interests: ['arte', 'gastronomia'] },
        subscribed: false, tickets: [], sold: {}, favs: ['e2'], redeemed: {}, agenda: {}, waitlist: {}, notif: true, aloNotif: true, seenOnboarding: true }));
    } catch (e) {}
  });
  await ctx.addInitScript(FINGER);
  const p = await ctx.newPage();
  const wait = ms => p.waitForTimeout(ms);
  const drag = (x1, y1, x2, y2, ms) => p.evaluate(a => window.__drag(...a), [x1, y1, x2, y2, ms || 700]);
  async function tap(loc, pause = 700) {
    const el = typeof loc === 'string' ? p.getByText(loc, { exact: true }).first() : loc;
    await el.scrollIntoViewIfNeeded().catch(() => {});
    const bx = await el.boundingBox();
    const cx = bx.x + bx.width / 2, cy = bx.y + bx.height / 2;
    await p.evaluate(a => window.__moveTo(a[0], a[1], 420), [cx / 2, cy / 2]);
    await p.evaluate(() => window.__press(true)); await wait(110);
    await p.mouse.click(cx, cy);
    await p.evaluate(() => window.__press(false));
    await wait(pause);
  }
  const t0 = Date.now(); const mark = n => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', n);

  await p.goto(URL);
  mark('splash');
  await wait(3300);                          // splash -> home
  await p.evaluate(() => window.__show(true));
  mark('home');
  await wait(1200);
  await drag(200, 700, 200, 330, 900); await wait(900);        // hero -> ALÔ -> discover
  await drag(200, 680, 200, 420, 800); await wait(700);
  await drag(330, 560, 70, 560, 700); await wait(900);         // swipe the carousel
  await drag(200, 720, 200, 260, 900); await wait(900);        // Acontece em Brasília
  await drag(200, 720, 200, 260, 900); await wait(1100);       // moods grid
  await drag(200, 720, 200, 300, 900); await wait(900);        // near you
  mark('map');
  await tap('Abrir mapa', 1500);
  await tap('Gastronomia', 1100);
  await tap('Tudo', 900);
  await tap(p.locator('button[aria-label="Oficina de Cerâmica"]'), 1300);
  await tap('Ver experiência', 1300);
  mark('event');
  await drag(200, 700, 200, 250, 900); await wait(1300);
  await drag(200, 700, 200, 250, 900); await wait(1300);
  await drag(200, 700, 200, 300, 900); await wait(1100);
  await tap(p.getByRole('button', { name: 'Voltar' }).first(), 600);
  await tap(p.getByRole('button', { name: 'Voltar' }).first(), 800);
  mark('explore');
  await tap('Explorar', 1200);
  await drag(200, 640, 200, 360, 800); await wait(1000);
  await tap(p.getByRole('button', { name: 'Música e cultura' }).first(), 1300);
  await drag(200, 700, 200, 360, 800); await wait(1000);
  mark('benefits');
  await tap('Benefícios', 1300);
  await drag(200, 700, 200, 300, 900); await wait(1100);
  await drag(200, 700, 200, 300, 900); await wait(900);
  await p.evaluate(() => { document.querySelectorAll('[style*="overflow-y"]').forEach(e => e.scrollTo({ top: 0, behavior: 'smooth' })); }); await wait(900);
  await tap(p.getByText('Desbloqueie os exclusivos').first(), 1300);
  mark('club');
  await drag(200, 700, 200, 280, 900); await wait(1300);
  await drag(200, 700, 200, 280, 900); await wait(1200);
  await tap('Quero ser assinante', 1300);
  await tap(p.getByText(/Li e aceito as condições/).first(), 700);
  await tap(p.getByText(/^Assinar por R\$/).first(), 2600);
  mark('vip');
  await wait(1200);
  await tap('Ver meus benefícios', 1500);
  await drag(200, 700, 200, 360, 900); await wait(900);
  await tap(p.getByText('Resgatar benefício').first(), 1100);
  await tap('Resgatar agora', 2200);
  await wait(1500);
  mark('end');
  await p.close(); await ctx.close(); await b.close();
})();
