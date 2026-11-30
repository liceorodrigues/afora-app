import React from 'react';
import Screens from './Screens.jsx';
import { IMG, brl, norm, CATS, catL, PARTNERS, EVENTS, BENEFITS, BTYPES, CABINES, INVITES, MOODS, FAQ, USER, ALO_CODE, mCpf, mPhone, mCard, mExp } from './data.js';
import { loadSaved, save, todayInfo, downloadIcs, copyText, shareLink } from './platform.js';

const DEMO_EMAIL = 'marina.alves@email.com';
const nameFromEmail = e => e.split('@')[0].split(/[._-]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ') || 'Visitante';

export default class App extends React.Component {
  state = this.base();
  timers = [];
  searchRef = React.createRef();
  base() {
    return { phase: 'splash', splashIn: false, ob: 0, user: null, subscribed: false, tab: 'inicio', stack: [], tickets: [], sold: {}, favs: ['e2'], redeemed: {}, agenda: {}, waitlist: {},
      q: '', cat: 'todos', fDate: 'all', fRegion: 'all', fPrice: 'all', filterSheet: false, tTab: 'proximos', bWho: 'all', bType: 'all', openCond: null,
      co: null, auth: null, sf: null, tkIdx: 0, mapCat: 'all', mapSel: null, alo: { revealed: {}, code: '', err: '', ok: false, scanning: false }, rs: null,
      toast: '', faq: null, notif: true, aloNotif: true, confirmCancel: false, ed: null, seenOnboarding: false,
      // user data survives app restarts (see platform.js PERSIST)
      ...(loadSaved() || {}) };
  }
  componentDidMount() {
    this.applyStart();
    // Android / browser back button walks back through the in-app screen stack.
    this._hDepth = 0; this._hIgnore = 0;
    this._onPop = () => this.onHardwareBack();
    window.addEventListener('popstate', this._onPop);
    this.syncChrome();
  }
  componentDidUpdate(pp, ps) {
    if (pp.startAt !== this.props.startAt) this.applyStart();
    save(this.state);
    this.syncHistory();
    this.syncChrome();
  }
  componentWillUnmount() { this.timers.forEach(clearTimeout); window.removeEventListener('popstate', this._onPop); }
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); }
  // Every screen the user opens adds a browser-history entry, so the system back gesture closes it.
  syncHistory() {
    const want = this.state.stack.length + (this.state.rs || this.state.filterSheet ? 1 : 0);
    while (this._hDepth < want) { history.pushState({ afora: ++this._hDepth }, ''); }
    if (this._hDepth > want) { const n = this._hDepth - want; this._hDepth = want; this._hIgnore += n; history.go(-n); }
  }
  onHardwareBack() {
    if (this._hIgnore > 0) { this._hIgnore--; return; }
    this._hDepth = Math.max(0, this._hDepth - 1);
    const s = this.state; const top = s.stack[s.stack.length - 1];
    if (s.rs || s.filterSheet) { this.setState({ rs: null, filterSheet: false }); return this.syncHistory(); }
    if (!top) return;
    if (top.type === 'checkout' && s.co && (s.co.status === 'error' || (s.co.status === 'form' && s.co.step > 1))) {
      this.coBack(); return this.syncHistory();
    }
    if ((top.type === 'checkout' && s.co && ['loading', 'authLoading', 'success'].includes(s.co.status)) || (top.type === 'subflow' && s.sf && s.sf.step === 'loading')) return this.syncHistory();
    this.pop();
  }
  // Status-bar tint follows the screen (light text on wine screens, dark on cream ones).
  syncChrome() {
    const c = this._chrome || '#4d2535';
    if (this._themeColor !== c) {
      this._themeColor = c;
      document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', c));
      document.body.style.background = c === '#eee0d1' ? '' : c;
    }
  }
  applyStart() {
    const s = this.props.startAt ?? 'splash';
    if (s === 'splash') return this.restart();
    if (s === 'home-guest') return this.setState({ ...this.base(), phase: 'app' });
    this.setState({ ...this.base(), phase: 'app', ...this.loginState() });
  }
  restart() {
    const seen = this.state.seenOnboarding;
    this.setState({ ...this.base(), phase: 'splash', splashIn: false, stack: [], tab: 'inicio' });
    this.later(() => this.setState({ splashIn: true }), 80);
    // returning users skip the onboarding and go straight to the home screen
    this.later(() => { if (this.state.phase === 'splash') this.setState({ phase: seen ? 'app' : 'onboarding' }); }, seen ? 2200 : 3400);
  }
  seedTickets() {
    return [
      { id: 't-pend', eventId: 'e7', qty: 1, codes: ['AF-3318-1'], names: ['Marina Alves'], status: 'pendente', past: false },
      { id: 't-p1', eventId: 'e5', qty: 1, codes: ['AF-2051-1'], names: ['Marina Alves'], status: 'utilizado', past: true, pastDate: 'Sáb, 14 nov', pastTime: '19h30', pastTitle: 'Roda de Conversa: Escolhas' },
      { id: 't-p2', eventId: 'e3', qty: 2, codes: ['AF-1877-1', 'AF-1877-2'], names: ['Marina Alves', 'Júlia Rocha'], status: 'utilizado', past: true, pastDate: 'Dom, 8 nov', pastTime: '17h', pastTitle: 'Sunset Sessions' }
    ];
  }
  // Sign-in is still local to the device (no server yet). The demo account
  // (marina.alves@email.com) comes with sample tickets so every ticket state can be seen.
  loginState(name, email) {
    email = (email || DEMO_EMAIL).trim().toLowerCase();
    const demo = email === DEMO_EMAIL;
    return { user: { name: name || (demo ? 'Marina Alves' : nameFromEmail(email)), email, bairro: 'Asa Sul', interests: ['arte', 'gastronomia'] }, tickets: demo ? this.seedTickets() : [] };
  }
  push(type, data = {}) { this.setState(s => ({ stack: [...s.stack, { type, ...data }], filterSheet: false, rs: null })); }
  pop() { this.setState(s => ({ stack: s.stack.slice(0, -1), rs: null })); }
  goTab(t) { this.setState({ tab: t, stack: [], filterSheet: false, rs: null, phase: 'app' }); }
  toast(msg) { this.setState({ toast: msg }); clearTimeout(this._tt); this._tt = setTimeout(() => this.setState({ toast: '' }), 2800); }
  openEvent(id) { this.push('event', { id }); }
  toggleFav(id) {
    const on = this.state.favs.includes(id);
    this.setState(s => ({ favs: on ? s.favs.filter(x => x !== id) : [...s.favs, id] }));
    this.toast(on ? 'Removido dos favoritos' : 'Salvo nos favoritos');
  }
  exploreCat(cat) { this.setState({ tab: 'explorar', stack: [], cat, q: '' }); }
  openMap(o = {}) { this.setState(s => ({ mapCat: o.cat || 'all', mapSel: o.sel || null, stack: [...s.stack, { type: 'mapa' }] })); }
  openAuth(mode, next) { this.setState(s => ({ auth: { mode, name: '', email: '', pass: '', err: {}, loading: false, next }, stack: [...s.stack, { type: 'auth' }], phase: 'app' })); }
  authSubmit() {
    const a = this.state.auth; const err = {};
    if (a.mode === 'signup' && a.name.trim().length < 3) err.name = 'Informe seu nome';
    if (!/^\S+@\S+\.\S+$/.test(a.email)) err.email = 'Informe um e-mail válido';
    if (a.pass.length < 6) err.pass = 'A senha precisa ter ao menos 6 caracteres';
    if (Object.keys(err).length) return this.setState({ auth: { ...a, err } });
    this.setState({ auth: { ...a, err: {}, loading: true } });
    this.later(() => {
      const ls = this.loginState(a.mode === 'signup' ? a.name.trim() : '', a.email); const name = ls.user.name;
      this.setState(s => {
        const stack = s.stack.slice(0, -1);
        const extra = {};
        if (a.next === 'subflow') { stack.push({ type: 'subflow' }); extra.sf = { step: 'confirm', pay: 'card', terms: false, err: '' }; }
        return { ...ls, tickets: [...ls.tickets, ...s.tickets], stack, auth: null, ...extra };
      });
      this.toast(`Olá, ${name.split(' ')[0]}! Conta conectada (demonstrativo)`);
    }, 1100);
  }
  logout() { this.setState({ user: null, subscribed: false, tickets: [], redeemed: {}, agenda: {}, stack: [], tab: 'inicio' }); this.toast('Você saiu da conta'); }
  startCheckout(eventId) {
    const u = this.state.user;
    this.setState(s => ({ co: { eventId, step: 1, qty: 1, fullName: u ? u.name : '', cpf: '', phone: '', names: [], pay: 'pix', cardNum: '', cardExp: '', cardCvv: '', cardName: '', fail: false, status: 'form', err: {}, am: 'login', aname: '', aemail: '', apass: '', ticketId: null }, stack: [...s.stack, { type: 'checkout' }] }));
  }
  setCo(p) { this.setState(s => ({ co: { ...s.co, ...p } })); }
  leftOf(e) { return Math.max(0, e.left - (this.state.sold[e.id] || 0)); }
  coNext() {
    const s = this.state, c = s.co, err = {};
    if (c.step === 1) return this.setCo({ step: 2 });
    if (c.step === 2) {
      if (s.user) return this.setCo({ step: 3, fullName: c.fullName || s.user.name });
      if (c.am === 'signup' && c.aname.trim().length < 3) err.aname = 'Informe seu nome';
      if (!/^\S+@\S+\.\S+$/.test(c.aemail)) err.aemail = 'Informe um e-mail válido';
      if (c.apass.length < 6) err.apass = 'A senha precisa ter ao menos 6 caracteres';
      if (Object.keys(err).length) return this.setCo({ err });
      this.setCo({ status: 'authLoading', err: {} });
      this.later(() => {
        const ls = this.loginState(c.am === 'signup' ? c.aname.trim() : '', c.aemail); const name = ls.user.name;
        this.setState(st => ({ ...ls, tickets: [...ls.tickets, ...st.tickets], co: { ...st.co, status: 'form', step: 3, fullName: name } }));
        this.toast('Conta conectada (demonstrativo)');
      }, 1100);
      return;
    }
    if (c.step === 3) {
      if (c.fullName.trim().split(/\s+/).length < 2) err.fullName = 'Informe nome e sobrenome';
      if (c.cpf.replace(/\D/g, '').length !== 11) err.cpf = 'O CPF deve ter 11 dígitos';
      if (c.phone.replace(/\D/g, '').length < 10) err.phone = 'Informe um celular com DDD';
      for (let i = 0; i < c.qty - 1; i++) if (!c.names[i] || c.names[i].trim().length < 3) err['n' + i] = 'Informe o nome do participante';
      if (Object.keys(err).length) return this.setCo({ err });
      return this.setCo({ step: 4, err: {} });
    }
    if (c.step === 4) {
      if (c.pay === 'card') {
        if (c.cardNum.replace(/\D/g, '').length !== 16) err.cardNum = 'Número do cartão incompleto';
        const m = c.cardExp.match(/^(\d{2})\/(\d{2})$/); if (!m || +m[1] < 1 || +m[1] > 12) err.cardExp = 'Use o formato MM/AA';
        if (c.cardCvv.replace(/\D/g, '').length !== 3) err.cardCvv = 'CVV inválido';
        if (c.cardName.trim().length < 3) err.cardName = 'Nome como está no cartão';
      }
      if (Object.keys(err).length) return this.setCo({ err });
      this.pay();
    }
  }
  pay() {
    this.setCo({ status: 'loading', err: {} });
    this.later(() => {
      const c = this.state.co; if (!c) return;
      if (c.fail) return this.setCo({ status: 'error' });
      const id = 't' + Date.now(); const base = Math.floor(1000 + Math.random() * 8999);
      const t = { id, eventId: c.eventId, qty: c.qty, codes: [...Array(c.qty)].map((_, i) => `AF-${base}-${i + 1}`), names: [c.fullName, ...c.names.slice(0, c.qty - 1)], status: 'confirmado', past: false };
      this.setState(st => ({ tickets: [t, ...st.tickets], sold: { ...st.sold, [c.eventId]: (st.sold[c.eventId] || 0) + c.qty }, co: { ...st.co, status: 'success', ticketId: id } }));
      this.later(() => this.setCo({ status: 'done' }), 1500);
    }, 1900);
  }
  coBack() {
    const c = this.state.co;
    if (c && c.status === 'error') return this.setCo({ status: 'form' });
    if (c && c.status === 'form' && c.step > 1) return this.setCo({ step: c.step - 1, err: {} });
    this.pop();
  }
  addAgenda(id) {
    const t = this.state.tickets.find(x => x.id === id); const e = t && EVENTS.find(x => x.id === t.eventId);
    if (e) { const p = PARTNERS[e.partner]; downloadIcs({ id, title: e.title, dk: e.dk, time: e.time, end: e.end, place: `${p.name} · ${e.region}, Brasília`, desc: `${e.short}\nIngressos: ${t.codes.join(', ')}` }); }
    this.setState(s => ({ agenda: { ...s.agenda, [id]: true } }));
    this.toast('Evento enviado para a sua agenda');
  }
  async share(title, text) {
    const r = await shareLink({ title, text, url: location.origin + location.pathname });
    if (r === 'copied') this.toast('Link copiado');
    else if (r === 'failed') this.toast('Não foi possível compartilhar agora');
  }
  openTicket(id) { this.setState(s => ({ tkIdx: 0, stack: [...s.stack, { type: 'ticket', id }] })); }
  ensureUser(patch) {
    this.setState(s => s.user ? { phase: 'app', ...patch } : { phase: 'app', ...this.loginState(), ...patch });
  }
  jumpTicket() {
    this.setState(s => {
      const base = s.user ? {} : this.loginState();
      let tickets = base.tickets || s.tickets;
      let t = tickets.find(x => x.status === 'confirmado');
      if (!t) { t = { id: 't-demo', eventId: 'e1', qty: 2, codes: ['AF-7429-1', 'AF-7429-2'], names: ['Marina Alves', 'Júlia Rocha'], status: 'confirmado', past: false }; tickets = [t, ...tickets]; }
      return { ...base, tickets, phase: 'app', tab: 'ingressos', tkIdx: 0, stack: [{ type: 'ticket', id: t.id }] };
    });
  }
  subscribe() {
    if (!this.state.user) return this.openAuth('signup', 'subflow');
    this.setState(s => ({ sf: { step: 'confirm', pay: 'card', terms: false, err: '' }, stack: [...s.stack, { type: 'subflow' }] }));
  }
  sfConfirm() {
    const f = this.state.sf;
    if (!f.terms) return this.setState({ sf: { ...f, err: 'Aceite as condições para continuar' } });
    this.setState({ sf: { ...f, step: 'loading', err: '' } });
    this.later(() => this.setState(s => ({ subscribed: true, sf: { ...s.sf, step: 'success' } })), 1700);
  }
  redeem(b) {
    const s = this.state;
    if (b.who === 'assinantes' && !s.subscribed) return this.push('assinatura');
    if (!s.user) { this.toast('Entre na sua conta para resgatar cupons'); return this.openAuth('login'); }
    this.setState({ rs: { id: b.id, status: 'confirm' } });
  }
  rsConfirm() {
    const r = this.state.rs; this.setState({ rs: { ...r, status: 'loading' } });
    this.later(() => {
      const b = BENEFITS.find(x => x.id === r.id);
      const code = b.code + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
      this.setState(s => ({ redeemed: { ...s.redeemed, [r.id]: code }, rs: { ...s.rs, status: 'done' } }));
    }, 1100);
  }
  setAlo(p) { this.setState(s => ({ alo: { ...s.alo, ...p } })); }
  makeIcons() {
    const h = React.createElement;
    const mk = (parts, o = {}) => h('svg', { width: o.s || 22, height: o.s || 22, viewBox: '0 0 24 24', fill: o.fill || 'none', stroke: 'currentColor', strokeWidth: o.w ?? 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', style: { display: 'block', flex: 'none' } },
      parts.map((p, i) => typeof p === 'string' ? h('path', { key: i, d: p }) : h('circle', { key: i, cx: p[0], cy: p[1], r: p[2] })));
    const P = {
      home: ['M3.5 10.2 12 3.5l8.5 6.7v10.3H15v-6H9v6H3.5z'], explore: [[12, 12, 8.5], 'M15.6 8.4 13.4 13.4 8.4 15.6 10.6 10.6z'],
      ticket: ['M3.5 7.5h17v3a1.8 1.8 0 0 0 0 3.6v3.4h-17v-3.4a1.8 1.8 0 0 0 0-3.6z', 'M14.5 7.5v10'],
      gift: ['M4.5 11h15v9.5h-15z', 'M3.5 7.5h17V11h-17z', 'M12 7.5v13', 'M12 7.5C10.5 4 7 4 7.5 6.2 8 7.5 12 7.5 12 7.5z', 'M12 7.5c1.5-3.5 5-3.5 4.5-1.3-.5 1.3-4.5 1.3-4.5 1.3z'],
      user: [[12, 8.5, 3.8], 'M4.5 20.5c1.3-3.8 4.3-5.8 7.5-5.8s6.2 2 7.5 5.8'], search: [[11, 11, 6.5], 'M20 20l-4.2-4.2'],
      heart: ['M12 19.5s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10z'],
      back: ['M14.5 5.5 8 12l6.5 6.5'], close: ['M6.5 6.5l11 11M17.5 6.5l-11 11'],
      pin: ['M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z', [12, 10, 2.3]],
      cal: ['M4.5 6h15v14h-15z', 'M4.5 10h15', 'M8.5 3.5v4M15.5 3.5v4'], clock: [[12, 12, 8.5], 'M12 7.5V12l3 2'],
      share: ['M12 3.5v11', 'M7.5 7.5 12 3.5l4.5 4', 'M5.5 13v7h13v-7'], plus: ['M12 5.5v13M5.5 12h13'], minus: ['M5.5 12h13'],
      check: ['M5.5 12.5 10 17l8.5-9.5'], right: ['M9.5 5.5 16 12l-6.5 6.5'], down: ['M6 9.5l6 6 6-6'],
      sliders: ['M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9', [15, 7.5, 2], [9, 16.5, 2]],
      map: ['M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z', 'M9 4.5v13M15 6.5v13'],
      phone: ['M6 3.8h3.2l1.6 4.4-2.2 1.4a11 11 0 0 0 5.8 5.8l1.4-2.2 4.4 1.6V18a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4 6a2 2 0 0 1 2-2.2z'],
      gear: [[12, 12, 3], 'M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6'],
      help: [[12, 12, 8.5], 'M9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.8v.4', 'M12 17h.01'],
      history: ['M4.5 12a7.5 7.5 0 1 0 2.2-5.3', 'M4.5 4.5V8H8', 'M12 8v4l2.8 1.8'],
      scan: ['M4 8.5V4h4.5M15.5 4H20v4.5M20 15.5V20h-4.5M8.5 20H4v-4.5', 'M7.5 12h9'],
      logout: ['M14.5 4h5v16h-5', 'M10 8l-4 4 4 4', 'M6 12h10'], edit: ['M4.5 19.5h4l10-10-4-4-10 10z', 'M13 7l4 4'],
      copy: ['M8.5 8.5h11v11h-11z', 'M5 15.5h-.5v-11h11V5'], lock: ['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
      card: ['M3.5 6h17v12h-17z', 'M3.5 10h17', 'M7 14.5h3'], pix: ['M12 3.5 20.5 12 12 20.5 3.5 12z', 'M8.5 12h7'],
      bell: ['M6.5 16v-5a5.5 5.5 0 0 1 11 0v5l1.5 2h-14z', 'M10 20.5h4'],
      star: ['M12 2.5c.5 5 4.5 9 9.5 9.5-5 .5-9 4.5-9.5 9.5-.5-5-4.5-9-9.5-9.5 5-.5 9-4.5 9.5-9.5z'], info: [[12, 12, 8.5], 'M12 11v5.5', 'M12 7.8h.01']
    };
    const ic = {}; for (const k in P) ic[k] = mk(P[k]);
    ic.heartFill = mk(P.heart, { fill: 'currentColor' }); ic.starFill = mk(P.star, { fill: 'currentColor', w: 0 });
    ic.starSm = mk(P.star, { fill: 'currentColor', w: 0, s: 14 }); ic.starLg = mk(P.star, { fill: 'currentColor', w: 0, s: 30 });
    ic.pinSm = mk(P.pin, { s: 15 }); ic.calSm = mk(P.cal, { s: 15 }); ic.clockSm = mk(P.clock, { s: 15 }); ic.ticketSm = mk(P.ticket, { s: 16 });
    ic.rightSm = mk(P.right, { s: 18 }); ic.checkSm = mk(P.check, { s: 14, w: 2.2 }); ic.downSm = mk(P.down, { s: 16 }); ic.closeSm = mk(P.close, { s: 14, w: 2 });
    ic.lockLg = mk(P.lock, { s: 30, w: 1.4 }); ic.checkLg = mk(P.check, { s: 34, w: 2 }); ic.ticketLg = mk(P.ticket, { s: 34, w: 1.3 }); ic.heartLg = mk(P.heart, { s: 34, w: 1.3 });
    ic.spinner = h('div', { style: { width: 40, height: 40, borderRadius: '50%', border: '2.5px solid currentColor', borderTopColor: 'transparent', animation: 'afspin .9s linear infinite' } });
    ic.spinnerSm = h('div', { style: { width: 18, height: 18, borderRadius: '50%', border: '2px solid currentColor', borderTopColor: 'transparent', animation: 'afspin .9s linear infinite' } });
    ic.ring = h('span', { style: { display: 'flex', animation: 'afring 2.2s ease-in-out infinite', transformOrigin: '50% 60%' } }, mk(P.phone, { s: 22 }));
    ic.ringLg = h('span', { style: { display: 'flex', animation: 'afring 2.2s ease-in-out infinite', transformOrigin: '50% 60%' } }, mk(P.phone, { s: 30, w: 1.4 }));
    ic.scanLine = h('div', { style: { position: 'absolute', left: '12%', right: '12%', height: 2, background: '#c0d58f', boxShadow: '0 0 12px #c0d58f', animation: 'afscan 2s ease-in-out infinite' } });
    return ic;
  }
  qr(code, px) {
    this._qr = this._qr || {}; const key = code + px; if (this._qr[key]) return this._qr[key];
    const h = React.createElement, N = 25; let s = 7;
    for (const ch of code) s = (Math.imul(s, 31) + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    const corners = [[0, 0], [0, N - 7], [N - 7, 0]]; const rects = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      let on; const f = corners.find(([R, C]) => r >= R && r < R + 7 && c >= C && c < C + 7);
      if (f) { const rr = r - f[0], cc = c - f[1]; on = rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4); }
      else if ((r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8)) on = false;
      else on = rnd() > 0.5;
      if (on) rects.push(h('rect', { key: r + '-' + c, x: c, y: r, width: 1.03, height: 1.03 }));
    }
    return (this._qr[key] = h('svg', { width: px, height: px, viewBox: `0 0 ${N} ${N}`, fill: '#4d2535', shapeRendering: 'crispEdges', style: { display: 'block' } }, rects));
  }
  mapBase() {
    if (this._map) return this._map; const h = React.createElement;
    const road = (d, w, k) => h('path', { key: k, d, stroke: '#f8f1e8', strokeWidth: w, fill: 'none', strokeLinecap: 'round' });
    return (this._map = h('svg', { width: 390, height: 720, viewBox: '0 0 390 720', style: { position: 'absolute', left: 0, top: 0, display: 'block' } },
      h('rect', { key: 'bg', width: 390, height: 720, fill: '#e6d8c6' }),
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => h('path', { key: 'g' + i, d: `M0 ${50 + i * 80} L220 ${30 + i * 80}`, stroke: '#ede2d4', strokeWidth: 1.5 })),
      h('rect', { key: 'pk', x: 52, y: 405, width: 66, height: 78, rx: 20, fill: '#c0d58f', opacity: 0.6 }),
      h('rect', { key: 'pk2', x: 30, y: 105, width: 44, height: 40, rx: 14, fill: '#c0d58f', opacity: 0.45 }),
      h('path', { key: 'lake', d: 'M218 0 C205 90 255 150 240 230 C228 300 262 360 248 430 C236 500 270 560 300 620 C320 660 330 690 345 720 L390 720 L390 690 C360 650 340 600 330 560 C315 500 300 460 310 400 C322 330 290 280 305 220 C318 160 300 80 312 0 Z', fill: '#a9b7c6' }),
      road('M210 100 Q40 360 210 620', 7, 'r1'), road('M15 360 L240 360', 7, 'r2'), road('M232 175 L335 150', 4, 'r3'), road('M226 525 L335 560', 4, 'r4'),
      road('M325 255 Q370 420 345 610', 4, 'r5'), road('M318 0 Q365 90 330 250', 4, 'r6'), road('M60 0 Q30 360 70 720', 3, 'r7')
    ));
  }
  ev(e) {
    const s = this.state, ic = this.ic, p = PARTNERS[e.partner], fav = s.favs.includes(e.id), left = this.leftOf(e);
    const d = Math.hypot(p.x - USER.x, p.y - USER.y) * 0.03;
    return { ...e, x: p.x, y: p.y, left, img: IMG(e.img), priceLabel: brl(e.price), dateLabel: `${e.dow}, ${e.day} dez`, dateTime: `${e.dow}, ${e.day} dez · ${e.time}`,
      dateFull: `${e.dowL}, ${e.day} de dezembro de 2026`, timeRange: `${e.time} às ${e.end}`, dayNum: String(e.day).padStart(2, '0'), dow3: e.dow.toUpperCase(),
      catLabel: catL(e.cats[0]), catLabelUp: catL(e.cats[0]).toUpperCase(), catLabels: e.cats.map(k => ({ label: catL(k) })),
      partnerName: p.name, soldOut: left === 0, notSoldOut: left > 0, fewLeft: left > 0 && left <= 5,
      vagasLabel: left === 0 ? 'Esgotado' : left <= 5 ? `Últimas ${left} vagas` : `${left} de ${e.cap} vagas disponíveis`, vagasColor: left <= 5 ? this.T.accent : this.T.ink2,
      vagasPct: Math.round((e.cap - left) / e.cap * 100) + '%', distKm: d, distLabel: `≈ ${d.toFixed(1).replace('.', ',')} km`,
      favIcon: fav ? ic.heartFill : ic.heart, favColor: fav ? '#8c2f4f' : '#4d2535', favColorT: fav ? (this.T.vip ? '#c0d58f' : '#8c2f4f') : this.T.ink, isFav: fav,
      open: () => this.openEvent(e.id), toggleFav: ev => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.toggleFav(e.id); } };
  }
  pvm(id) {
    const p = PARTNERS[id];
    return { id, ...p, img: IMG(p.img), hasImg: !!p.img, noImg: !p.img, open: () => this.push('parceiro', { id }) };
  }
  fld(val, err, onChange) { return { value: val, err: err || '', hasErr: !!err, bd: err ? '#8c2f4f' : 'rgba(77,37,53,.18)', onChange }; }
  bvm(b) {
    const s = this.state, p = PARTNERS[b.partner], red = s.redeemed[b.id], excl = b.who === 'assinantes', locked = excl && !s.subscribed, open = s.openCond === b.id;
    return { ...b, partnerName: p.name, partnerMeta: `${p.type} · ${p.region}`, mono: p.mono, monoBg: p.bg, pimg: IMG(p.img), hasImg: !!p.img, noImg: !p.img,
      whoLabel: excl ? 'Exclusivo para assinantes' : 'Disponível para todos', whoBg: excl ? '#8c2f4f' : '#c0d58f', whoFg: excl ? '#eee0d1' : '#2d3a47',
      typeLabel: BTYPES[b.type], validLabel: 'Válido até ' + b.valid, condOpen: open, condRot: open ? 'rotate(180deg)' : 'none', condList: b.cond.map(t => ({ t })),
      toggleCond: () => this.setState({ openCond: open ? null : b.id }), redeemed: !!red, notRedeemed: !red, code: red || '',
      btnLabel: locked ? 'Exclusivo para assinantes · Conhecer' : 'Resgatar benefício', btnBg: locked ? 'transparent' : this.T.btn, btnFg: locked ? this.T.accent : this.T.btnFg, btnBd: locked ? this.T.accent : this.T.btn,
      onRedeem: () => this.redeem(b), copy: () => copyText(red || b.code).then(ok => this.toast(ok ? 'Código copiado' : 'Não foi possível copiar')) };
  }
  tvm(t, evm) {
    const s = this.state, e = evm(t.eventId);
    const st = { confirmado: ['Confirmado', '#c0d58f', '#2d3a47'], pendente: ['Aguardando pagamento', '#eee0d1', '#8c2f4f'], utilizado: ['Realizado', '#a9b7c6', '#2d3a47'] }[t.status];
    return { id: t.id, title: t.pastTitle || e.title, img: e.img, date: t.pastDate || e.dateLabel, time: t.pastTime || e.time, region: e.region, partner: e.partnerName,
      qtyLabel: t.qty + (t.qty > 1 ? ' ingressos' : ' ingresso'), confirmed: t.status === 'confirmado', pending: t.status === 'pendente', used: t.status === 'utilizado',
      statusLabel: st[0], statusBg: st[1], statusFg: st[2], code: t.codes[0], qrSm: t.status === 'pendente' ? null : this.qr(t.codes[0], 60),
      open: () => this.openTicket(t.id), agendaLabel: s.agenda[t.id] ? 'Na agenda' : 'Adicionar à agenda', addAgenda: () => this.addAgenda(t.id),
      confirmPix: () => { this.setState(st2 => ({ tickets: st2.tickets.map(x => x.id === t.id ? { ...x, status: 'confirmado' } : x) })); this.toast('Pagamento confirmado. QR Code liberado.'); } };
  }
  theme() {
    return this.state.subscribed
      ? { vip: true, bg: '#1a1216', screen: 'transparent', surf: '#271a20', inp: '#2c1e25', ink: '#eee0d1', ink2: '#bba9b0', ink3: '#9d8b92', accent: '#c0d58f', line: 'rgba(238,224,209,.1)', line2: 'rgba(238,224,209,.26)', tint: 'rgba(238,224,209,.08)', tint2: 'rgba(238,224,209,.16)', bar: 'rgba(26,18,22,.94)', btn: '#c0d58f', btnFg: '#1a1216', logo: 'assets/logo-light.png', info: 'rgba(169,183,198,.14)', infoFg: '#c9d2dc', green: 'rgba(192,213,143,.14)', greenFg: '#c0d58f', pill: 'rgba(192,213,143,.22)', ring: '#c0d58f', discount: '#c0d58f' }
      : { vip: false, bg: '#eee0d1', screen: '#eee0d1', surf: '#f6ede3', inp: '#f7efe5', ink: '#4d2535', ink2: '#6b5660', ink3: '#7a666e', accent: '#8c2f4f', line: 'rgba(77,37,53,.12)', line2: 'rgba(77,37,53,.28)', tint: 'rgba(77,37,53,.07)', tint2: 'rgba(77,37,53,.14)', bar: 'rgba(238,224,209,.95)', btn: '#4d2535', btnFg: '#eee0d1', logo: 'assets/logo-vinho.png', info: 'rgba(169,183,198,.35)', infoFg: '#2d3a47', green: 'rgba(192,213,143,.35)', greenFg: '#2d3a47', pill: 'rgba(192,213,143,.65)', ring: 'rgba(77,37,53,.2)', discount: '#4a6420' };
  }
  starEl(key, size, color, style) {
    const h = React.createElement;
    return h('svg', { key, width: size, height: size, viewBox: '0 0 24 24', style: { position: 'absolute', display: 'block', ...style } },
      h('path', { d: 'M12 2.5c.5 5 4.5 9 9.5 9.5-5 .5-9 4.5-9.5 9.5-.5-5-4.5-9-9.5-9.5 5-.5 9-4.5 9.5-9.5z', fill: color }));
  }
  normalShine() {
    if (this._nshine) return this._nshine;
    const h = React.createElement;
    const S = [[34, 140, 14, '#8c2f4f', 0], [330, 96, 11, '#8c2f4f', 1.6], [300, 410, 18, '#9fb86a', 3.1], [48, 520, 12, '#9fb86a', 2.2], [210, 300, 8, '#8c2f4f', 4.2], [342, 690, 13, '#8c2f4f', .8], [120, 760, 10, '#9fb86a', 3.7], [250, 180, 7, '#9fb86a', 5.1], [90, 330, 7, '#8c2f4f', 2.8], [180, 600, 9, '#8c2f4f', 4.8]];
    const blob = (key, l, t, s, col, dur, del) => h('div', { key, style: { position: 'absolute', left: l, top: t, width: s, height: s, borderRadius: '50%', background: `radial-gradient(circle, ${col}, transparent 68%)`, filter: 'blur(6px)', animation: `affloat ${dur}s ease-in-out ${del}s infinite` } });
    return (this._nshine = h('div', { style: { position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 } },
      blob('g1', -90, -60, 340, 'rgba(192,213,143,.34)', 16, 0),
      blob('g2', 200, 330, 300, 'rgba(140,47,79,.10)', 19, -6),
      blob('g3', -60, 610, 280, 'rgba(192,213,143,.26)', 22, -11),
      h('div', { key: 'sw', style: { position: 'absolute', top: '-20%', bottom: '-20%', left: 0, width: '38%', background: 'linear-gradient(90deg, transparent, rgba(255,252,246,.0) 20%, rgba(255,252,246,.55) 50%, rgba(255,252,246,0) 80%, transparent)', mixBlendMode: 'soft-light', animation: 'afsoft 9s cubic-bezier(.45,.05,.35,1) 1s infinite' } }),
      ...S.map(([l, t, s, c, d], i) => h('div', { key: 'w' + i, style: { position: 'absolute', left: l, top: t, width: s, height: s, animation: `afdrift ${6 + (i % 3) * 2}s ease-in-out ${-i}s infinite` } },
        this.starEl('n' + i, s, c, { left: 0, top: 0, opacity: 0, filter: `drop-shadow(0 0 ${s / 3}px ${c}66)`, animation: `afstar ${5 + (i % 3)}s ease-in-out ${d}s infinite` })))));
  }
  purchaseFx() {
    if (this._pfx) return this._pfx;
    const h = React.createElement; const cols = ['#c0d58f', '#eee0d1', '#8c2f4f', '#a9b7c6'];
    const burst = [...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2, r = 110 + (i % 3) * 40;
      return this.starEl('b' + i, 10 + (i % 3) * 5, cols[i % 2], { left: 'calc(50% - 8px)', top: 70, '--dx': Math.cos(a) * r + 'px', '--dy': Math.sin(a) * r + 'px', '--r': (i % 2 ? 180 : -180) + 'deg', opacity: 0, animation: `afburst 1.4s cubic-bezier(.15,.7,.3,1) ${.1 + (i % 4) * .04}s both` }); });
    const fall = [...Array(26)].map((_, i) => h('span', { key: 'f' + i, style: { position: 'absolute', top: -20, left: ((i * 37) % 100) + '%', width: i % 3 ? 6 : 8, height: i % 3 ? 10 : 8, borderRadius: i % 3 ? 2 : '50%', background: cols[i % 4], '--r': (i % 2 ? 540 : -480) + 'deg', opacity: 0, animation: `affall ${2.4 + (i % 5) * .35}s cubic-bezier(.3,.2,.6,1) ${.3 + (i % 7) * .18}s both` } }));
    const twinkle = [[30, 180], [340, 230], [60, 420], [320, 470], [190, 40]].map(([l, t], i) => this.starEl('t' + i, 12, '#c0d58f', { left: l, top: t, opacity: 0, animation: `afstar 3.2s ease-in-out ${1.6 + i * .5}s infinite` }));
    return (this._pfx = h('div', { style: { position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 3, overflow: 'hidden' } }, ...burst, ...fall, ...twinkle));
  }
  shine() {
    if (this._shine) return this._shine;
    const h = React.createElement;
    const dots = [[38, 120, 0], [312, 88, 1.1], [210, 210, 2.3], [70, 330, .6], [340, 300, 1.8], [150, 450, 2.9], [290, 520, .3], [52, 600, 1.4], [230, 660, 2.1], [345, 720, .9], [120, 760, 2.6], [260, 400, 1.6]];
    return (this._shine = h('div', { style: { position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0,
      background: 'radial-gradient(110% 55% at 15% -5%, rgba(140,47,79,.42), transparent 62%), radial-gradient(80% 45% at 105% 105%, rgba(192,213,143,.13), transparent 60%), linear-gradient(180deg,#1e141a,#140e11)' } },
      h('div', { key: 'g', style: { position: 'absolute', left: '40%', top: '28%', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(238,224,209,.07), transparent 65%)', animation: 'afglow 9s ease-in-out infinite' } }),
      h('div', { key: 's1', style: { position: 'absolute', top: '-25%', bottom: '-25%', left: 0, width: '45%', background: 'linear-gradient(90deg, transparent 0%, rgba(238,224,209,.05) 35%, rgba(255,250,240,.16) 50%, rgba(238,224,209,.05) 65%, transparent 100%)', animation: 'afsweep 7s cubic-bezier(.45,.05,.35,1) infinite' } }),
      h('div', { key: 's2', style: { position: 'absolute', top: '-25%', bottom: '-25%', left: 0, width: '18%', background: 'linear-gradient(90deg, transparent, rgba(192,213,143,.10), transparent)', animation: 'afsweep 7s cubic-bezier(.45,.05,.35,1) 1.2s infinite' } }),
      ...dots.map(([x, y, d], i) => h('span', { key: 'd' + i, style: { position: 'absolute', left: x, top: y, width: i % 3 ? 2 : 3, height: i % 3 ? 2 : 3, borderRadius: '50%', background: i % 4 ? '#fff6ea' : '#c0d58f', boxShadow: '0 0 8px 2px rgba(255,246,234,.55)', animation: `aftwinkle ${2.6 + (i % 3) * .7}s ease-in-out ${d}s infinite` } }))
    ));
  }
  renderVals() {
    const s = this.state; const T = this.T = this.theme(); if (!this.ic) this.ic = this.makeIcons(); const ic = this.ic;
    const price = this.props.subscriptionPrice ?? '79,90';
    const top = s.stack[s.stack.length - 1]; const tt = top ? top.type : null; const app = s.phase === 'app'; const user = s.user; const logged = !!user;
    const show = { splash: s.phase === 'splash', onboarding: s.phase === 'onboarding', home: app && !tt && s.tab === 'inicio', explore: app && !tt && s.tab === 'explorar',
      tickets: app && !tt && s.tab === 'ingressos', benefits: app && !tt && s.tab === 'beneficios', profile: app && !tt && s.tab === 'perfil', tabbar: app && !tt };
    ['event', 'checkout', 'ticket', 'assinatura', 'subflow', 'parceiro', 'mapa', 'alo', 'auth', 'favoritos', 'historico', 'config', 'ajuda', 'editar'].forEach(k => show[k] = app && tt === k);
    const themed = show.home || show.explore || show.tickets || show.benefits || show.profile || ['parceiro', 'favoritos', 'historico', 'config', 'ajuda', 'editar'].includes(tt) || (tt === 'checkout' && s.co && s.co.status !== 'done');
    const vipChrome = s.subscribed && themed; const dark = (s.subscribed && themed) || show.splash || ['event', 'ticket', 'assinatura', 'alo'].includes(tt) || (tt === 'checkout' && s.co && s.co.status === 'done') || (tt === 'subflow' && s.sf && s.sf.step === 'success');
    this._chrome = vipChrome ? T.bg : dark ? '#4d2535' : '#eee0d1';
    const evs = EVENTS.map(e => this.ev(e)); const evm = id => evs.find(e => e.id === id);
    const back = () => this.pop();
    // onboarding
    const OB = [
      { kicker: 'DESCOBRIR', title: 'Descubra experiências além da rotina.', text: 'Oficinas, jantares, música e encontros selecionados para você trocar o automático por algo novo.', img: IMG('vinho') },
      { kicker: 'CONECTAR', title: 'Encontre atividades e pessoas em Brasília.', text: 'Experiências presenciais em grupos pequenos, com parceiros locais da cidade.', img: IMG('sunset') },
      { kicker: 'VIVER', title: 'Viva mais a cidade, do seu jeito.', text: 'Compre ingressos avulsos quando quiser. Se fizer sentido, a assinatura traz benefícios extras.', img: IMG('catedral') }
    ];
    const ob = { ...OB[s.ob], num: `0${s.ob + 1} / 03`, isLast: s.ob === 2, notLast: s.ob < 2 };
    // home
    const hr = new Date().getHours(); const first = user ? user.name.split(' ')[0] : '';
    const greet = (hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite');
    const byDate = [...evs].sort((a, b) => (a.dk + String(parseInt(a.time)).padStart(2, '0')).localeCompare(b.dk + String(parseInt(b.time)).padStart(2, '0')));
    const nearby = [...evs].sort((a, b) => a.distKm - b.distKm).slice(0, 3);
    const markersOf = list => list.map(e => ({ left: e.x + 'px', top: e.y + 'px', title: e.title }));
    // explore
    const nq = norm(s.q.trim());
    const dateOk = e => s.fDate === 'all' || (s.fDate === 'hoje' && e.dk === todayInfo().iso) || (s.fDate === 'fds' && (e.dk === '2026-12-05' || e.dk === '2026-12-06')) || (s.fDate === 'semana' && e.dk >= '2026-12-07' && e.dk <= '2026-12-13');
    const priceOk = e => s.fPrice === 'all' || (s.fPrice === 'ate50' && e.price <= 50) || (s.fPrice === '50a100' && e.price > 50 && e.price <= 100) || (s.fPrice === 'mais100' && e.price > 100);
    const results = byDate.filter(e => (s.cat === 'todos' || e.cats.includes(s.cat)) && dateOk(e) && priceOk(e) && (s.fRegion === 'all' || e.region === s.fRegion)
      && (!nq || norm([e.title, e.partnerName, e.region, ...e.cats.map(catL), e.short].join(' ')).includes(nq)));
    const FG = [
      { key: 'fDate', title: 'Data', opts: [['all', 'Qualquer data'], ['hoje', 'Hoje'], ['fds', 'Fim de semana · 5 e 6 dez'], ['semana', 'Semana que vem · 7 a 13 dez']] },
      { key: 'fRegion', title: 'Região', opts: [['all', 'Todas'], ...[...new Set(EVENTS.map(e => e.region))].map(r => [r, r])] },
      { key: 'fPrice', title: 'Faixa de preço', opts: [['all', 'Qualquer valor'], ['ate50', 'Até R$ 50'], ['50a100', 'R$ 50 a R$ 100'], ['mais100', 'Acima de R$ 100']] }
    ];
    const activeFilters = FG.filter(g => s[g.key] !== 'all').map(g => ({ label: g.opts.find(o => o[0] === s[g.key])[1], onRemove: () => this.setState({ [g.key]: 'all' }) }));
    const showCatGrid = s.cat === 'todos' && !nq && !activeFilters.length;
    const clearFilters = () => this.setState({ fDate: 'all', fRegion: 'all', fPrice: 'all', cat: 'todos', q: '' });
    const surprise = () => { const pool = evs.filter(e => e.notSoldOut); this.openEvent(pool[Math.floor(Math.random() * pool.length)].id); };
    // event
    let ev = null;
    if (show.event || show.checkout) {
      const e = evm(show.event ? top.id : s.co.eventId); const p = this.pvm(e.partner); const wl = !!s.waitlist[e.id];
      ev = { ...e, partner: p, mapLeft: (175 - e.x) + 'px', mapTop: (85 - e.y) + 'px', hasPerk: !!e.perk, perkTitle: s.subscribed ? 'Seu benefício de assinante' : 'Vantagem para assinantes AFORA',
        perkNote: s.subscribed ? 'Aplicado automaticamente na compra.' : 'É um bônus opcional. A compra avulsa continua disponível para todos.', showSubLink: !s.subscribed,
        incl: e.incl.map(t => ({ t })), cond: e.cond.map(t => ({ t })),
        ctaLabel: e.soldOut ? (wl ? 'Na lista de espera' : 'Avise-me se abrir vaga') : 'Garantir ingresso', ctaBg: e.soldOut ? (wl ? '#c0d58f' : '#8c2f4f') : T.btn, ctaFg: e.soldOut ? (wl ? '#2d3a47' : '#eee0d1') : T.btnFg,
        cta: () => { if (!e.soldOut) return this.startCheckout(e.id); this.setState(st => ({ waitlist: { ...st.waitlist, [e.id]: !wl } })); this.toast(wl ? 'Você saiu da lista de espera' : 'Avisaremos se abrir uma vaga (demonstrativo)'); },
        share: () => this.share(e.title, `${e.title} · ${e.dateTime} · ${e.region}. ${e.short}`), openMap: () => this.openMap({ sel: 'ev-' + e.id }) };
    }
    // checkout
    let co = null, cf = null;
    if (s.co) {
      const c = s.co, e = evm(c.eventId), max = Math.max(1, Math.min(4, e.left || 1));
      const sub = e.price * c.qty, disc = s.subscribed && e.disc ? sub * e.disc : 0, total = sub - disc; const err = c.err || {};
      const set = (k, fn) => ev2 => { const v = fn ? fn(ev2.target.value) : ev2.target.value; this.setState(st => ({ co: { ...st.co, [k]: v, err: { ...st.co.err, [k]: '' } } })); };
      cf = { aname: this.fld(c.aname, err.aname, set('aname')), aemail: this.fld(c.aemail, err.aemail, set('aemail')), apass: this.fld(c.apass, err.apass, set('apass')),
        fullName: this.fld(c.fullName, err.fullName, set('fullName')), cpf: this.fld(c.cpf, err.cpf, set('cpf', mCpf)), phone: this.fld(c.phone, err.phone, set('phone', mPhone)),
        cardNum: this.fld(c.cardNum, err.cardNum, set('cardNum', mCard)), cardExp: this.fld(c.cardExp, err.cardExp, set('cardExp', mExp)), cardCvv: this.fld(c.cardCvv, err.cardCvv, set('cardCvv', v => v.replace(/\D/g, '').slice(0, 3))), cardName: this.fld(c.cardName, err.cardName, set('cardName')) };
      const form = c.status === 'form';
      const tk = c.ticketId ? s.tickets.find(t => t.id === c.ticketId) : null;
      co = { ev: e, step: c.step, steps: [1, 2, 3, 4].map(i => ({ bg: i <= c.step ? this.T.btn : this.T.tint2 })), stepLabel: `Etapa ${c.step} de 4 · ${['Quantidade', 'Identificação', 'Seus dados', 'Pagamento'][c.step - 1]}`,
        isForm: form, is1: form && c.step === 1, is2: form && c.step === 2, is3: form && c.step === 3, is4: form && c.step === 4,
        isLoading: c.status === 'loading' || c.status === 'authLoading', loadingTitle: c.status === 'authLoading' ? 'Entrando na sua conta…' : 'Processando pagamento…', loadingSub: c.status === 'authLoading' ? 'Autenticação demonstrativa.' : 'Simulação. Nenhum valor real é cobrado.',
        isError: c.status === 'error', isSuccess: c.status === 'success', isDone: c.status === 'done', notDone: c.status !== 'done',
        qty: c.qty, unitLabel: `${brl(e.price)} por pessoa`, lineLabel: `${c.qty} × ${brl(e.price)}`, subtotalLabel: brl(sub), hasDiscount: disc > 0, discountLabel: '− ' + brl(disc), totalLabel: brl(total),
        decOp: c.qty > 1 ? 1 : 0.35, incOp: c.qty < max ? 1 : 0.35, dec: () => c.qty > 1 && this.setCo({ qty: c.qty - 1 }), inc: () => c.qty < max && this.setCo({ qty: c.qty + 1 }),
        vagasNote: `Até ${max} ${max > 1 ? 'ingressos' : 'ingresso'} por pedido · ${e.left} vagas restantes`, showSubHint: !s.subscribed && !!e.disc,
        logged, notLogged: !logged, userName: user ? user.name : '', userEmail: user ? user.email : '', isSignup: c.am === 'signup',
        amLogin: { bg: c.am === 'login' ? this.T.btn : 'transparent', fg: c.am === 'login' ? this.T.btnFg : this.T.ink, on: () => this.setCo({ am: 'login', err: {} }) },
        amSignup: { bg: c.am === 'signup' ? this.T.btn : 'transparent', fg: c.am === 'signup' ? this.T.btnFg : this.T.ink, on: () => this.setCo({ am: 'signup', err: {} }) },
        switchUser: () => { this.setState(st => ({ user: null, subscribed: false, tickets: st.tickets.filter(t => !t.id.startsWith('t-')) })); },
        participants: [...Array(Math.max(0, c.qty - 1))].map((_, i) => ({ label: `Participante ${i + 2}`, ...this.fld(c.names[i] || '', err['n' + i], ev2 => { const v = ev2.target.value; this.setState(st => { const names = [...st.co.names]; names[i] = v; return { co: { ...st.co, names, err: { ...st.co.err, ['n' + i]: '' } } }; }); }) })),
        hasParticipants: c.qty > 1,
        payOpts: [['pix', 'Pix', 'Aprovação imediata', ic.pix], ['card', 'Cartão de crédito', 'Em até 1× sem juros', ic.card]].map(([k, l, sub2, icon]) => ({ label: l, sub: sub2, icon, bd: c.pay === k ? this.T.ink : this.T.line2, dot: c.pay === k ? this.T.btn : 'transparent', on: () => this.setCo({ pay: k, err: {} }) })),
        isCard: c.pay === 'card', isPix: c.pay === 'pix', failBg: c.fail ? '#8c2f4f' : 'transparent', failBd: c.fail ? '#8c2f4f' : T.line2, failOn: c.fail,
        toggleFail: () => this.setCo({ fail: !c.fail }),
        fillTest: () => this.setCo({ cardNum: '4242 4242 4242 4242', cardExp: '12/29', cardCvv: '123', cardName: (c.fullName || 'Marina Alves').toUpperCase(), err: {} }),
        fillData: () => this.setCo({ cpf: '123.456.789-09', phone: '(61) 99999-0000', names: c.names.map((n, i) => n || ['Júlia Rocha', 'Pedro Lima', 'Ana Souza'][i]).concat([...Array(Math.max(0, c.qty - 1 - c.names.length))].map((_, i) => ['Júlia Rocha', 'Pedro Lima', 'Ana Souza'][c.names.length + i])), err: {} }),
        nextLabel: c.step === 4 ? `Pagar ${brl(total)}` : (c.step === 2 && !logged ? (c.am === 'signup' ? 'Criar conta e continuar' : 'Entrar e continuar') : 'Continuar'),
        next: () => this.coNext(), back: () => this.coBack(), close: () => this.pop(), retry: () => { this.setCo({ fail: false }); this.pay(); }, changePay: () => this.setCo({ status: 'form', step: 4, fail: false }),
        codes: tk ? tk.codes.map(code => ({ code })) : [], qtyLabel: c.qty + (c.qty > 1 ? ' ingressos' : ' ingresso'),
        viewTicket: () => { const id = c.ticketId; this.setState({ tab: 'ingressos', stack: [{ type: 'ticket', id }], tkIdx: 0, co: null }); },
        addAgenda: () => this.addAgenda(c.ticketId), agendaLabel: s.agenda[c.ticketId] ? 'Na agenda' : 'Adicionar à agenda', goHome: () => this.setState({ tab: 'inicio', stack: [], co: null }) };
    }
    // tickets
    const myT = logged ? s.tickets : [];
    const upcoming = myT.filter(t => !t.past).map(t => this.tvm(t, evm)); const past = myT.filter(t => t.past).map(t => this.tvm(t, evm));
    const tabSeg = (k, l) => ({ label: l, bg: s.tTab === k ? this.T.btn : 'transparent', fg: s.tTab === k ? this.T.btnFg : this.T.ink, on: () => this.setState({ tTab: k }) });
    let tk = null;
    if (show.ticket) {
      const t = s.tickets.find(x => x.id === top.id); const v = this.tvm(t, evm); const i = Math.min(s.tkIdx, t.qty - 1);
      tk = { ...v, idx: i, code: t.codes[i], holder: t.names[i] || (user ? user.name : ''), qr: this.qr(t.codes[i], 176), multi: t.qty > 1, idxLabel: `Ingresso ${i + 1} de ${t.qty}`,
        prevOp: i > 0 ? 1 : 0.3, nextOp: i < t.qty - 1 ? 1 : 0.3, prev: () => i > 0 && this.setState({ tkIdx: i - 1 }), next: () => i < t.qty - 1 && this.setState({ tkIdx: i + 1 }),
        notPending: !v.pending, stamp: `UTILIZADO · ${v.date.split(', ')[1] || ''}`.toUpperCase(), share: () => this.share(v.title, `Vou em ${v.title} · ${v.date} · ${v.time} · ${v.region}. Bora sair do automático?`), openEvent: () => this.openEvent(t.eventId) };
    }
    // benefits
    const blist = BENEFITS.filter(b => (s.bWho === 'all' || b.who === s.bWho) && (s.bType === 'all' || b.type === s.bType)).map(b => this.bvm(b));
    const seg = (key, k, l) => ({ label: l, bg: s[key] === k ? this.T.btn : 'transparent', fg: s[key] === k ? this.T.btnFg : this.T.ink, bd: s[key] === k ? this.T.btn : this.T.line2, on: () => this.setState({ [key]: k }) });
    let rs = null;
    if (s.rs) { const b = this.bvm(BENEFITS.find(x => x.id === s.rs.id)); rs = { ...b, isConfirm: s.rs.status === 'confirm', isLoading: s.rs.status === 'loading', isDone: s.rs.status === 'done', confirm: () => this.rsConfirm(), close: () => this.setState({ rs: null }) }; }
    // partner
    let pt = null;
    if (show.parceiro) {
      const p = this.pvm(top.id);
      pt = { ...p, events: evs.filter(e => e.partner === p.id), hasEvents: evs.some(e => e.partner === p.id), benefits: BENEFITS.filter(b => b.partner === p.id).map(b => this.bvm(b)), hasBenefits: BENEFITS.some(b => b.partner === p.id),
        mapLeft: (175 - p.x) + 'px', mapTop: (75 - p.y) + 'px', openMap: () => this.openMap({ sel: (evs.find(e => e.partner === p.id) ? 'ev-' + evs.find(e => e.partner === p.id).id : 'pt-' + p.id), cat: evs.find(e => e.partner === p.id) ? 'all' : 'parceiros' }) };
    }
    // map
    const allMk = [
      ...evs.map(e => ({ key: 'ev-' + e.id, kind: 'event', cats: e.cats, x: e.x, y: e.y, title: e.title, img: e.img, label: e.catLabel, meta: `${e.dateTime} · ${e.region}`, action: 'Ver experiência', go: () => this.openEvent(e.id) })),
      ...Object.keys(PARTNERS).map(id => { const p = PARTNERS[id]; return { key: 'pt-' + id, kind: 'partner', x: p.x, y: p.y, title: p.name, img: IMG(p.img), label: 'Parceiro AFORA', meta: `${p.type} · ${p.region}`, action: 'Conhecer parceiro', go: () => this.push('parceiro', { id }), hasEvent: EVENTS.some(e => e.partner === id) }; }),
      ...CABINES.map(c => ({ key: 'cb-' + c.id, kind: 'cabine', x: c.x, y: c.y, title: c.title, img: IMG('cabine'), label: 'Cabine ALÔ, AFORA?', meta: 'Toca toda segunda-feira · local fictício', action: 'Abrir campanha', go: () => this.push('alo') }))
    ];
    const mc = s.mapCat;
    const vis = allMk.filter(m => mc === 'all' ? (m.kind !== 'partner' || !m.hasEvent) : mc === 'parceiros' ? m.kind === 'partner' : mc === 'cabines' ? m.kind === 'cabine' : (m.kind === 'event' && m.cats.includes(mc)));
    const markers = vis.map(m => { const sel = s.mapSel === m.key; return { ...m, left: m.x + 'px', top: m.y + 'px', isEvent: m.kind === 'event', isPartner: m.kind === 'partner', isCabine: m.kind === 'cabine',
      bg: sel ? '#8c2f4f' : (m.kind === 'partner' ? '#2d3a47' : '#4d2535'), scale: sel ? 'scale(1.25)' : 'scale(1)', z: sel ? 5 : 1, onClick: () => this.setState({ mapSel: m.key }) }; });
    const selM = allMk.find(m => m.key === s.mapSel && vis.some(v => v.key === m.key));
    const mapChips = [['all', 'Tudo'], ['gastronomia', 'Gastronomia'], ['arte', 'Arte'], ['musica', 'Música'], ['arlivre', 'Ao ar livre'], ['encontros', 'Encontros'], ['parceiros', 'Parceiros'], ['cabines', 'Cabines ALÔ']]
      .map(([k, l]) => ({ label: l, bg: mc === k ? '#4d2535' : 'rgba(246,237,227,.96)', fg: mc === k ? '#eee0d1' : '#4d2535', on: () => this.setState({ mapCat: k, mapSel: null }) }));
    const mapLabels = [['NOROESTE', 70, 180], ['ASA NORTE', 200, 232], ['ASA SUL', 205, 548], ['SUDOESTE', 58, 608], ['EIXO MONUMENTAL', 75, 378], ['LAGO NORTE', 352, 78], ['LAGO SUL', 352, 400], ['PARQUE', 85, 492]].map(([t, x, y]) => ({ t, left: x + 'px', top: y + 'px' }));
    // alo
    const a = s.alo;
    const invites = INVITES.map((iv, i) => { const e = evm(iv.eventId); return { num: 'Nº 0' + (i + 1), revealed: !!a.revealed[i], hidden: !a.revealed[i], title: e.title, img: e.img, meta: e.dateTime, region: e.region, price: e.priceLabel, extra: iv.extra,
      reveal: () => this.setAlo({ revealed: { ...this.state.alo.revealed, [i]: true } }), open: () => this.openEvent(e.id) }; });
    const allRevealed = INVITES.every((_, i) => a.revealed[i]);
    // profile & misc
    const activeT = upcoming.length; const pastN = past.length; const redeemedN = Object.keys(s.redeemed).length;
    const menuAll = [
      { icon: ic.ticket, label: 'Meus ingressos', meta: logged ? `${activeT} ${activeT === 1 ? 'próximo' : 'próximos'}` : '', onClick: () => this.goTab('ingressos'), need: true },
      { icon: ic.star, label: 'Minha assinatura', meta: s.subscribed ? 'Ativa' : 'Não assinante', onClick: () => this.push('assinatura') },
      { icon: ic.gift, label: 'Meus benefícios', meta: `${redeemedN} ${redeemedN === 1 ? 'resgatado' : 'resgatados'}`, onClick: () => this.goTab('beneficios'), need: true },
      { icon: ic.heart, label: 'Eventos favoritos', meta: String(s.favs.length), onClick: () => this.push('favoritos') },
      { icon: ic.history, label: 'Histórico de experiências', meta: `${pastN} ${pastN === 1 ? 'vivida' : 'vividas'}`, onClick: () => this.push('historico'), need: true },
      { icon: ic.gear, label: 'Configurações', meta: '', onClick: () => this.push('config') },
      { icon: ic.help, label: 'Ajuda e suporte', meta: '', onClick: () => this.push('ajuda') }
    ];
    const tg = on => ({ bg: on ? this.T.btn : this.T.tint2, knob: on ? '22px' : '2px' });
    const ed = s.ed || {};
    const edSet = k => e2 => { const v = e2.target.value; this.setState(st => ({ ed: { ...st.ed, [k]: v, err: { ...(st.ed.err || {}), [k]: '' } } })); };
    const auth = s.auth || { err: {} };
    const auSet = k => e2 => { const v = e2.target.value; this.setState(st => ({ auth: { ...st.auth, [k]: v, err: { ...st.auth.err, [k]: '' } } })); };
    const sf = s.sf || {};
    const tabsDef = [['inicio', 'Início', ic.home], ['explorar', 'Explorar', ic.explore], ['ingressos', 'Ingressos', ic.ticket], ['beneficios', 'Benefícios', ic.gift], ['perfil', 'Perfil', ic.user]];
    return {
      ic, show, th: T, vipShine: this.shine(), normalShine: this.normalShine(), isNormal: !T.vip, purchaseFx: this.purchaseFx(), statusColor: dark ? '#eee0d1' : '#4d2535', back, price, logged, notLogged: !logged, subscribed: s.subscribed, notSubscribed: !s.subscribed,
      user: user ? { ...user, first, initials: user.name.split(' ').map(x => x[0]).slice(0, 2).join('') } : { name: '', email: '', first: '' },
      toast: s.toast, hasToast: !!s.toast, toastBottom: show.tabbar ? '100px' : '40px',
      splash: { opacity: s.splashIn ? 1 : 0, shift: s.splashIn ? 'translateY(0)' : 'translateY(14px)', imgOpacity: s.splashIn ? 0.9 : 0, imgScale: s.splashIn ? 'scale(1)' : 'scale(1.08)' },
      skipSplash: () => this.setState(st => ({ phase: st.seenOnboarding ? 'app' : 'onboarding' })),
      ob, obDots: [0, 1, 2].map(i => ({ w: i === s.ob ? '22px' : '6px', bg: i === s.ob ? this.T.btn : this.T.line2 })),
      obNext: () => this.setState({ ob: s.ob + 1 }), goExplore: () => this.setState({ phase: 'app', tab: 'inicio', stack: [], seenOnboarding: true }),
      obSignup: () => { this.setState({ seenOnboarding: true }); this.openAuth('signup'); }, obLogin: () => { this.setState({ seenOnboarding: true }); this.openAuth('login'); },
      tabItems: tabsDef.map(([k, l, icon]) => ({ label: l, icon, color: s.tab === k ? T.ink : T.ink3, weight: s.tab === k ? 700 : 500, pill: s.tab === k ? T.pill : 'transparent', onClick: () => this.goTab(k) })),
      // home
      greeting: logged ? `${greet}, ${first}.` : 'O que vamos viver esta semana?', todayLabel: todayInfo().label,
      hero: evm('e2'), discover: ['e1', 'e3', 'e7', 'e8', 'e4'].map(evm), happening: byDate.slice(0, 5),
      moods: MOODS.map(m => { const n = EVENTS.filter(e => e.cats.includes(m.cat)).length; return { ...m, catLabel: catL(m.cat), count: `${n} ${n === 1 ? 'experiência' : 'experiências'}`, onClick: () => this.exploreCat(m.cat) }; }),
      nearby, nearMarkers: markersOf(evs), mapBase: this.mapBase(),
      partnersRow: Object.keys(PARTNERS).map(id => this.pvm(id)),
      openSearch: () => this.setState({ tab: 'explorar', stack: [] }, () => setTimeout(() => this.searchRef.current && this.searchRef.current.focus(), 60)),
      openLocation: () => this.toast('Por enquanto, a AFORA está disponível apenas em Brasília.'),
      goProfile: () => this.goTab('perfil'), goExploreTab: () => this.setState({ tab: 'explorar', stack: [], cat: 'todos' }), goBenefits: () => this.goTab('beneficios'),
      openAlo: () => this.push('alo'), openMapHome: () => this.openMap(), openSub: () => this.push('assinatura'), login: () => this.openAuth('login'), signup: () => this.openAuth('signup'),
      // explore
      q: s.q, hasQ: !!s.q, onQ: e2 => this.setState({ q: e2.target.value }), clearQ: () => this.setState({ q: '' }), searchRef: this.searchRef,
      catChips: CATS.map(c => ({ label: c.l, bg: s.cat === c.k ? this.T.btn : 'transparent', fg: s.cat === c.k ? this.T.btnFg : this.T.ink, bd: s.cat === c.k ? this.T.btn : this.T.line2, on: () => this.setState({ cat: c.k }) })),
      showCatGrid, catGrid: CATS.slice(1).map(c => { const n = EVENTS.filter(e => e.cats.includes(c.k)).length; return { label: c.l, img: IMG(c.img), count: `${n} ${n === 1 ? 'experiência' : 'experiências'}`, on: () => this.setState({ cat: c.k }) }; }),
      results, noResults: results.length === 0, hasResults: results.length > 0,
      resultTitle: showCatGrid ? 'Todas as experiências' : `${results.length} ${results.length === 1 ? 'experiência encontrada' : 'experiências encontradas'}`,
      activeFilters, hasActiveFilters: activeFilters.length > 0, filterCount: activeFilters.length, hasFilterCount: activeFilters.length > 0,
      clearFilters, surprise, filterSheet: s.filterSheet, openFilters: () => this.setState({ filterSheet: true }), closeFilters: () => this.setState({ filterSheet: false }),
      filterGroups: FG.map(g => ({ title: g.title, opts: g.opts.map(([k, l]) => ({ label: l, bg: s[g.key] === k ? this.T.btn : 'transparent', fg: s[g.key] === k ? this.T.btnFg : this.T.ink, bd: s[g.key] === k ? this.T.btn : this.T.line2, on: () => this.setState({ [g.key]: k }) })) })),
      filterApply: `Ver ${results.length} ${results.length === 1 ? 'experiência' : 'experiências'}`, resetFilters: () => this.setState({ fDate: 'all', fRegion: 'all', fPrice: 'all' }),
      ev, co, cf,
      // tickets
      tSegs: [tabSeg('proximos', 'Próximos'), tabSeg('realizados', 'Realizados')], upcoming, past,
      ticketsNeedLogin: !logged, showUpcoming: logged && s.tTab === 'proximos', showPast: logged && s.tTab === 'realizados',
      noUpcoming: logged && s.tTab === 'proximos' && !upcoming.length, noPast: logged && s.tTab === 'realizados' && !past.length, tk,
      // subscription
      subPerks: ['Duas experiências presenciais mensais.', 'Um brinde físico mensal.', 'Descontos nos demais eventos.', 'Cupons e benefícios de parceiros.', 'Acesso antecipado à programação.'].map(t => ({ t })),
      subscribe: () => this.subscribe(), confirmCancel: s.confirmCancel, notConfirmCancel: !s.confirmCancel, noSel: !selM, askCancel: () => this.setState({ confirmCancel: true }), keepSub: () => this.setState({ confirmCancel: false }),
      doCancel: () => { this.setState({ subscribed: false, confirmCancel: false }); this.toast('Assinatura cancelada (demonstrativo)'); },
      continueFree: () => this.setState({ tab: 'explorar', stack: [] }),
      sf: { isConfirm: sf.step === 'confirm', isLoading: sf.step === 'loading', isSuccess: sf.step === 'success', err: sf.err || '', hasErr: !!sf.err,
        termsBg: sf.terms ? this.T.btn : 'transparent', termsBd: sf.terms ? '#4d2535' : 'rgba(77,37,53,.4)', termsOn: !!sf.terms, toggleTerms: () => this.setState(st => ({ sf: { ...st.sf, terms: !st.sf.terms, err: '' } })),
        payOpts: [['card', 'Cartão de crédito', '•••• 4242 · demonstrativo', ic.card], ['pix', 'Pix Automático', 'Débito mensal recorrente', ic.pix]].map(([k, l, d, icon]) => ({ label: l, sub: d, icon, bd: sf.pay === k ? this.T.ink : this.T.line2, dot: sf.pay === k ? this.T.btn : 'transparent', on: () => this.setState(st => ({ sf: { ...st.sf, pay: k } })) })),
        confirm: () => this.sfConfirm(), toBenefits: () => this.goTab('beneficios'), toHome: () => this.goTab('inicio') },
      // benefits
      bWhoSegs: [seg('bWho', 'all', 'Todos'), seg('bWho', 'todos', 'Para todos'), seg('bWho', 'assinantes', 'Assinantes')],
      bTypeChips: [seg('bType', 'all', 'Todos os tipos'), seg('bType', 'cupom', 'Cupons'), seg('bType', 'desconto', 'Descontos'), seg('bType', 'brinde', 'Brindes'), seg('bType', 'experiencia', 'Experiências')],
      blist, noBenefits: !blist.length, rs, hasRs: !!rs, pt,
      // map
      markers, mapChips, mapLabels, hasSel: !!selM, sel: selM || {}, closeSel: () => this.setState({ mapSel: null }), userLeft: USER.x + 'px', userTop: USER.y + 'px',
      // alo
      invites, allRevealed, notAllRevealed: !allRevealed, revealAll: () => this.setAlo({ revealed: { 0: true, 1: true, 2: true } }),
      alo: { code: a.code, err: a.err, hasErr: !!a.err, ok: a.ok, notOk: !a.ok, scanning: a.scanning, notScanning: !a.scanning, okEvent: evm('e2'), bd: a.err ? '#c0d58f' : 'rgba(238,224,209,.3)' },
      onAloCode: e2 => this.setAlo({ code: e2.target.value.toUpperCase(), err: '' }),
      submitAlo: () => { const c = this.state.alo.code.replace(/\s/g, ''); if (c === ALO_CODE || c === 'ALO0612') this.setAlo({ ok: true, err: '' }); else this.setAlo({ err: c ? 'Código não encontrado. Confira o bilhete e tente de novo.' : 'Digite o código impresso no bilhete.' }); },
      scanAlo: () => { this.setAlo({ scanning: true }); this.later(() => this.setAlo({ scanning: false, ok: true, code: ALO_CODE }), 2300); },
      cancelScan: () => this.setAlo({ scanning: false }), resetAlo: () => this.setAlo({ ok: false, code: '' }),
      openCabines: () => this.openMap({ cat: 'cabines' }), openOkEvent: () => this.openEvent('e2'),
      // profile
      menu: menuAll.filter(m => logged || !m.need).map(m => ({ ...m, hasMeta: !!m.meta })),
      logout: () => this.logout(), subLabel: s.subscribed ? 'Assinatura AFORA ativa' : 'Você não possui assinatura',
      openEdit: () => { this.setState(st => ({ ed: { name: st.user.name, email: st.user.email, bairro: st.user.bairro, interests: st.user.interests, err: {} }, stack: [...st.stack, { type: 'editar' }] })); },
      ef: { name: this.fld(ed.name || '', (ed.err || {}).name, edSet('name')), email: this.fld(ed.email || '', (ed.err || {}).email, edSet('email')) },
      bairros: ['Asa Sul', 'Asa Norte', 'Lago Sul', 'Lago Norte', 'Sudoeste', 'Noroeste', 'Outra região'].map(b => ({ label: b, bg: ed.bairro === b ? this.T.btn : 'transparent', fg: ed.bairro === b ? this.T.btnFg : this.T.ink, bd: ed.bairro === b ? this.T.btn : this.T.line2, on: () => this.setState(st => ({ ed: { ...st.ed, bairro: b } })) })),
      interests: CATS.slice(1).map(c => { const on = (ed.interests || []).includes(c.k); return { label: c.l, bg: on ? '#8c2f4f' : 'transparent', fg: on ? '#eee0d1' : this.T.ink, bd: on ? '#8c2f4f' : 'rgba(77,37,53,.25)', on: () => this.setState(st => ({ ed: { ...st.ed, interests: on ? st.ed.interests.filter(x => x !== c.k) : [...st.ed.interests, c.k] } })) }; }),
      saveEdit: () => { const e2 = this.state.ed, err = {}; if (e2.name.trim().length < 3) err.name = 'Informe seu nome'; if (!/^\S+@\S+\.\S+$/.test(e2.email)) err.email = 'Informe um e-mail válido'; if (Object.keys(err).length) return this.setState({ ed: { ...e2, err } }); this.setState(st => ({ user: { ...st.user, name: e2.name.trim(), email: e2.email, bairro: e2.bairro, interests: e2.interests }, stack: st.stack.slice(0, -1) })); this.toast('Perfil atualizado'); },
      changePhoto: () => this.toast('Upload de foto demonstrativo, sem integração'),
      favList: evs.filter(e => e.isFav), noFavs: !evs.some(e => e.isFav),
      faq: FAQ.map((f, i) => ({ ...f, open: s.faq === i, rot: s.faq === i ? 'rotate(180deg)' : 'none', on: () => this.setState({ faq: s.faq === i ? null : i }) })),
      support: () => this.toast('Canal de atendimento demonstrativo, sem integração'),
      tgNotif: { ...tg(s.notif), on: () => this.setState({ notif: !s.notif }) }, tgAlo: { ...tg(s.aloNotif), on: () => this.setState({ aloNotif: !s.aloNotif }) },
      // auth
      au: { title: auth.mode === 'signup' ? 'Crie sua conta' : 'Que bom te ver por aqui', sub: auth.mode === 'signup' ? 'Leva menos de um minuto. Você não precisa assinar nada para usar a AFORA.' : 'Entre para ver seus ingressos, favoritos e benefícios.',
        isSignup: auth.mode === 'signup', loading: !!auth.loading, notLoading: !auth.loading, btn: auth.mode === 'signup' ? 'Criar conta' : 'Entrar',
        segLogin: { bg: auth.mode !== 'signup' ? this.T.btn : 'transparent', fg: auth.mode !== 'signup' ? this.T.btnFg : this.T.ink, on: () => this.setState(st => ({ auth: { ...st.auth, mode: 'login', err: {} } })) },
        segSignup: { bg: auth.mode === 'signup' ? this.T.btn : 'transparent', fg: auth.mode === 'signup' ? this.T.btnFg : this.T.ink, on: () => this.setState(st => ({ auth: { ...st.auth, mode: 'signup', err: {} } })) },
        submit: () => this.authSubmit() },
      af: { name: this.fld(auth.name || '', auth.err.name, auSet('name')), email: this.fld(auth.email || '', auth.err.email, auSet('email')), pass: this.fld(auth.pass || '', auth.err.pass, auSet('pass')) },
      journeys: [
        ['Primeiro acesso', 'Splash e onboarding', () => this.restart()],
        ['Tela inicial', 'Descoberta como protagonista', () => this.setState({ phase: 'app', tab: 'inicio', stack: [] })],
        ['Descoberta de um evento', 'Busca, categorias e filtros', () => this.setState({ phase: 'app', tab: 'explorar', stack: [] })],
        ['Detalhes do evento', 'Oficina de Cerâmica', () => this.setState({ phase: 'app', tab: 'explorar', stack: [{ type: 'event', id: 'e1' }] })],
        ['Compra de ingresso avulso', 'Sem precisar de assinatura', () => { this.setState({ phase: 'app', tab: 'explorar', stack: [{ type: 'event', id: 'e1' }] }); this.startCheckout('e1'); }],
        ['Ingresso digital', 'QR Code individual', () => this.jumpTicket()],
        ['Contratação da assinatura', 'Plano mensal opcional', () => this.setState({ phase: 'app', tab: 'inicio', stack: [{ type: 'assinatura' }] })],
        ['Uso de um benefício', 'Resgate de cupom', () => this.ensureUser({ tab: 'beneficios', stack: [] })],
        ['Perfil do usuário', 'Conta e assinatura', () => this.ensureUser({ tab: 'perfil', stack: [] })],
        ['ALÔ, AFORA?', 'Campanha das cabines', () => this.setState({ phase: 'app', tab: 'inicio', stack: [{ type: 'alo' }] })],
        ['Mapa de experiências', 'Marcadores e filtros', () => { this.setState({ phase: 'app', tab: 'inicio', stack: [] }); this.openMap(); }]
      ].map(([t, sub, go], i) => ({ num: String(i + 1).padStart(2, '0'), title: t, sub, go })),
      restart: () => this.restart()
    };
  }
  render() {
    const vm = this.renderVals();
    return <div className="af-app" style={{ background: vm.th.bg }}><Screens vm={vm} /></div>;
  }
}
