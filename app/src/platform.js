// Device integrations used by the app: local persistence, today's date,
// calendar (.ics), clipboard and the native share sheet.
const KEY = 'afora:v1';
export const PERSIST = ['user', 'subscribed', 'tickets', 'sold', 'favs', 'redeemed', 'agenda', 'waitlist', 'notif', 'aloNotif', 'seenOnboarding'];

export function loadSaved() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
export function save(state) {
  try {
    const out = {};
    for (const k of PERSIST) out[k] = state[k];
    localStorage.setItem(KEY, JSON.stringify(out));
  } catch { /* storage unavailable (private mode): app keeps working in memory */ }
}

const DOW = ['DOMINGO', 'SEGUNDA-FEIRA', 'TERÇA-FEIRA', 'QUARTA-FEIRA', 'QUINTA-FEIRA', 'SEXTA-FEIRA', 'SÁBADO'];
const MON = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
export function todayInfo(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return { iso: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, label: `${DOW[d.getDay()]}, ${d.getDate()} DE ${MON[d.getMonth()]}` };
}

// "19h30" -> [19, 30]
const hm = t => { const m = /^(\d{1,2})h(\d{2})?$/.exec(t || ''); return m ? [+m[1], +(m[2] || 0)] : [0, 0]; };
const icsDate = (dk, t) => { const [h, m] = hm(t); return dk.replace(/-/g, '') + 'T' + String(h).padStart(2, '0') + String(m).padStart(2, '0') + '00'; };
const esc = s => String(s).replace(/[\\,;]/g, '\\$&').replace(/\n/g, '\\n');

/** Opens the device calendar with the experience (downloads an .ics file). */
export function downloadIcs({ id, title, dk, time, end, place, desc }) {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AFORA//App//PT-BR', 'CALSCALE:GREGORIAN',
    'BEGIN:VTIMEZONE', 'TZID:America/Sao_Paulo', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:-0300', 'TZOFFSETTO:-0300', 'END:STANDARD', 'END:VTIMEZONE',
    'BEGIN:VEVENT', `UID:${id}@afora.app`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;TZID=America/Sao_Paulo:${icsDate(dk, time)}`, `DTEND;TZID=America/Sao_Paulo:${icsDate(dk, end)}`,
    `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`, `DESCRIPTION:${esc(desc)}`, 'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = `afora-${id}.ics`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

/** Native share sheet when available, otherwise copies the link. Returns 'shared' | 'copied' | 'failed'. */
export async function shareLink({ title, text, url }) {
  if (navigator.share) {
    try { await navigator.share({ title, text, url }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
  }
  return (await copyText(url || text)) ? 'copied' : 'failed';
}
