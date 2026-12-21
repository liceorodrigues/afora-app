/* AFORA · access gate (prototype).
   The app and the pitch open only from a link that carries the access key
   (?acesso=XXXX-XXXX), which is what the QR codes contain. Once a device has
   opened it, it is remembered. This keeps casual visitors and search engines
   out; it is not strong security (the check runs in the browser). */
(function () {
  var HASH = '2ewrvecadu8';
  var KEY = 'afora:acesso';
  function h(str) { // cyrb53
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  var norm = function (k) { return String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  var ok = false, store = null;
  try { store = window.localStorage; ok = store.getItem(KEY) === HASH; } catch (e) {}
  try {
    var u = new URL(location.href), k = u.searchParams.get('acesso');
    if (k !== null) {
      if (h(norm(k)) === HASH) { ok = true; try { store && store.setItem(KEY, HASH); } catch (e) {} }
      u.searchParams.delete('acesso');
      history.replaceState(history.state, '', u.pathname + (u.search ? u.search : '') + u.hash);
    }
  } catch (e) {}
  if (ok) return;
  window.__AFORA_LOCKED = true;
  document.documentElement.classList.add('af-locked');
  var css = document.createElement('style');
  css.textContent = 'html.af-locked,html.af-locked body{margin:0;height:100%;background:#4d2535;overflow:hidden}' +
    'html.af-locked body>*:not(#af-lock){display:none!important}' +
    '#af-lock{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:32px;text-align:center;background:#4d2535;color:#eee0d1;font-family:Georgia,serif}' +
    '#af-lock img{width:min(260px,60vw)}#af-lock h1{margin:8px 0 0;font-weight:400;font-size:30px}' +
    '#af-lock p{margin:0;max-width:340px;font:16px/1.5 Arial,sans-serif;color:#cdbbc2}';
  document.head ? document.head.appendChild(css) : document.documentElement.appendChild(css);
  var base = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/gate\.js.*$/, '') : '';
  function show() {
    if (document.getElementById('af-lock')) return;
    var d = document.createElement('div'); d.id = 'af-lock';
    d.innerHTML = '<img src="' + base + 'assets/logo-light.png" alt="AFORA"><h1>Acesso restrito</h1><p>Este protótipo abre pelo QR code da apresentação AFORA. Escaneie o código para entrar.</p>';
    document.body.appendChild(d);
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
