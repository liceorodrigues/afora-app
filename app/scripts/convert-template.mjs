// Converts the Claude Design template (project/AFORA App.dc.html) into a React
// render function (src/Screens.jsx), keeping every inline style 1:1 so the app
// matches the design pixel for pixel.
//
// Mobile adaptations applied during conversion:
//  - the phone frame, fake status bar, dynamic island, home indicator and the
//    prototype's side panel are dropped;
//  - fixed top/bottom paddings that reserved room for the fake status bar /
//    home indicator are rewritten to use the real safe-area insets
//    (CSS vars --st / --sb, defined in src/index.css).
//
// Usage: npm run convert
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Parser } from 'htmlparser2';

const here = fileURLToPath(new URL('.', import.meta.url));
const SRC = here + '../../project/AFORA App.dc.html';
const OUT = here + '../src/Screens.jsx';

const html = readFileSync(SRC, 'utf8');
const start = html.indexOf('<sc-if value="{{ show.splash }}"');
const end = html.indexOf('<div style="position:absolute;top:0;left:0;right:0;height:50px');
if (start < 0 || end < 0) throw new Error('template markers not found');
let tpl = html.slice(start, end);

// --- safe-area rewrites (design assumed a 44px status bar + 34px home bar) ---
const top = n => `calc(var(--st) + ${n - 44}px)`;
tpl = tpl
  // scrolling tab screens reserve room for the tab bar
  .replace(/padding:([0-9]+px [0-9]+px) 112px/g, 'padding:$1 calc(var(--sb) + 92px)')
  // bottom sheets / sticky CTA bars sat above the 34px home indicator
  .replace(/padding:([0-9]+px [0-9]+px) (3[2-6])px/g, (_, a, n) => `padding:${a} calc(var(--sb) + ${n - 30}px)`)
  // full-screen pages: keep their bottom breathing room above the home indicator
  .replace(/padding:(5[0-9]px [0-9]+px) 40px/g, 'padding:$1 calc(var(--sb) + 24px)')
  .replace(/padding:(5[0-9])px /g, (_, n) => `padding:${top(+n)} `)
  .replace(/;top:(5[0-9])px/g, (_, n) => `;top:${top(+n)}`)
  // onboarding artwork shrinks on short screens (iPhone SE, Safari with toolbars)
  .replace('margin-top:18px;height:330px;border-radius:171px', 'margin-top:18px;height:min(330px,38vh);flex:none;border-radius:171px')
  .replace('height:88px;padding:8px 6px 28px', 'height:calc(var(--sb) + 60px);padding:8px 6px var(--sb)');

// --- parse into a tree ---
const VOID = new Set(['img', 'input', 'br', 'hr']);
const root = { tag: '#root', attrs: {}, children: [] };
const stack = [root];
const parser = new Parser({
  onopentag(name, attrs) {
    const node = { tag: name, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!VOID.has(name)) stack.push(node);
  },
  ontext(t) { stack[stack.length - 1].children.push({ text: t }); },
  onclosetag(name) { if (!VOID.has(name)) stack.pop(); }
}, { lowerCaseTags: true, lowerCaseAttributeNames: false, decodeEntities: true, recognizeSelfClosing: true });
parser.write(tpl); parser.end();

// --- emit JSX ---
const BIND = /\{\{\s*([\w.]+)\s*\}\}/g;
const ref = (path, scope) => {
  const head = path.split('.')[0];
  return scope.includes(head) ? path : 'vm.' + path;
};
const pure = s => { const m = /^\s*\{\{\s*([\w.]+)\s*\}\}\s*$/.exec(s); return m && m[1]; };
const tmpl = (s, scope) => '`' + s.replace(/[`\\]/g, '\\$&').replace(/\$\{/g, '\\${').replace(BIND, (_, p) => '${' + ref(p, scope) + '}') + '`';
const valueExpr = (s, scope) => {
  const p = pure(s);
  if (p) return ref(p, scope);
  BIND.lastIndex = 0;
  if (BIND.test(s)) { BIND.lastIndex = 0; return tmpl(s, scope); }
  return JSON.stringify(s);
};
const camel = p => p.trim().replace(/^-webkit-/, 'Webkit-').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const splitDecl = s => {
  const out = []; let cur = '', depth = 0, q = null;
  for (const ch of s) {
    if (q) { if (ch === q) q = null; cur += ch; continue; }
    if (ch === "'" || ch === '"') q = ch;
    else if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
};
const styleExpr = (s, scope) => {
  const parts = splitDecl(s).filter(d => d.includes(':')).map(d => {
    const i = d.indexOf(':');
    const k = camel(d.slice(0, i));
    return `${/^[A-Za-z]+$/.test(k) ? k : JSON.stringify(k)}: ${valueExpr(d.slice(i + 1).trim(), scope)}`;
  });
  return `{{ ${parts.join(', ')} }}`;
};
const ATTR = { inputmode: 'inputMode', maxlength: 'maxLength', readonly: 'readOnly', autocomplete: 'autoComplete', class: 'className', for: 'htmlFor' };
const DROP = new Set(['style-hover', 'hint-placeholder-val', 'hint-placeholder-count']);

let loopN = 0;
function emit(node, scope, ind) {
  const pad = '  '.repeat(ind);
  if ('text' in node) {
    const t = node.text;
    if (!t.trim()) return t.includes('\n') ? '' : pad + '{" "}\n';
    const out = [];
    let last = 0; BIND.lastIndex = 0; let m;
    while ((m = BIND.exec(t))) {
      if (m.index > last) out.push(`{${JSON.stringify(t.slice(last, m.index))}}`);
      out.push(`{${ref(m[1], scope)}}`);
      last = m.index + m[0].length;
    }
    if (last < t.length) out.push(`{${JSON.stringify(t.slice(last))}}`);
    return pad + out.join('') + '\n';
  }
  const kids = sc => node.children.map(c => emit(c, sc, ind + 1)).join('');
  if (node.tag === 'sc-if') {
    return `${pad}{${valueExpr(node.attrs.value, scope)} ? (<>\n${kids(scope)}${pad}</>) : null}\n`;
  }
  if (node.tag === 'sc-for') {
    const as = node.attrs.as; const idx = `i${loopN++}`;
    const sc = [...scope, as];
    return `${pad}{(${valueExpr(node.attrs.list, scope)} || []).map((${as}, ${idx}) => (<React.Fragment key={${idx}}>\n${kids(sc)}${pad}</React.Fragment>))}\n`;
  }
  if (node.tag === '#root') return kids(scope);
  const attrs = Object.entries(node.attrs).filter(([k]) => !DROP.has(k)).map(([k, val]) => {
    const name = ATTR[k] || k;
    if (k === 'style') return `style=${styleExpr(val, scope)}`;
    const e = valueExpr(val, scope);
    return e.startsWith('"') ? `${name}=${e}` : `${name}={${e}}`;
  });
  const open = `<${node.tag}${attrs.length ? ' ' + attrs.join(' ') : ''}`;
  if (VOID.has(node.tag)) return `${pad}${open} />\n`;
  const inner = kids(scope);
  return inner ? `${pad}${open}>\n${inner}${pad}</${node.tag}>\n` : `${pad}${open}></${node.tag}>\n`;
}

const body = emit(root, [], 2);
writeFileSync(OUT, `// GENERATED by scripts/convert-template.mjs from project/AFORA App.dc.html — do not edit by hand.
// Re-run \`npm run convert\` after changing the design file.
/* eslint-disable */
import React from 'react';

export default function Screens({ vm }) {
  return (
    <>
${body}    </>
  );
}
`);
console.log('wrote', OUT, (body.length / 1024).toFixed(0) + 'KB');
