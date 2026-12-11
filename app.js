/* Pocket Ledger — web app. No build step, no outside libraries.
   The server link lives in config.js. */
(() => {
'use strict';

if (window.top !== window.self) { document.body.textContent = ''; return; } // never run inside someone else's frame

const VERSION = '1.1.2';
const API = ((window.PL_CONFIG || {}).apiUrl || '').trim();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const sum = (a, f = (x) => x.amount) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0);
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/* ================================================================ icons */
const ICON = {
  food: 'M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h1a3 3 0 0 1 0 6h-1',
  transport: 'M5 4h14v13H5zM5 11h14M8 20v-3M16 20v-3',
  bills: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  shopping: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  health: 'M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z',
  family: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M17 11a2.5 2.5 0 1 0 0-5M21 20a5 5 0 0 0-4-5',
  mobile: 'M7 3h10v18H7zM11 18h2',
  others: 'M4 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M18 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  education: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  fun: 'M4 6h16v12H4zM10 9l5 3-5 3z',
  gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1-3-5-3-5 0M12 7c1-3 5-3 5 0',
  travel: 'M2 16l20-8-8 12-2-6z',
  coffee: 'M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3',
  pet: 'M12 21c-3 0-5-1.5-5-4s2.5-4.5 5-4.5 5 2 5 4.5-2 4-5 4zM5 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M16 11a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M8 7a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M13 7a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',
  work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  bike: 'M2 16.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M15 16.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M5.5 16.5l4-7h5l4 7M14.5 9.5L13 6h3',
  car: 'M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v5H3zM3 13h18M7 18v2M17 18v2M7 15.5h.01M17 15.5h.01',
  fuel: 'M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3M7 8h4',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z',
  chart: 'M5 20V11M12 20V5M19 20v-6',
  plus: 'M12 5v14M5 12h14',
  sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  close: 'M6 6l12 12M18 6L6 18',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  search: 'M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-4-4',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z',
  wallet: 'M4 7h16v12H4zM4 7l2-3h12l2 3M15 13h2',
  ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  sync: 'M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5M18 3v4h-4M6 21v-4h4',
  cloudoff: 'M3 3l18 18M8 8a5 5 0 0 0-1 0 4 4 0 0 0 0 8h9M12 6a5 5 0 0 1 6 4 3.5 3.5 0 0 1 2 5',
};
const ICON_CHOICES = ['food', 'transport', 'bills', 'shopping', 'health', 'family', 'mobile', 'others', 'home', 'education', 'fun', 'gift', 'travel', 'coffee', 'pet', 'work'];
const COLORS = ['#F97316', '#10B981', '#8B5CF6', '#EC4899', '#EF4444', '#0EA5E9', '#6366F1', '#94A3B8', '#F59E0B', '#14B8A6', '#84CC16', '#A855F7'];
const ACCENTS = [['#4F46E5', 'Indigo'], ['#0F766E', 'Teal'], ['#0369A1', 'Blue'], ['#C2410C', 'Orange'], ['#BE185D', 'Pink'], ['#15803D', 'Green']];
const VEH_COLORS = ['#0D9488', '#A855F7', '#F59E0B', '#0EA5E9'];
const SERVICE_TYPES = ['Oil change', 'Chain', 'Tyre', 'Brake', 'Full service', 'Battery', 'Wash', 'Other'];
const icon = (name, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[name] || ICON.others}"/></svg>`;

/* ================================================================ dates & money */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const thisMonth = () => today().slice(0, 7);
const addDays = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); const x = new Date(y, m - 1, d + n); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
const addMonths = (ym, n) => { const [y, m] = ym.split('-').map(Number); const x = new Date(y, m - 1 + n, 1); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}`; };
const daysIn = (ym) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const monthName = (ym, long) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString('en-US', long ? { month: 'long', year: 'numeric' } : { month: 'short' }); };
const monthYear = (ym) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' }); };
const niceDate = (ds) => {
  if (ds === today()) return 'Today';
  if (ds === addDays(today(), -1)) return 'Yesterday';
  const [y, m, d] = ds.split('-').map(Number);
  const opt = { day: 'numeric', month: 'short' };
  if (String(y) !== today().slice(0, 4)) opt.year = 'numeric';
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', opt);
};
const dayNum = (ds) => { const [y, m, d] = ds.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const longDate = (ds) => { const [y, m, d] = ds.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
const curSym = () => (S.data && S.data.settings.currency === 'USD' ? '$' : '৳');
function money(n, opts = {}) {
  const usd = S.data && S.data.settings.currency === 'USD';
  const v = Math.abs(Number(n) || 0);
  const frac = usd ? (v % 1 ? 2 : 0) : (v % 1 && v < 1000 ? 2 : 0);
  const s = v.toLocaleString(usd ? 'en-US' : 'en-IN', { minimumFractionDigits: frac, maximumFractionDigits: frac });
  return (n < 0 ? '−' : '') + (opts.bare ? '' : (usd ? '$' : '৳ ')) + s;
}
function short(n) {
  n = Number(n) || 0;
  if (n >= 1e5 && S.data.settings.currency !== 'USD') return (n / 1e5).toFixed(n >= 1e6 ? 0 : 1) + 'L';
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k';
  return String(Math.round(n));
}
const num1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
const parseNum = (v) => { const n = Number(String(v == null ? '' : v).replace(/[,\s৳$]/g, '')); return isFinite(n) ? n : NaN; };

/* ================================================================ state & storage */
const K = { user: 'pl_user', token: 'pl_token', data: 'pl_data', queue: 'pl_queue', look: 'pl_look', synced: 'pl_synced', ui: 'pl_ui' };
const S = {
  auth: null, data: null, rev: 0, queue: [], syncing: false, syncAgain: false, lastPull: 0, lastSync: 0, error: '',
  ui: { tab: 'home', month: thisMonth(), period: 'month', veh: null, vlog: 'fuel', q: '', cat: '', limit: 60, lastCat: '', lastSvc: 'Oil change' },
};
const store = () => (S.auth && S.auth.remember ? localStorage : sessionStorage);
function readJSON(st, k, d) { try { const v = JSON.parse(st.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function getToken() {
  for (const st of [sessionStorage, localStorage]) {
    const t = readJSON(st, K.token, null);
    if (t && /^[a-f0-9]{64}$/.test(t.token) && t.exp > Date.now()) return t;
  }
  return null;
}
function saveToken(t, remember) {
  clearToken();
  S.auth = { token: t.token, exp: t.exp, remember: !!remember };
  (remember ? localStorage : sessionStorage).setItem(K.token, JSON.stringify(S.auth));
}
function clearToken() { localStorage.removeItem(K.token); sessionStorage.removeItem(K.token); S.auth = null; }
function persist() {
  if (!S.auth || !S.data) return;
  try { store().setItem(K.data, JSON.stringify({ data: S.data, rev: S.rev })); } catch (e) { /* storage full: still works online */ }
  saveLook();
}
function saveQueue() { localStorage.setItem(K.queue, JSON.stringify(S.queue)); }
function saveUi() { const { period, veh, vlog, lastCat, lastSvc } = S.ui; localStorage.setItem(K.ui, JSON.stringify({ period, veh, vlog, lastCat, lastSvc })); }
function saveLook() { if (S.data) localStorage.setItem(K.look, JSON.stringify({ theme: S.data.settings.theme, accent: S.data.settings.accent })); }
function wipeLocalData() { localStorage.removeItem(K.data); sessionStorage.removeItem(K.data); S.data = null; S.rev = 0; }

/* ================================================================ look */
const media = window.matchMedia('(prefers-color-scheme: dark)');
function applyLook(look) {
  look = look || (S.data ? S.data.settings : readJSON(localStorage, K.look, {})) || {};
  const theme = look.theme === 'dark' || (look.theme !== 'light' && media.matches) ? 'dark' : 'light';
  const root = document.documentElement;
  root.dataset.theme = theme;
  const accent = ACCENTS.some((a) => a[0] === look.accent) ? look.accent : ACCENTS[0][0];
  root.style.setProperty('--accent', accent);
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'dark' ? '#0E1016' : '#F4F5F9';
}
media.addEventListener && media.addEventListener('change', () => applyLook());

/* ================================================================ server */
function mkErr(msg, code) { const e = new Error(msg); e.code = code || ''; return e; }
async function api(action, payload = {}) {
  if (!API) throw mkErr('App is not configured yet.', 'CONFIG');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  let res;
  try {
    res = await fetch(API, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action, token: S.auth ? S.auth.token : undefined }, payload)),
      signal: ctrl.signal, credentials: 'omit', cache: 'no-store', redirect: 'follow', referrerPolicy: 'no-referrer',
    });
  } catch (e) {
    throw mkErr(navigator.onLine ? 'Cannot reach the server. Try again.' : 'You are offline.', 'NET');
  } finally { clearTimeout(timer); }
  let j;
  try { j = await res.json(); } catch (e) { throw mkErr('The server did not answer properly. Check that the Apps Script is deployed with access "Anyone".', 'BADREPLY'); }
  if (!j || !j.ok) throw mkErr((j && j.error) || 'Something went wrong', (j && j.code) || '');
  return j;
}

/* local copy of a change (used for instant saves and to replay unsent changes after a download) */
function applyLocal(op) {
  const d = S.data;
  if (!d) return;
  if (op.op === 'settings') { Object.assign(d.settings, op.settings); return; }
  const list = d[op.kind];
  if (!list) return;
  const i = list.findIndex((x) => x.id === (op.op === 'delete' ? op.id : op.record.id));
  if (op.op === 'delete') { if (i >= 0) list.splice(i, 1); return; }
  if (op.kind === 'category' && i >= 0 && list[i].name !== op.record.name) {
    const from = list[i].name;
    d.expense.forEach((x) => { if (x.category === from) x.category = op.record.name; });
  }
  if (i >= 0) list[i] = Object.assign({}, list[i], op.record);
  else list.push(Object.assign({ created: Date.now() }, op.record));
}

function change(op, msg) {
  applyLocal(op);
  S.queue.push(op);
  saveQueue(); persist(); render();
  if (msg) toast(msg);
  clearTimeout(change.t);
  change.t = setTimeout(() => syncNow(), 250);
}

async function syncNow(opts = {}) {
  if (!S.auth) return;
  if (S.syncing) { S.syncAgain = (S.syncAgain === 'pull' || opts.pull) ? 'pull' : 'push'; return; }
  S.syncing = true; S.error = ''; syncPill();
  let needPull = !!opts.pull || !S.data;
  try {
    while (S.queue.length) {
      const ops = S.queue.slice(0, 50);
      const r = await api('sync', { ops });
      S.queue.splice(0, ops.length); saveQueue();
      const bad = r.results.filter((x) => !x.ok);
      if (bad.length) { toast('Not saved: ' + bad[0].error, true); needPull = true; S.rev = -1; }
      else if (S.rev === r.baseRev) S.rev = r.rev;
      else { needPull = true; }
    }
    if (needPull) await pull();
    S.lastSync = Date.now(); localStorage.setItem(K.synced, String(S.lastSync));
    persist();
  } catch (e) {
    if (e.code === 'AUTH') { onSignedOut('Please sign in again.'); }
    else { S.error = e.code === 'NET' ? 'offline' : e.message; if (!S.data) showFatal(e.message); }
  } finally {
    S.syncing = false; syncPill();
    if (S.syncAgain && S.auth) { const p = S.syncAgain === 'pull'; S.syncAgain = false; if (S.queue.length || p) syncNow({ pull: p }); }
    if (S.ui.tab === 'settings' && !sheetOpen) render();
  }
}

async function pull() {
  const r = await api('bootstrap', { rev: S.data ? S.rev : -1 });
  S.lastPull = Date.now();
  if (r.unchanged) return;
  const fresh = {
    expense: r.expense || [], fuel: r.fuel || [], service: r.service || [],
    vehicle: r.vehicle || [], category: r.category || [], settings: r.settings || {}, sheetUrl: r.sheetUrl || '',
  };
  S.data = fresh; S.rev = r.rev;
  S.queue.forEach(applyLocal); // keep changes that are still waiting to be sent
  applyLook(); persist();
  if ($('#main')) render();
}

/* ================================================================ derived data */
const cats = () => S.data.category.slice().sort((a, b) => a.order - b.order);
const activeCats = () => cats().filter((c) => c.active);
const vehicles = () => S.data.vehicle.slice().sort((a, b) => a.order - b.order);
const activeVehicles = () => vehicles().filter((v) => v.active);
const vehById = (id) => S.data.vehicle.find((v) => v.id === id);
const vehColor = (id) => { const i = vehicles().findIndex((v) => v.id === id); return VEH_COLORS[(i < 0 ? 0 : i) % VEH_COLORS.length]; };
function catMeta(name) {
  const c = S.data.category.find((x) => x.name === name);
  return c ? { color: c.color, icon: c.icon } : { color: '#94A3B8', icon: 'others' };
}
function currentVeh() {
  const act = activeVehicles();
  if (!act.length) return null;
  return act.find((v) => v.id === S.ui.veh) || act[0];
}

/* every cost in one list: expenses + (optionally) fuel and service */
function allEntries() {
  const d = S.data, out = [];
  d.expense.forEach((x) => { const m = catMeta(x.category); out.push({ kind: 'expense', id: x.id, date: x.date, amount: x.amount, category: x.category, title: x.comment || x.category, sub: x.category, color: m.color, icon: m.icon, created: x.created || 0, comment: x.comment }); });
  if (d.settings.includeVehicles) {
    d.fuel.forEach((x) => { const v = vehById(x.vehicleId); const n = v ? v.name : 'Vehicle'; out.push({ kind: 'fuel', id: x.id, date: x.date, amount: x.amount, category: n, title: `Fuel · ${num1(x.litres)} L`, sub: n, color: vehColor(x.vehicleId), icon: 'fuel', created: x.created || 0, comment: x.comment }); });
    d.service.forEach((x) => { const v = vehById(x.vehicleId); const n = v ? v.name : 'Vehicle'; out.push({ kind: 'service', id: x.id, date: x.date, amount: x.cost, category: n, title: x.type, sub: n, color: vehColor(x.vehicleId), icon: 'wrench', created: x.created || 0, comment: x.comment }); });
  }
  return out;
}
const inRange = (list, from, to) => list.filter((x) => x.date >= from && x.date <= to);
const monthRange = (ym) => [ym + '-01', ym + '-' + pad(daysIn(ym))];
const byNewest = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.created || 0) - (a.created || 0));
function groupByCat(list) {
  const m = new Map();
  list.forEach((x) => { const g = m.get(x.category) || { name: x.category, color: x.color, total: 0 }; g.total += x.amount; m.set(x.category, g); });
  return Array.from(m.values()).sort((a, b) => b.total - a.total);
}

/* mileage: full-tank to full-tank. Litres of partial fills in between are added to the next full fill. */
function vehStats(vid) {
  const d = S.data;
  const fills = d.fuel.filter((f) => f.vehicleId === vid).slice().sort((a, b) => a.odo - b.odo || (a.date < b.date ? -1 : 1));
  const services = d.service.filter((s) => s.vehicleId === vid);
  const mil = {};
  let lastFull = null, litres = 0, dist = 0, segL = 0;
  fills.forEach((f) => {
    litres += f.litres;
    if (f.full) {
      if (lastFull && f.odo > lastFull.odo) {
        const km = f.odo - lastFull.odo, kmpl = km / litres;
        if (kmpl > 0 && kmpl < 300) { mil[f.id] = { km, kmpl }; dist += km; segL += litres; }
      }
      lastFull = f; litres = 0;
    }
  });
  const odos = fills.map((f) => f.odo).concat(services.map((s) => s.odo));
  const maxOdo = odos.length ? Math.max(...odos) : 0, minOdo = odos.length ? Math.min(...odos) : 0;
  const fuelTotal = sum(fills), serviceTotal = sum(services, (s) => s.cost);
  const ordered = fills.filter((f) => mil[f.id]).sort((a, b) => a.odo - b.odo);
  const last = ordered.length ? mil[ordered[ordered.length - 1].id].kmpl : null;
  const dates = fills.map((f) => f.date).concat(services.map((s) => s.date)).sort();
  return {
    fills, services, mil, avg: segL ? dist / segL : null, last, maxOdo, fuelTotal, serviceTotal,
    perKm: maxOdo > minOdo ? (fuelTotal + serviceTotal) / (maxOdo - minOdo) : null,
    since: dates.length ? dates[0] : null, series: ordered.slice(-12).map((f) => ({ v: mil[f.id].kmpl, date: f.date })),
  };
}

/* km per month from odometer readings (fuel + service). Between two readings the km are spread evenly over the days. */
function distStats(st) {
  const byDate = new Map();
  st.fills.concat(st.services).forEach((x) => { if (x.odo > 0 && x.date <= today()) byDate.set(x.date, Math.max(byDate.get(x.date) || 0, x.odo)); });
  const pts = Array.from(byDate.entries()).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([date, odo]) => ({ date, odo, t: dayNum(date) }));
  for (let i = 1; i < pts.length; i++) pts[i].odo = Math.max(pts[i].odo, pts[i - 1].odo); // never goes backwards
  if (pts.length < 2) return null;
  const first = pts[0], last = pts[pts.length - 1];
  const odoAt = (ds) => {
    const t = dayNum(ds);
    if (t < first.t) return null;
    if (t >= last.t) return last.odo;
    let i = 0;
    while (pts[i + 1].t <= t) i++;
    const a = pts[i], b = pts[i + 1];
    return a.odo + ((b.odo - a.odo) * (t - a.t)) / (b.t - a.t);
  };
  const cur = thisMonth(), dim = daysIn(cur);
  const monthKm = (ym) => {
    const end = monthRange(ym)[1], prevEnd = addDays(ym + '-01', -1);
    let a = odoAt(prevEnd);
    const b = odoAt(end), full = a !== null && end <= last.date;
    if (b === null) return { km: 0, full: false };
    if (a === null) a = first.odo;
    return { km: Math.max(0, Math.round(b - a)), full };
  };
  const months = [];
  for (let i = 5; i >= 1; i--) { const m = addMonths(cur, -i); months.push(Object.assign({ ym: m }, monthKm(m))); }
  // usual month: average of the last 3 complete months; otherwise the overall pace
  const fullOnes = [];
  for (let i = 1; i <= 12 && fullOnes.length < 3; i++) { const r = monthKm(addMonths(cur, -i)); if (r.full) fullOnes.push(r.km); }
  let usual = null, usualNote = '';
  if (fullOnes.length) { usual = Math.round(sum(fullOnes, (k) => k) / fullOnes.length); usualNote = fullOnes.length === 1 ? 'last month' : `avg of last ${fullOnes.length} months`; }
  else if (last.t - first.t >= 10) { usual = Math.round(((last.odo - first.odo) / (last.t - first.t)) * 30.4); usualNote = 'from your readings so far'; }
  // this month so far, up to the latest reading
  const prevEnd = addDays(cur + '-01', -1);
  let base = odoAt(prevEnd), startT = dayNum(prevEnd);
  if (base === null && first.date.slice(0, 7) === cur) { base = first.odo; startT = first.t; }
  let soFar = 0, days = 0, upTo = 0;
  if (base !== null && last.date.slice(0, 7) === cur) { soFar = Math.max(0, Math.round(last.odo - base)); days = Math.round(last.t - startT); upTo = Number(last.date.slice(8)); }
  const rate = days >= 5 && soFar > 0 ? soFar / days : usual ? usual / 30.4 : null;
  const forecast = rate === null ? null : Math.round(soFar + rate * (dim - upTo));
  // fuel still needed this month, at your average mileage and recent price
  let moreL = null, moreCost = null;
  if (forecast !== null && st.avg) {
    const recent = st.fills.slice(-3);
    const price = sum(recent, (f) => f.litres) ? sum(recent) / sum(recent, (f) => f.litres) : 0;
    moreL = Math.max(0, (forecast - soFar) / st.avg);
    moreCost = moreL * price;
  }
  return { months, usual, usualNote, soFar, days, forecast, rate, moreL, moreCost, cur, dim };
}
function kmBars(items, h = 120) {
  const max = Math.max(1, ...items.map((x) => x.v + (x.p || 0)));
  const px = (v) => (v > 0 ? Math.max(3, Math.round((v / max) * (h - 34))) : 0);
  return `<div class="bars" style="height:${h}px">${items.map((x) => {
    const hv = px(x.v), hp = x.p > 0 ? Math.max(2, Math.round((x.p / max) * (h - 34))) : 0;
    const inner = hv + hp ? `<div class="stack">${hp ? `<div style="height:${hp}px;background:var(--accent);opacity:.25"></div>` : ''}<div style="height:${hv}px;background:var(--accent);${x.on ? '' : 'opacity:.55'}"></div></div>` : '<div class="bar zero" style="height:3px"></div>';
    return `<div class="col" title="${esc(x.title)}"><span class="val num">${esc(x.lv)}</span>${inner}<span class="lab">${esc(x.l)}</span></div>`;
  }).join('')}</div>`;
}
function distanceCard(st) {
  const ds = distStats(st);
  const head = '<div class="card-head"><h2>Distance</h2><span class="small muted">km per month</span></div>';
  if (!ds) return `<section class="card">${head}<div class="empty">Add two fuel entries with the odometer to see how far you ride each month.</div></section>`;
  const km = (n) => Math.round(n).toLocaleString('en-US');
  const monthLong = new Date(Number(ds.cur.slice(0, 4)), Number(ds.cur.slice(5)) - 1, 1).toLocaleString('en-US', { month: 'long' });
  const items = ds.months.map((m) => ({ v: m.km, l: monthName(m.ym), lv: m.km ? km(m.km) : '', on: false, title: `${monthYear(m.ym)}: ${km(m.km)} km` }));
  const proj = ds.forecast !== null ? Math.max(0, ds.forecast - ds.soFar) : 0;
  items.push({ v: ds.soFar, p: proj, l: monthName(ds.cur), lv: ds.forecast !== null ? '~' + km(ds.forecast) : km(ds.soFar), on: true, title: `${monthYear(ds.cur)}: ${km(ds.soFar)} km so far` + (ds.forecast !== null ? `, about ${km(ds.forecast)} by month end` : '') });
  const pct = ds.forecast ? Math.min(100, (ds.soFar / ds.forecast) * 100) : 0;
  const fuelTxt = ds.moreL !== null && ds.moreL >= 0.5 ? ` · about ${Math.round(ds.moreL)} L more fuel${ds.moreCost ? ` (≈ ${money(Math.round(ds.moreCost))})` : ''}` : '';
  return `<section class="card dist">${head}
    <div class="dist-two">
      <div><span class="small muted">Usual month</span><b class="num">${ds.usual !== null ? '~' + km(ds.usual) : '—'} <small>km</small></b><span class="tiny muted">${esc(ds.usualNote || 'need more readings')}</span></div>
      <div><span class="small muted">This month so far</span><b class="num">${km(ds.soFar)} <small>km</small></b><span class="tiny muted">${ds.days ? `in ${ds.days} day${ds.days === 1 ? '' : 's'}` : 'no reading yet this month'}</span></div>
    </div>
    ${ds.forecast !== null ? `<div class="forecast"><div class="between"><b style="font-size:13px">Forecast for ${esc(monthLong)}</b><b class="num" style="font-size:16px;color:var(--accent-ink)">≈ ${km(ds.forecast)} km</b></div>
      <div class="hbar"><div style="width:${pct.toFixed(1)}%"></div></div>
      <span class="small muted">At ${km(ds.rate)} km a day${fuelTxt} by ${esc(niceDate(ds.cur + '-' + pad(ds.dim)))}</span></div>` : ''}
    ${kmBars(items)}
  </section>`;
}

/* ================================================================ charts (plain SVG/HTML, no library) */
function donut(groups, total) {
  const r = 15.915, segs = [];
  let acc = 0;
  groups.forEach((g) => {
    const p = total ? (g.total / total) * 100 : 0;
    if (p > 0) segs.push(`<circle cx="21" cy="21" r="${r}" fill="none" stroke="${esc(g.color)}" stroke-width="6" stroke-dasharray="${p.toFixed(3)} ${(100 - p).toFixed(3)}" stroke-dashoffset="${(-acc).toFixed(3)}"/>`);
    acc += p;
  });
  if (!segs.length) segs.push(`<circle cx="21" cy="21" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/>`);
  return `<div class="donut"><svg viewBox="0 0 42 42" role="img" aria-label="Spending by category">${segs.join('')}</svg>
    <div class="mid"><span>${groups.length} ${groups.length === 1 ? 'category' : 'categories'}</span><b class="num">${esc(curSym())} ${short(total)}</b></div></div>`;
}
function bars(items, h = 110, showVals = false) {
  const max = Math.max(1, ...items.map((x) => x.v));
  return `<div class="bars" style="height:${h}px">${items.map((x) => {
    const px = x.v > 0 ? Math.max(4, Math.round((x.v / max) * (h - (showVals ? 34 : 20)))) : 3;
    return `<div class="col">${showVals ? `<span class="val num">${x.v > 0 ? short(x.v) : ''}</span>` : ''}<div class="bar ${x.v > 0 ? (x.on ? '' : 'dim') : 'zero'}" style="height:${px}px" title="${esc(x.title || '')}"></div><span class="lab">${esc(x.l)}</span></div>`;
  }).join('')}</div>`;
}
const barVal = (n) => (n >= 10000 ? short(n) : Math.round(n).toLocaleString('en-US'));
function stacked(items, h = 140) {
  const max = Math.max(1, ...items.map((x) => x.a + x.b)), room = h - 20;
  return `<div class="bars" style="height:${h}px">${items.map((x) => {
    // each part is at least 16px tall so its number fits inside
    let ha = x.a > 0 ? Math.max(16, Math.round((x.a / max) * room)) : 0;
    const hb = x.b > 0 ? Math.max(16, Math.round((x.b / max) * room)) : 0;
    if (ha + hb > room && ha) ha = Math.max(16, room - hb);
    const inner = ha + hb ? `<div class="stack">${hb ? `<div class="seg-v svc num" style="height:${hb}px">${esc(barVal(x.b))}</div>` : ''}${ha ? `<div class="seg-v fuel num" style="height:${ha}px">${esc(barVal(x.a))}</div>` : ''}</div>` : '<div class="bar zero" style="height:3px"></div>';
    return `<div class="col" title="${esc(x.l)}: fuel ${esc(money(x.a))}, service ${esc(money(x.b))}">${inner}<span class="lab">${esc(x.l)}</span></div>`;
  }).join('')}</div>`;
}
function lineChart(series, avg) {
  const W = 320, H = 140, padX = 12, top = 20, bottom = 30;
  const vals = series.map((p) => p.v);
  let lo = Math.min(...vals, avg || Infinity), hi = Math.max(...vals, avg || -Infinity);
  if (hi - lo < 4) { const m = (hi + lo) / 2; lo = m - 2; hi = m + 2; }
  lo -= (hi - lo) * 0.1; hi += (hi - lo) * 0.1;
  const padR = avg ? 50 : padX; // room on the right for the "avg" label, so no point can sit on it
  const x = (i) => series.length === 1 ? (W - padR + padX) / 2 : padX + (i * (W - padX - padR)) / (series.length - 1);
  const y = (v) => top + (1 - (v - lo) / (hi - lo)) * (H - top - bottom);
  const pts = series.map((p, i) => `${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const ay = avg ? Number(y(avg).toFixed(1)) : null;
  const halo = 'stroke="var(--card)" stroke-width="3" stroke-linejoin="round" paint-order="stroke"';
  return `<svg class="line-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mileage per top-up">
    ${ay ? `<line x1="0" x2="${W - padR + 6}" y1="${ay}" y2="${ay}" stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 4" opacity=".7"/>` : ''}
    <polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${series.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="3.6" fill="var(--card)" stroke="var(--accent)" stroke-width="2"><title>${esc(niceDate(p.date))}: ${num1(p.v)} km/L</title></circle>`).join('')}
    ${series.map((p, i) => {
      // number on the side away from the line: below a dip, above a peak
      const px = x(i), py = y(p.v), lastOne = i === series.length - 1;
      const nb = [series[i - 1], series[i + 1]].filter(Boolean).map((q) => y(q.v));
      let below = nb.length ? py > sum(nb, (n) => n) / nb.length : false;
      const ty = (b) => (b ? py + 15 : py - 8);
      if (!below && ty(false) < 8) below = true;
      const anchor = series.length > 1 && i === 0 && px < 14 ? 'start' : 'middle';
      return `<text class="pt-l num" x="${px.toFixed(1)}" y="${ty(below).toFixed(1)}" text-anchor="${anchor}" font-size="8.5" font-weight="400" fill="${lastOne ? 'var(--accent-ink)' : 'var(--ink)'}" ${halo}>${num1(p.v)}</text>`;
    }).join('')}
    ${ay !== null ? `<text class="num" x="${W}" y="${ay + 3.5}" text-anchor="end" font-size="9.5" font-weight="600" fill="var(--muted)">avg ${num1(avg)}</text>` : ''}
    <text x="${padX}" y="${H - 4}" font-size="10" fill="var(--muted)">${esc(niceDate(series[0].date))}</text>
    <text x="${(series.length === 1 ? W - padX : x(series.length - 1) + 8).toFixed(1)}" y="${H - 4}" font-size="10" fill="var(--muted)" text-anchor="end">${esc(niceDate(series[series.length - 1].date))}</text>
  </svg>`;
}

/* ================================================================ screens */
function entryRow(e) {
  return `<button class="item" data-act="edit" data-kind="${e.kind}" data-id="${esc(e.id)}">
    <span class="ico" style="background:${esc(e.color)}22;color:${esc(e.color)}">${icon(e.icon)}</span>
    <span class="txt"><span class="t1">${esc(e.title)}</span><span class="t2">${esc([e.title !== e.sub ? e.sub : '', niceDate(e.date)].filter(Boolean).join(' · '))}</span></span>
    <span class="amt num">${money(e.amount, { bare: true })}</span></button>`;
}

function viewHome() {
  const ym = S.ui.month, cur = thisMonth(), isCur = ym === cur;
  const all = allEntries();
  const [from, to] = monthRange(ym);
  const list = inRange(all, from, to);
  const total = sum(list);
  const prevYm = addMonths(ym, -1);
  const prev = sum(inRange(all, ...monthRange(prevYm)));
  const budget = Number(S.data.settings.budget) || 0;
  const dim = daysIn(ym), dayNow = isCur ? Number(today().slice(8)) : dim;
  let badge = '';
  if (prev > 0 && total > 0) {
    const pct = Math.round(((total - prev) / prev) * 100);
    badge = `<span class="badge">${pct === 0 ? 'Same as' : Math.abs(pct) + '% ' + (pct < 0 ? 'less than' : 'more than')} ${esc(monthName(prevYm))}</span>`;
  }
  let budgetHtml = '';
  if (budget > 0) {
    const used = total / budget, left = budget - total;
    budgetHtml = `<div class="bar ${used > 1 ? 'over' : ''}"><div style="width:${Math.min(100, used * 100).toFixed(1)}%"></div></div>
      <div class="foot"><span>${Math.round(used * 100)}% of ${money(budget)} budget</span><span>${left >= 0 ? money(left) + ' left' + (isCur ? ' · ' + (dim - dayNow + 1) + ' days' : '') : money(-left) + ' over budget'}</span></div>`;
  }
  const groups = groupByCat(list);
  const shown = groups.length > 7 ? groups.slice(0, 6).concat([{ name: 'Everything else', color: '#94A3B8', total: sum(groups.slice(6), (g) => g.total) }]) : groups;
  const vehTotal = sum(list.filter((x) => x.kind !== 'expense'));
  const t1 = isCur ? ['Today', money(sum(list.filter((x) => x.date === today())))] : ['Entries', String(list.length)];
  const t3 = S.data.settings.includeVehicles && activeVehicles().length ? [activeVehicles().length > 1 ? 'Vehicles' : esc(activeVehicles()[0].name), money(vehTotal)] : ['Top', groups[0] ? esc(groups[0].name) : '—'];
  const daily = [];
  for (let i = 1; i <= dayNow; i++) {
    const ds = `${ym}-${pad(i)}`, v = sum(list.filter((x) => x.date === ds));
    daily.push({ v, l: i === 1 || i % 5 === 0 || i === dayNow ? String(i) : '', on: isCur ? i === dayNow : true, title: `${i} ${monthName(ym)}: ${money(v)}` });
  }
  const recent = list.slice().sort(byNewest).slice(0, 6);
  return `
  <header class="top">
    <div><div class="sub">${greeting()}</div><h1>My spending</h1></div>
    <div class="pill-nav"><button class="icon-btn" data-act="month" data-v="-1" aria-label="Previous month">${icon('left')}</button><span>${esc(monthYear(ym))}</span><button class="icon-btn" data-act="month" data-v="1" aria-label="Next month" ${isCur ? 'disabled' : ''}>${icon('right')}</button></div>
  </header>
  <section class="hero">
    <div class="between" style="align-items:flex-start"><div><div class="label">${isCur ? 'Spent this month' : 'Spent in ' + esc(monthName(ym, true))}</div><div class="big num">${money(total)}</div></div>${badge}</div>
    ${budgetHtml}
  </section>
  <div class="tiles">
    <div class="tile"><span>${t1[0]}</span><b class="num">${t1[1]}</b></div>
    <div class="tile"><span>Daily avg</span><b class="num">${money(Math.round(total / Math.max(1, dayNow)))}</b></div>
    <div class="tile"><span>${t3[0]}</span><b class="num">${t3[1]}</b></div>
  </div>
  <div class="grid2">
    <section class="card">
      <div class="card-head"><h2>By category</h2><button class="link" data-act="tab" data-v="reports">Details</button></div>
      ${groups.length ? `<div class="donut-row">${donut(groups, total)}<div class="legend">${shown.map((g) => `<div><span class="dot" style="background:${esc(g.color)}"></span><span class="n">${esc(g.name)}</span><b class="num">${money(g.total, { bare: true })}</b></div>`).join('')}</div></div>` : `<div class="empty">No costs in ${esc(monthName(ym, true))} yet.<br>Tap + to add one.</div>`}
    </section>
    <section class="card">
      <div class="card-head"><h2>Daily spending</h2><span class="small muted">${esc(monthName(ym))} 1 – ${dayNow}</span></div>
      ${bars(daily, 112)}
    </section>
  </div>
  <section class="card">
    <div class="card-head"><h2>Recent</h2>${list.length > 6 ? '<button class="link" data-act="tab" data-v="reports">See all</button>' : ''}</div>
    ${recent.length ? `<div class="list">${recent.map(entryRow).join('')}</div>` : '<div class="empty">Nothing here yet.</div>'}
  </section>`;
}
function greeting() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }

function periodRange() {
  const ym = S.ui.month, n = S.ui.period === 'year' ? 12 : S.ui.period === '6m' ? 6 : 1;
  const startYm = addMonths(ym, -(n - 1));
  return { n, from: startYm + '-01', to: monthRange(ym)[1], prevFrom: addMonths(startYm, -n) + '-01', prevTo: monthRange(addMonths(startYm, -1))[1], startYm };
}
function viewReports() {
  const ym = S.ui.month, isCur = ym === thisMonth();
  const all = allEntries();
  const r = periodRange();
  const list = inRange(all, r.from, r.to);
  const prevList = inRange(all, r.prevFrom, r.prevTo);
  const total = sum(list);
  const chartN = Math.max(6, r.n);
  const months = [];
  for (let i = chartN - 1; i >= 0; i--) {
    const m = addMonths(ym, -i), v = sum(inRange(all, ...monthRange(m)));
    months.push({ v, l: monthName(m), on: i < r.n, title: `${monthYear(m)}: ${money(v)}` });
  }
  const withData = months.filter((m) => m.on && m.v > 0);
  const groups = groupByCat(list), prevGroups = new Map(groupByCat(prevList).map((g) => [g.name, g.total]));
  const max = groups[0] ? groups[0].total : 1;
  const label = r.n === 1 ? monthYear(ym) : `${monthYear(r.startYm)} – ${monthYear(ym)}`;
  return `
  <header class="top"><h1>Reports</h1><button class="btn line sm" data-act="export">${icon('download')}Export CSV</button></header>
  <div class="seg" role="tablist">${[['month', 'Month'], ['6m', '6 months'], ['year', 'Year']].map(([k, l]) => `<button class="${S.ui.period === k ? 'on' : ''}" data-act="period" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="between">
    <button class="icon-btn soft" data-act="month" data-v="-1" aria-label="Earlier">${icon('left')}</button>
    <div style="text-align:center"><div style="font-weight:650">${esc(label)}</div><div class="small muted">Total <b class="num">${money(total)}</b></div></div>
    <button class="icon-btn soft" data-act="month" data-v="1" aria-label="Later" ${isCur ? 'disabled' : ''}>${icon('right')}</button>
  </div>
  <div class="grid2">
    <section class="card">
      <div class="card-head"><h2>Monthly total</h2><span class="small muted">${withData.length ? 'avg ' + money(Math.round(sum(withData, (m) => m.v) / withData.length)) : ''}</span></div>
      ${bars(months, 160, true)}
    </section>
    <section class="card">
      <div class="card-head"><h2>Category-wise</h2><span class="small muted">vs previous ${r.n === 1 ? 'month' : r.n + ' months'}</span></div>
      ${groups.length ? groups.map((g) => {
        const p = prevGroups.get(g.name) || 0;
        const ch = p > 0 ? Math.round(((g.total - p) / p) * 100) : null;
        const share = total ? Math.round((g.total / total) * 100) : 0;
        return `<div class="cat-line"><div class="top-l"><span class="n">${esc(g.name)}</span><span class="small muted">${share}%</span>${ch === null ? '<span class="chg small muted">new</span>' : `<span class="chg ${ch > 0 ? 'up' : ch < 0 ? 'down' : ''}">${ch > 0 ? '+' : ch < 0 ? '−' : ''}${Math.abs(ch)}%</span>`}<b class="num" style="min-width:74px;text-align:right">${money(g.total, { bare: true })}</b></div><div class="hbar"><div style="width:${((g.total / max) * 100).toFixed(1)}%;background:${esc(g.color)}"></div></div></div>`;
      }).join('') : '<div class="empty">No costs in this period.</div>'}
    </section>
  </div>
  <section class="card">
    <h2>All entries</h2>
    <label class="search">${icon('search')}<span class="sr">Search</span><input id="q" type="search" placeholder="Search comment, category, amount" value="${esc(S.ui.q)}" autocomplete="off"></label>
    <div class="chips" id="cat-chips">${['', ...groups.map((g) => g.name)].map((n) => `<button class="chip ${S.ui.cat === n ? 'on' : ''}" data-act="catf" data-v="${esc(n)}">${n ? esc(n) : 'All'}</button>`).join('')}</div>
    <div id="entries">${entriesHtml(list)}</div>
  </section>`;
}
function entriesHtml(list) {
  const q = S.ui.q.trim().toLowerCase();
  let rows = list.filter((e) => !S.ui.cat || e.category === S.ui.cat);
  if (q) rows = rows.filter((e) => (e.title + ' ' + e.sub + ' ' + (e.comment || '') + ' ' + e.amount).toLowerCase().includes(q));
  rows.sort(byNewest);
  if (!rows.length) return '<div class="empty">No entries found.</div>';
  const shown = rows.slice(0, S.ui.limit);
  let html = '', lastDate = '';
  shown.forEach((e) => {
    if (e.date !== lastDate) {
      lastDate = e.date;
      html += `<div class="day-head"><span>${esc(longDate(e.date))}</span><span class="num">${money(sum(rows.filter((x) => x.date === e.date)))}</span></div>`;
    }
    html += entryRow(e);
  });
  if (rows.length > shown.length) html += `<button class="btn line sm" data-act="more" style="margin-top:10px">Show more (${rows.length - shown.length})</button>`;
  return `<div class="list">${html}</div><div class="hint" style="text-align:center;padding-top:8px">Tap an entry to edit or delete it</div>`;
}

function viewVehicle() {
  const act = activeVehicles();
  const v = currentVeh();
  if (!v) return `<header class="top"><h1>Vehicles</h1></header><section class="card"><div class="empty">No vehicle yet.<br><button class="btn primary sm" data-act="veh-new" style="margin-top:12px">Add a vehicle</button></div></section>`;
  const st = vehStats(v.id);
  const cur = thisMonth();
  const fuelMonth = sum(inRange(st.fills, ...monthRange(cur)));
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const m = addMonths(cur, -i), [a, b] = monthRange(m);
    months.push({ l: monthName(m), a: sum(inRange(st.fills, a, b)), b: sum(inRange(st.services, a, b), (s) => s.cost) });
  }
  let remind = '';
  if (v.oilKm > 0) {
    const oil = st.services.filter((s) => /oil/i.test(s.type)).sort((a, b) => b.odo - a.odo)[0];
    if (oil) {
      const due = oil.odo + v.oilKm, left = due - st.maxOdo, used = Math.min(1, Math.max(0, (st.maxOdo - oil.odo) / v.oilKm));
      remind = `<section class="remind ${left < 0 ? 'over' : ''}"><div class="between"><b style="font-size:14px">Engine oil change ${left < 0 ? 'overdue' : 'due'}</b><b class="num" style="font-size:14px;color:${left < 0 ? 'var(--bad)' : 'var(--warn)'}">${left < 0 ? Math.abs(left).toLocaleString('en-US') + ' km over' : left.toLocaleString('en-US') + ' km left'}</b></div>
        <div class="hbar"><div style="width:${(used * 100).toFixed(1)}%"></div></div><span class="small muted">Last at ${oil.odo.toLocaleString('en-US')} km · every ${v.oilKm.toLocaleString('en-US')} km · due at ${due.toLocaleString('en-US')} km</span></section>`;
    } else remind = `<section class="remind"><span class="small" style="color:var(--warn)">Log an <b>Oil change</b> service to start the oil reminder (every ${v.oilKm.toLocaleString('en-US')} km).</span></section>`;
  }
  // service due on a target date (set in the vehicle, or when you log a service)
  let svcRemind;
  if (v.nextService) {
    const left = Math.round(dayNum(v.nextService) - dayNum(today()));
    const lastSvc = st.services.filter((s) => s.date < v.nextService).sort(byNewest)[0];
    const start = lastSvc && lastSvc.date < today() ? lastSvc.date : addDays(v.nextService, -30);
    const span = Math.max(1, dayNum(v.nextService) - dayNum(start));
    const used = Math.min(1, Math.max(0, (dayNum(today()) - dayNum(start)) / span));
    const right = left < 0 ? `${-left} day${left === -1 ? '' : 's'} over` : left === 0 ? 'today' : `${left} day${left === 1 ? '' : 's'} left`;
    svcRemind = `<section class="remind svc ${left < 0 ? 'over' : ''}" data-act="svc-date" role="button" tabindex="0"><div class="between"><b style="font-size:14px">Service ${left < 0 ? 'overdue' : 'due'}</b><b class="num" style="font-size:14px;color:${left < 0 ? 'var(--bad)' : 'var(--warn)'}">${right}</b></div>
      <div class="hbar"><div style="width:${(used * 100).toFixed(1)}%"></div></div><span class="small muted">Target ${esc(longDate(v.nextService))}${lastSvc ? ` · last service ${esc(niceDate(lastSvc.date))} (${esc(lastSvc.type)})` : ''} · <u>change</u></span></section>`;
  } else {
    svcRemind = `<section class="remind idle"><div class="between"><span class="small">No service date set. Pick a target date and the app counts down to it.</span><button class="btn line sm" data-act="svc-date">Set date</button></div></section>`;
  }
  // one list: fuel top-ups and services together, newest (highest odometer) first
  const log = st.fills.map((f) => ({ k: 'fuel', x: f })).concat(st.services.map((x) => ({ k: 'service', x })))
    .sort((p, q) => q.x.odo - p.x.odo || byNewest(p.x, q.x));
  const prevKm = {};
  st.fills.forEach((f, i) => { if (i > 0 && f.odo > st.fills[i - 1].odo) prevKm[f.id] = f.odo - st.fills[i - 1].odo; });
  const logRows = log.slice(0, S.ui.vlimit || 30).map(({ k, x }) => {
    if (k === 'fuel') {
      const m = st.mil[x.id];
      const badge = m ? `<span class="badge big ${st.avg && m.kmpl >= st.avg ? 'good' : 'warn'} num">${num1(m.kmpl)} km/L</span>` : `<span class="badge plain">${x.full ? 'first fill' : 'partial'}</span>`;
      return `<button class="item" data-act="edit" data-kind="fuel" data-id="${esc(x.id)}"><span class="ico" style="background:var(--accent-soft);color:var(--accent-ink)">${icon('fuel')}</span><span class="txt"><span class="t1">${esc(niceDate(x.date))} · <span class="num">${x.odo.toLocaleString('en-US')} km</span></span><span class="t2">${num1(x.litres)} L · ${prevKm[x.id] ? prevKm[x.id].toLocaleString('en-US') + ' km · ' : ''}${money(x.amount)}${x.comment ? ' · ' + esc(x.comment) : ''}</span></span>${badge}</button>`;
    }
    return `<button class="item" data-act="edit" data-kind="service" data-id="${esc(x.id)}"><span class="ico" style="background:color-mix(in srgb, var(--amber) 18%, transparent);color:var(--warn)">${icon('wrench')}</span><span class="txt"><span class="t1">${esc(x.type)}</span><span class="t2">${esc(niceDate(x.date))} · ${x.odo.toLocaleString('en-US')} km${x.comment ? ' · ' + esc(x.comment) : ''}</span></span><span class="amt num">${money(x.cost)}</span></button>`;
  }).join('');
  return `
  <header class="top">
    <div><div class="sub">Odometer <b class="num" style="color:var(--ink)">${st.maxOdo.toLocaleString('en-US')} km</b></div><h1>${esc(v.name)}</h1></div>
    ${st.since ? `<span class="badge plain">Since ${esc(monthYear(st.since.slice(0, 7)))}</span>` : ''}
  </header>
  ${act.length > 1 ? `<div class="chips">${act.map((x) => `<button class="chip ${x.id === v.id ? 'on' : ''}" data-act="veh" data-v="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div>` : ''}
  <div class="btn-row"><button class="btn primary" data-act="add-fuel">${icon('fuel')}Add fuel</button><button class="btn line" data-act="add-service">${icon('wrench')}Add service</button></div>
  <div class="tiles two">
    <div class="tile"><span>Average mileage</span><b class="num">${st.avg ? num1(st.avg) : '—'} <small>km/L</small></b></div>
    <div class="tile"><span>Last top-up</span><b class="num" ${st.last && st.avg && st.last >= st.avg ? 'style="color:var(--good)"' : ''}>${st.last ? num1(st.last) : '—'} <small>km/L</small></b></div>
    <div class="tile"><span>Fuel this month</span><b class="num">${money(fuelMonth)}</b></div>
    <div class="tile"><span>Fuel total</span><b class="num">${money(st.fuelTotal)}</b></div>
    <div class="tile"><span>Service total</span><b class="num">${money(st.serviceTotal)}</b></div>
    <div class="tile"><span>Cost per km</span><b class="num">${st.perKm ? money(st.perKm < 100 ? Math.round(st.perKm * 10) / 10 : st.perKm) : '—'}</b></div>
  </div>
  <section class="card">
    <div class="card-head"><h2>Fuel &amp; service log</h2><div class="legend-inline"><span><span class="dot" style="background:var(--accent)"></span>Fuel</span><span><span class="dot" style="background:var(--amber)"></span>Service</span></div></div>
    <div class="list">${logRows || '<div class="empty">No entries yet. Tap <b>Add fuel</b> after your next fill-up.</div>'}</div>
    ${log.length > (S.ui.vlimit || 30) ? `<button class="btn line sm" data-act="vmore">Show more (${log.length - (S.ui.vlimit || 30)})</button>` : ''}
  </section>
  ${distanceCard(st)}
  <div class="grid2">
    <section class="card"><div class="card-head"><h2>Mileage per top-up</h2><span class="small muted">${st.series.length > 1 ? 'last ' + st.series.length + ' fills' : ''}</span></div>
      ${st.series.length ? lineChart(st.series, st.avg) : '<div class="empty">Add two <b>full-tank</b> fills to see mileage.</div>'}</section>
    <section class="card"><div class="card-head"><h2>Monthly cost</h2><div class="legend-inline"><span><span class="dot" style="background:var(--accent)"></span>Fuel</span><span><span class="dot" style="background:var(--amber)"></span>Service</span></div></div>
      ${stacked(months)}</section>
  </div>
  ${remind}
  ${svcRemind}`;
}

function viewSettings() {
  const s = S.data.settings;
  const pending = S.queue.length;
  const synced = S.lastSync ? new Date(S.lastSync).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'not yet';
  const seg = (act, cur, opts) => `<div class="seg">${opts.map(([k, l]) => `<button class="${cur === k ? 'on' : ''}" data-act="${act}" data-v="${k}">${l}</button>`).join('')}</div>`;
  return `
  <header class="top"><h1>Settings</h1></header>
  <div class="grid2">
  <div style="display:flex;flex-direction:column;gap:18px">
  <div class="set-group"><h2>Appearance</h2><div class="set-card pad">
    <div class="field"><span class="lbl">Theme</span>${seg('theme', s.theme, [['light', 'Light'], ['dark', 'Dark'], ['auto', 'Auto']])}</div>
    <div class="field"><span class="lbl">Accent colour</span><div class="swatches">${ACCENTS.map(([c, n]) => `<button class="swatch ${s.accent === c ? 'on' : ''}" style="background:${c}" data-act="accent" data-v="${c}" aria-label="${n}"></button>`).join('')}</div></div>
    <div class="field"><span class="lbl">Currency</span>${seg('currency', s.currency, [['BDT', '৳ BDT'], ['USD', '$ USD']])}</div>
  </div></div>
  <div class="set-group"><h2>Money</h2><div class="set-card">
    <button class="set-row" data-act="budget"><span class="grow">Monthly budget</span><span class="v num">${s.budget ? money(s.budget) : 'Off'}</span>${icon('right')}</button>
    <button class="set-row" data-act="cats"><span class="grow">Categories</span><span class="v">${activeCats().length} · add, rename, colour</span>${icon('right')}</button>
  </div></div>
  <div class="set-group"><h2>Vehicles</h2><div class="set-card">
    ${vehicles().map((v) => `<button class="set-row" data-act="veh-edit" data-id="${esc(v.id)}">${icon(v.type === 'Car' ? 'car' : 'bike')}<span class="grow">${esc(v.name)}</span><span class="v">${v.active ? (v.oilKm ? 'Oil every ' + v.oilKm.toLocaleString('en-US') + ' km' : v.type) : 'Hidden'}</span>${icon('right')}</button>`).join('')}
    <button class="set-row" data-act="veh-new" style="color:var(--accent-ink)">${icon('plus')}<span class="grow">Add bike or car</span></button>
    <button class="set-row" data-act="toggle-veh"><span class="grow">Count vehicle costs in expenses</span><span class="switch ${s.includeVehicles ? 'on' : ''}" role="switch" aria-checked="${!!s.includeVehicles}"></span></button>
  </div></div>
  </div>
  <div style="display:flex;flex-direction:column;gap:18px">
  <div class="set-group"><h2>Security</h2><div class="set-card">
    <button class="set-row" data-act="pw"><span class="grow">Change password</span>${icon('right')}</button>
    <div class="set-row"><span class="grow">Signed in as</span><span class="v">${esc(localStorage.getItem(K.user) || '')}</span></div>
    <div class="set-row"><span class="grow">This device</span><span class="v">signed in until ${esc(new Date(S.auth.exp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }))}</span></div>
    <button class="set-row red" data-act="logout-all"><span class="grow">Sign out on all devices</span></button>
  </div></div>
  <div class="set-group"><h2>Data</h2><div class="set-card">
    ${S.data.sheetUrl ? `<a class="set-row" href="${esc(S.data.sheetUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--ink)"><span class="grow">Open my Google Sheet</span>${icon('ext')}</a>` : ''}
    <button class="set-row" data-act="export"><span class="grow">Export all to CSV</span>${icon('download')}</button>
    <button class="set-row" data-act="sync"><span class="grow">Sync now</span><span class="v">${S.syncing ? 'syncing…' : (S.error === 'offline' ? 'offline · ' : '') + 'last ' + esc(synced) + (pending ? ' · ' + pending + ' waiting' : '')}</span>${icon('sync')}</button>
  </div></div>
  <button class="btn line" data-act="lock" style="color:var(--bad)">${icon('lock')}Lock app</button>
  <div class="hint" style="text-align:center">Pocket Ledger ${VERSION}</div>
  </div>
  </div>`;
}

/* ================================================================ shell, nav, render */
const TABS = [['home', 'Home', 'home'], ['reports', 'Reports', 'chart'], ['vehicle', 'Bike', 'bike'], ['settings', 'Settings', 'sliders']];
function showShell() {
  $('#app').innerHTML = `
    <main id="main" class="app"></main>
    <nav class="tabs" aria-label="Main">
      <div class="brand"><span class="logo">${icon('wallet')}</span>Pocket Ledger</div>
      <button class="btn primary add-wide" data-act="add-expense">${icon('plus')}Add expense</button>
      ${TABS.slice(0, 2).map(tabBtn).join('')}
      <button class="fab" data-act="add-expense" aria-label="Add expense">${icon('plus')}</button>
      ${TABS.slice(2).map(tabBtn).join('')}
    </nav>
    <div id="sync-pill" class="sync-pill hidden"></div>
    <div id="sheet-root"></div>
    <div id="toast" role="status" aria-live="polite"></div>`;
}
function tabBtn([k, l, ic]) { return `<button class="tab" data-act="tab" data-v="${k}" id="tab-${k}">${icon(ic)}<span>${l}</span></button>`; }

function render() {
  const main = $('#main');
  if (!main || !S.data) return;
  applyLook();
  const v = currentVeh();
  const vt = $('#tab-vehicle');
  if (vt) { vt.querySelector('span').textContent = activeVehicles().length > 1 ? 'Vehicles' : (v && v.type === 'Car' ? 'Car' : 'Bike'); vt.querySelector('path').setAttribute('d', ICON[v && v.type === 'Car' && activeVehicles().length === 1 ? 'car' : 'bike']); }
  const views = { home: viewHome, reports: viewReports, vehicle: viewVehicle, settings: viewSettings };
  const q = document.activeElement && document.activeElement.id === 'q';
  main.innerHTML = (views[S.ui.tab] || viewHome)();
  $$('.tab').forEach((b) => b.classList.toggle('on', b.dataset.v === S.ui.tab));
  if (q && $('#q')) { const el = $('#q'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  syncPill();
}
function syncPill() {
  const el = $('#sync-pill');
  if (!el) return;
  const n = S.queue.length;
  let txt = '';
  if (S.error === 'offline' || !navigator.onLine) txt = n ? `Offline · ${n} waiting to sync` : '';
  else if (n && S.syncing) txt = 'Saving…';
  else if (n && S.error) txt = `${n} not synced yet`;
  el.innerHTML = txt ? icon(S.error === 'offline' || !navigator.onLine ? 'cloudoff' : 'sync') + esc(txt) : '';
  el.classList.toggle('hidden', !txt);
}
function setTab(t) {
  if (!['home', 'reports', 'vehicle', 'settings'].includes(t)) t = 'home';
  if (S.ui.tab !== t) { S.ui.tab = t; S.ui.limit = 60; }
  history.replaceState(history.state, '', '#' + t);
  render();
  window.scrollTo(0, 0);
}
let toastT;
function toast(msg, isErr) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'show' + (isErr ? ' error' : '');
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.className = ''; }, isErr ? 4200 : 2200);
}

/* ---------- bottom sheets (Android back button closes them) */
let sheetOpen = false;
function openSheet(html, focusSel) {
  const root = $('#sheet-root');
  root.innerHTML = `<div class="backdrop" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  root.classList.add('open');
  document.body.style.overflow = 'hidden';
  if (!sheetOpen) { history.pushState({ sheet: 1 }, '', location.hash || '#' + S.ui.tab); sheetOpen = true; }
  const f = focusSel && $(focusSel, root);
  if (f) f.focus({ preventScroll: true }); // same tap = phone keyboard opens at once
}
function closeSheet(fromPop) {
  if (!sheetOpen) return;
  sheetOpen = false;
  const root = $('#sheet-root');
  root.classList.remove('open'); root.innerHTML = '';
  document.body.style.overflow = '';
  if (!fromPop) history.back();
}
window.addEventListener('popstate', () => { if (sheetOpen) closeSheet(true); });
const sheetHead = (title) => `<div class="sheet-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn soft" data-act="close" aria-label="Close">${icon('close')}</button></div>`;

/* ================================================================ forms */
function expenseForm(rec) {
  const edit = !!rec;
  const list = activeCats();
  if (rec && !list.some((c) => c.name === rec.category)) { const c = S.data.category.find((x) => x.name === rec.category); if (c) list.push(c); }
  const sel = rec ? rec.category : (list.find((c) => c.name === S.ui.lastCat) || list[0] || {}).name || '';
  openSheet(`<form id="f-expense" data-id="${edit ? esc(rec.id) : ''}" novalidate>
    ${sheetHead(edit ? 'Edit expense' : 'Add expense')}
    <div class="amount-box"><label for="amt" class="small muted">Amount</label><div class="row"><span class="cur">${esc(curSym())}</span><input id="amt" name="amount" class="num" inputmode="decimal" autocomplete="off" placeholder="0" value="${edit ? esc(rec.amount) : ''}"></div></div>
    <div class="field"><span class="lbl">Category</span><div class="cat-grid">${list.map((c) => `<button type="button" class="cat-btn ${c.name === sel ? 'on' : ''}" data-act="pick-cat" data-v="${esc(c.name)}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="color:${esc(c.color)}"><path d="${ICON[c.icon] || ICON.others}"/></svg><span>${esc(c.name)}</span></button>`).join('')}</div>
      <input type="hidden" name="category" value="${esc(sel)}"></div>
    ${dateField(edit ? rec.date : today())}
    <div class="field"><label for="cm">Comment <span class="opt">(optional)</span></label><input id="cm" class="input" name="comment" maxlength="300" autocomplete="off" placeholder="e.g. Lunch with team" value="${edit ? esc(rec.comment) : ''}"></div>
    <p class="err" id="err"></p>
    <div class="btn-row">${edit ? `<button type="button" class="btn danger" data-act="delete" data-kind="expense" data-id="${esc(rec.id)}">Delete</button>` : '<button type="button" class="btn" data-act="save-another">Save &amp; add another</button>'}<button class="btn primary">Save</button></div>
  </form>`, edit ? null : '#amt');
}
function dateField(val) {
  return `<div class="field"><label for="dt">Date</label><div class="row"><input id="dt" class="input" type="date" name="date" value="${esc(val)}" required>
    <button type="button" class="btn sm" data-act="quick-date" data-v="0">Today</button><button type="button" class="btn sm" data-act="quick-date" data-v="-1">Yesterday</button></div></div>`;
}
function odoInfo(vid, exceptId) {
  const st = vehStats(vid);
  const pts = st.fills.filter((f) => f.id !== exceptId).map((f) => ({ odo: f.odo, date: f.date })).concat(st.services.filter((s) => s.id !== exceptId).map((s) => ({ odo: s.odo, date: s.date })));
  return pts;
}
function lastOdoText(vid, exceptId) {
  const pts = odoInfo(vid, exceptId);
  if (!pts.length) return 'First entry for this vehicle';
  const max = Math.max(...pts.map((p) => p.odo));
  return `Last reading ${max.toLocaleString('en-US')} km`;
}
function fuelForm(rec) {
  const v = rec ? vehById(rec.vehicleId) : currentVeh();
  if (!v) return toast('Add a vehicle in Settings first', true);
  openSheet(`<form id="f-fuel" data-id="${rec ? esc(rec.id) : ''}" data-veh="${esc(v.id)}" novalidate>
    ${sheetHead((rec ? 'Edit fuel · ' : 'Fuel · ') + v.name)}
    <div class="fields2">
      <div class="field"><label for="dt">Date</label><input id="dt" class="input" type="date" name="date" value="${esc(rec ? rec.date : today())}"></div>
      <div class="field"><label for="odo">Odometer (km)</label><input id="odo" class="input num" name="odo" inputmode="numeric" autocomplete="off" value="${rec ? esc(rec.odo) : ''}"></div>
    </div>
    <div class="hint" id="odo-hint" style="margin-top:-6px">${esc(lastOdoText(v.id, rec && rec.id))}</div>
    <div class="fields2">
      <div class="field"><label for="lt">Fuel (litres)</label><input id="lt" class="input num" name="litres" inputmode="decimal" autocomplete="off" value="${rec ? esc(rec.litres) : ''}"></div>
      <div class="field"><label for="fa">Amount (${esc(curSym())})</label><input id="fa" class="input num" name="amount" inputmode="decimal" autocomplete="off" value="${rec ? esc(rec.amount) : ''}"></div>
    </div>
    <div class="calc"><div><span class="small muted">Price per litre</span><b class="num" id="ppl">—</b></div><div id="mil-box"><span class="small muted">Mileage this fill</span><b class="num" id="mil">—</b></div></div>
    <label class="check"><input type="checkbox" name="full" ${!rec || rec.full ? 'checked' : ''}>Filled to full tank <span class="small muted">(for correct mileage)</span></label>
    <div class="field"><label for="cm">Comment <span class="opt">(optional)</span></label><input id="cm" class="input" name="comment" maxlength="300" autocomplete="off" placeholder="e.g. pump name, octane" value="${rec ? esc(rec.comment) : ''}"></div>
    <p class="err" id="err"></p>
    <div class="btn-row">${rec ? `<button type="button" class="btn danger" data-act="delete" data-kind="fuel" data-id="${esc(rec.id)}">Delete</button>` : ''}<button class="btn primary">Save</button></div>
  </form>`, rec ? null : '#odo');
  fuelCalc();
}
function fuelCalc() {
  const f = $('#f-fuel');
  if (!f) return;
  const odo = parseNum(f.odo.value), lt = parseNum(f.litres.value), amt = parseNum(f.amount.value), id = f.dataset.id;
  $('#ppl').textContent = lt > 0 && amt > 0 ? money(amt / lt) : '—';
  let mil = null;
  if (f.full.checked && odo > 0 && lt > 0) {
    const fills = S.data.fuel.filter((x) => x.vehicleId === f.dataset.veh && x.id !== id && x.odo < odo).sort((a, b) => a.odo - b.odo);
    let lastFullIdx = -1;
    fills.forEach((x, i) => { if (x.full) lastFullIdx = i; });
    if (lastFullIdx >= 0) {
      const litres = lt + sum(fills.slice(lastFullIdx + 1), (x) => x.litres);
      mil = (odo - fills[lastFullIdx].odo) / litres;
    }
  }
  $('#mil').textContent = mil && mil < 300 ? num1(mil) + ' km/L' : '—';
  $('#mil-box').className = mil && mil < 300 ? 'good' : '';
  const pts = odoInfo(f.dataset.veh, id);
  const max = pts.length ? Math.max(...pts.map((p) => p.odo)) : null;
  $('#odo-hint').textContent = max === null ? 'First entry for this vehicle' : `Last reading ${max.toLocaleString('en-US')} km` + (odo > max ? ` · +${(odo - max).toLocaleString('en-US')} km since` : '');
}
function serviceForm(rec) {
  const v = rec ? vehById(rec.vehicleId) : currentVeh();
  if (!v) return toast('Add a vehicle in Settings first', true);
  const type = rec ? rec.type : S.ui.lastSvc || 'Oil change';
  const types = SERVICE_TYPES.includes(type) ? SERVICE_TYPES : SERVICE_TYPES.concat([type]);
  openSheet(`<form id="f-service" data-id="${rec ? esc(rec.id) : ''}" data-veh="${esc(v.id)}" novalidate>
    ${sheetHead((rec ? 'Edit service · ' : 'Service · ') + v.name)}
    <div class="fields2">
      <div class="field"><label for="dt">Date</label><input id="dt" class="input" type="date" name="date" value="${esc(rec ? rec.date : today())}"></div>
      <div class="field"><label for="odo">Odometer (km)</label><input id="odo" class="input num" name="odo" inputmode="numeric" autocomplete="off" value="${rec ? esc(rec.odo) : ''}"></div>
    </div>
    <div class="hint" style="margin-top:-6px">${esc(lastOdoText(v.id, rec && rec.id))}</div>
    <div class="field"><span class="lbl">Type</span><div class="chips wrap">${types.map((t) => `<button type="button" class="chip ${t === type ? 'on' : ''}" data-act="pick-type" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div><input type="hidden" name="type" value="${esc(type)}"></div>
    <div class="field"><label for="cost">Cost (${esc(curSym())})</label><input id="cost" class="input num" name="cost" inputmode="decimal" autocomplete="off" value="${rec ? esc(rec.cost) : ''}"></div>
    <div class="field"><label for="cm">Comment <span class="opt">(optional)</span></label><input id="cm" class="input" name="comment" maxlength="300" autocomplete="off" placeholder="e.g. 10W-40, 1 L + filter" value="${rec ? esc(rec.comment) : ''}"></div>
    <div class="field"><label for="nsd">Next service date <span class="opt">(optional)</span></label><input id="nsd" class="input" type="date" name="nsd" value="${esc(v.nextService || '')}"><span class="hint">The Bike tab counts down to this date.</span></div>
    <p class="err" id="err"></p>
    <div class="btn-row">${rec ? `<button type="button" class="btn danger" data-act="delete" data-kind="service" data-id="${esc(rec.id)}">Delete</button>` : ''}<button class="btn primary">Save</button></div>
  </form>`, rec ? null : '#odo');
}
function checkOdo(vid, id, date, odo) {
  const pts = odoInfo(vid, id);
  const before = pts.filter((p) => p.date < date).map((p) => p.odo), after = pts.filter((p) => p.date > date).map((p) => p.odo);
  if (before.length && odo < Math.max(...before)) return `Odometer is lower than an earlier reading (${Math.max(...before).toLocaleString('en-US')} km). Please check.`;
  if (after.length && odo > Math.min(...after)) return `Odometer is higher than a later reading (${Math.min(...after).toLocaleString('en-US')} km). Please check the date.`;
  return '';
}

function budgetForm() {
  openSheet(`<form id="f-budget" novalidate>${sheetHead('Monthly budget')}
    <div class="field"><label for="bd">Budget per month (${esc(curSym())})</label><input id="bd" class="input num" name="budget" inputmode="decimal" autocomplete="off" value="${S.data.settings.budget || ''}" placeholder="0 = no budget"></div>
    <p class="hint">Leave empty or 0 to hide the budget bar.</p><p class="err" id="err"></p>
    <button class="btn primary">Save</button></form>`, '#bd');
}
function catsSheet() {
  openSheet(`${sheetHead('Categories')}
    <div class="list">${cats().map((c) => `<button class="item" data-act="cat-edit" data-id="${esc(c.id)}"><span class="ico" style="background:${esc(c.color)}22;color:${esc(c.color)}">${icon(c.icon)}</span><span class="txt"><span class="t1">${esc(c.name)}</span>${c.active ? '' : '<span class="t2">Hidden</span>'}</span>${icon('right')}</button>`).join('')}</div>
    <button class="btn primary" data-act="cat-new">${icon('plus')}Add category</button>`);
}
function catForm(c) {
  const color = c ? c.color : COLORS[S.data.category.length % COLORS.length], ic = c ? c.icon : 'others';
  openSheet(`<form id="f-cat" data-id="${c ? esc(c.id) : ''}" novalidate>${sheetHead(c ? 'Edit category' : 'New category')}
    <div class="field"><label for="cn">Name</label><input id="cn" class="input" name="nm" maxlength="30" autocomplete="off" value="${c ? esc(c.name) : ''}"></div>
    <div class="field"><span class="lbl">Colour</span><div class="swatches">${COLORS.map((x) => `<button type="button" class="swatch ${x === color ? 'on' : ''}" style="background:${x}" data-act="pick-color" data-v="${x}" aria-label="Colour ${x}"></button>`).join('')}</div><input type="hidden" name="color" value="${color}"></div>
    <div class="field"><span class="lbl">Icon</span><div class="cat-grid">${ICON_CHOICES.map((x) => `<button type="button" class="cat-btn ${x === ic ? 'on' : ''}" data-act="pick-icon" data-v="${x}" aria-label="${x}">${icon(x)}</button>`).join('')}</div><input type="hidden" name="icon" value="${ic}"></div>
    ${c ? `<label class="check"><input type="checkbox" name="hide" ${c.active ? '' : 'checked'}>Hide this category <span class="small muted">(old entries stay)</span></label>` : ''}
    ${c ? '<p class="hint">Renaming also renames it on all old entries.</p>' : ''}
    <p class="err" id="err"></p><button class="btn primary">Save</button></form>`, c ? null : '#cn');
}
function vehForm(v) {
  const type = v ? v.type : 'Bike';
  openSheet(`<form id="f-veh" data-id="${v ? esc(v.id) : ''}" novalidate>${sheetHead(v ? 'Edit vehicle' : 'Add vehicle')}
    <div class="field"><label for="vn">Name</label><input id="vn" class="input" name="nm" maxlength="30" autocomplete="off" placeholder="e.g. My bike, Office car" value="${v ? esc(v.name) : ''}"></div>
    <div class="field"><span class="lbl">Type</span><div class="seg">${['Bike', 'Car'].map((t) => `<button type="button" class="${t === type ? 'on' : ''}" data-act="pick-vtype" data-v="${t}">${t}</button>`).join('')}</div><input type="hidden" name="type" value="${type}"></div>
    <div class="field"><label for="oil">Oil change every (km)</label><input id="oil" class="input num" name="oilKm" inputmode="numeric" value="${v ? v.oilKm : 2000}"><span class="hint">0 turns the reminder off.</span></div>
    <div class="field"><label for="nsd">Next service date <span class="opt">(optional)</span></label><input id="nsd" class="input" type="date" name="nsd" value="${v ? esc(v.nextService || '') : ''}"><span class="hint">Empty = no service reminder.</span></div>
    ${v ? `<label class="check"><input type="checkbox" name="hide" ${v.active ? '' : 'checked'}>Hide this vehicle <span class="small muted">(sold — logs stay)</span></label>` : ''}
    <p class="err" id="err"></p><button class="btn primary">Save</button></form>`, v ? null : '#vn');
}
function svcDateForm(v) {
  openSheet(`<form id="f-nsd" data-id="${esc(v.id)}" novalidate>${sheetHead('Next service · ' + v.name)}
    <div class="field"><label for="nsd">Target date</label><input id="nsd" class="input" type="date" name="nsd" value="${esc(v.nextService || addDays(today(), 60))}"></div>
    <div class="chips wrap">${[[30, '1 month'], [60, '2 months'], [90, '3 months'], [180, '6 months']].map(([n, l]) => `<button type="button" class="chip" data-act="nsd-quick" data-v="${n}">${l}</button>`).join('')}</div>
    <p class="hint">From today. The Bike tab shows how many days are left.</p><p class="err" id="err"></p>
    <div class="btn-row">${v.nextService ? '<button type="button" class="btn" data-act="nsd-clear">Turn off</button>' : ''}<button class="btn primary">Save</button></div></form>`);
}
function pwForm() {
  openSheet(`<form id="f-pw" novalidate>${sheetHead('Change password')}
    <input type="text" name="username" value="${esc(localStorage.getItem(K.user) || '')}" autocomplete="username" class="hidden" readonly>
    <div class="field"><label for="p0">Current password</label><input id="p0" class="input" type="password" name="old" autocomplete="current-password"></div>
    <div class="field"><label for="p1">New password</label><input id="p1" class="input" type="password" name="new1" autocomplete="new-password" minlength="8"><span class="hint">At least 8 characters.</span></div>
    <div class="field"><label for="p2">Repeat new password</label><input id="p2" class="input" type="password" name="new2" autocomplete="new-password"></div>
    <p class="hint">Other devices will be signed out.</p><p class="err" id="err"></p>
    <button class="btn primary">Change password</button></form>`, '#p0');
}
function confirmSheet(title, text, okLabel, act, extra = '') {
  openSheet(`${sheetHead(title)}<p style="margin:0">${text}</p><div class="btn-row"><button class="btn" data-act="close">Cancel</button><button class="btn danger" data-act="${act}" ${extra}>${okLabel}</button></div>`);
}

function formErr(msg) { const e = $('#err'); if (e) e.textContent = msg; return false; }

const submitters = {
  'f-expense'(f, another) {
    const amount = parseNum(f.amount.value), category = f.category.value, date = f.date.value;
    if (!(amount > 0)) return formErr('Enter an amount.');
    if (!category) return formErr('Pick a category.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return formErr('Pick a date.');
    const rec = { id: f.dataset.id || newId(), date, amount: Math.round(amount * 100) / 100, category, comment: f.comment.value.trim() };
    S.ui.lastCat = category; saveUi();
    if (another) {
      change({ op: 'save', kind: 'expense', record: rec }, `Saved ${money(rec.amount)}`);
      f.amount.value = ''; f.comment.value = ''; formErr(''); f.amount.focus();
      return true;
    }
    closeSheet();
    change({ op: 'save', kind: 'expense', record: rec }, f.dataset.id ? 'Updated' : `Saved ${money(rec.amount)}`);
  },
  'f-fuel'(f) {
    const odo = parseNum(f.odo.value), litres = parseNum(f.litres.value), amount = parseNum(f.amount.value), date = f.date.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return formErr('Pick a date.');
    if (!(odo > 0)) return formErr('Enter the odometer reading.');
    if (!(litres > 0)) return formErr('Enter litres.');
    if (!(amount > 0)) return formErr('Enter the amount paid.');
    const bad = checkOdo(f.dataset.veh, f.dataset.id, date, odo);
    if (bad && f.dataset.warned !== String(odo)) { f.dataset.warned = String(odo); return formErr(bad + ' Tap Save again to keep it.'); }
    closeSheet();
    change({ op: 'save', kind: 'fuel', record: { id: f.dataset.id || newId(), date, vehicleId: f.dataset.veh, odo: Math.round(odo), litres: Math.round(litres * 1000) / 1000, amount: Math.round(amount * 100) / 100, full: f.full.checked, comment: f.comment.value.trim() } }, f.dataset.id ? 'Updated' : 'Fuel saved');
  },
  'f-service'(f) {
    const odo = parseNum(f.odo.value), cost = parseNum(f.cost.value), date = f.date.value, type = f.type.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return formErr('Pick a date.');
    if (!(odo > 0)) return formErr('Enter the odometer reading.');
    if (!(cost >= 0) || f.cost.value.trim() === '') return formErr('Enter the cost (0 if free).');
    const bad = checkOdo(f.dataset.veh, f.dataset.id, date, odo);
    if (bad && f.dataset.warned !== String(odo)) { f.dataset.warned = String(odo); return formErr(bad + ' Tap Save again to keep it.'); }
    const nsd = f.nsd.value;
    if (nsd && !/^\d{4}-\d{2}-\d{2}$/.test(nsd)) return formErr('Pick a valid next service date.');
    S.ui.lastSvc = type; saveUi();
    closeSheet();
    const veh = vehById(f.dataset.veh);
    if (veh && (veh.nextService || '') !== nsd) change({ op: 'save', kind: 'vehicle', record: Object.assign({}, veh, { nextService: nsd }) });
    change({ op: 'save', kind: 'service', record: { id: f.dataset.id || newId(), date, vehicleId: f.dataset.veh, odo: Math.round(odo), type, cost: Math.round(cost * 100) / 100, comment: f.comment.value.trim() } }, f.dataset.id ? 'Updated' : 'Service saved');
  },
  'f-budget'(f) {
    const v = f.budget.value.trim() === '' ? 0 : parseNum(f.budget.value);
    if (!(v >= 0)) return formErr('Enter a number.');
    closeSheet();
    change({ op: 'settings', settings: { budget: Math.round(v) } }, 'Budget saved');
  },
  'f-cat'(f) {
    const name = f.nm.value.trim().replace(/\s+/g, ' ');
    if (!name) return formErr('Enter a name.');
    const id = f.dataset.id;
    if (S.data.category.some((c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) return formErr('This name is already used.');
    const old = id ? S.data.category.find((c) => c.id === id) : null;
    const rec = { id: id || newId(), name, color: f.color.value, icon: f.icon.value, order: old ? old.order : Math.max(0, ...S.data.category.map((c) => c.order)) + 1, active: !(f.hide && f.hide.checked) };
    change({ op: 'save', kind: 'category', record: rec }, 'Category saved');
    catsSheet();
  },
  'f-veh'(f) {
    const name = f.nm.value.trim().replace(/\s+/g, ' ');
    if (!name) return formErr('Enter a name.');
    const oil = f.oilKm.value.trim() === '' ? 0 : parseNum(f.oilKm.value);
    if (!(oil >= 0)) return formErr('Oil interval must be a number.');
    const id = f.dataset.id, old = id ? vehById(id) : null;
    if (S.data.vehicle.some((v) => v.id !== id && v.name.toLowerCase() === name.toLowerCase())) return formErr('This name is already used.');
    const active = !(f.hide && f.hide.checked);
    if (old && old.active && !active && activeVehicles().length === 1) return formErr('Keep at least one vehicle visible.');
    const nsd = f.nsd.value;
    if (nsd && !/^\d{4}-\d{2}-\d{2}$/.test(nsd)) return formErr('Pick a valid service date.');
    const rec = { id: id || newId(), name, type: f.type.value === 'Car' ? 'Car' : 'Bike', oilKm: Math.round(oil), nextService: nsd, active, order: old ? old.order : Math.max(0, ...S.data.vehicle.map((v) => v.order)) + 1 };
    if (!id) { S.ui.veh = rec.id; saveUi(); }
    closeSheet();
    change({ op: 'save', kind: 'vehicle', record: rec }, 'Vehicle saved');
  },
  'f-nsd'(f) {
    const v = vehById(f.dataset.id), nsd = f.nsd.value;
    if (!v) return closeSheet();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nsd)) return formErr('Pick a date.');
    closeSheet();
    change({ op: 'save', kind: 'vehicle', record: Object.assign({}, v, { nextService: nsd }) }, 'Service date saved');
  },
  async 'f-pw'(f) {
    if (!f.old.value) return formErr('Enter your current password.');
    if (f.new1.value.length < 8) return formErr('New password needs at least 8 characters.');
    if (f.new1.value !== f.new2.value) return formErr('The new passwords do not match.');
    const btn = f.querySelector('.btn.primary'); btn.disabled = true; btn.textContent = 'Changing…';
    try {
      const r = await api('changePassword', { oldPassword: f.old.value, newPassword: f.new1.value, remember: S.auth.remember });
      saveToken(r, S.auth.remember); persist();
      closeSheet(); toast('Password changed');
    } catch (e) { formErr(e.message); btn.disabled = false; btn.textContent = 'Change password'; }
  },
};

/* ================================================================ export */
function exportCsv() {
  const d = S.data;
  const cell = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const vn = (id) => (vehById(id) || {}).name || '';
  const rows = [['Type', 'Date', 'Amount', 'Category / Vehicle', 'Odometer (km)', 'Litres', 'Service type', 'Full tank', 'Comment']];
  d.expense.slice().sort(byNewest).forEach((x) => rows.push(['Expense', x.date, x.amount, x.category, '', '', '', '', x.comment]));
  d.fuel.slice().sort(byNewest).forEach((x) => rows.push(['Fuel', x.date, x.amount, vn(x.vehicleId), x.odo, x.litres, '', x.full ? 'yes' : 'no', x.comment]));
  d.service.slice().sort(byNewest).forEach((x) => rows.push(['Service', x.date, x.cost, vn(x.vehicleId), x.odo, '', x.type, '', x.comment]));
  const blob = new Blob(['﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `pocket-ledger-${today()}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('CSV downloaded');
}

/* ================================================================ events */
const actions = {
  tab: (el) => setTab(el.dataset.v),
  month: (el) => { const n = Number(el.dataset.v); const m = addMonths(S.ui.month, n); if (m <= thisMonth()) { S.ui.month = m; S.ui.limit = 60; render(); } },
  period: (el) => { S.ui.period = el.dataset.v; S.ui.cat = ''; S.ui.limit = 60; saveUi(); render(); },
  catf: (el) => { S.ui.cat = el.dataset.v; S.ui.limit = 60; render(); },
  more: () => { S.ui.limit += 100; render(); },
  veh: (el) => { S.ui.veh = el.dataset.v; S.ui.vlimit = 30; saveUi(); render(); },
  vmore: () => { S.ui.vlimit = (S.ui.vlimit || 30) + 50; render(); },
  'add-expense': () => expenseForm(),
  'add-fuel': () => fuelForm(),
  'add-service': () => serviceForm(),
  edit: (el) => {
    const kind = el.dataset.kind, rec = S.data[kind].find((x) => x.id === el.dataset.id);
    if (!rec) return;
    (kind === 'expense' ? expenseForm : kind === 'fuel' ? fuelForm : serviceForm)(rec);
  },
  delete: (el) => confirmSheet('Delete this entry?', 'This cannot be undone.', 'Delete', 'delete-yes', `data-kind="${esc(el.dataset.kind)}" data-id="${esc(el.dataset.id)}"`),
  'delete-yes': (el) => { closeSheet(); change({ op: 'delete', kind: el.dataset.kind, id: el.dataset.id }, 'Deleted'); },
  close: () => closeSheet(),
  'pick-cat': (el) => { $$('.cat-btn', el.parentNode).forEach((b) => b.classList.toggle('on', b === el)); el.closest('form').category.value = el.dataset.v; },
  'pick-type': (el) => { $$('.chip', el.parentNode).forEach((b) => b.classList.toggle('on', b === el)); el.closest('form').type.value = el.dataset.v; },
  'pick-vtype': (el) => { $$('button', el.parentNode).forEach((b) => b.classList.toggle('on', b === el)); const f = el.closest('form'); f.type.value = el.dataset.v; if (!f.dataset.id) f.oilKm.value = el.dataset.v === 'Car' ? 5000 : 2000; },
  'pick-color': (el) => { $$('.swatch', el.parentNode).forEach((b) => b.classList.toggle('on', b === el)); el.closest('form').color.value = el.dataset.v; },
  'pick-icon': (el) => { $$('.cat-btn', el.parentNode).forEach((b) => b.classList.toggle('on', b === el)); el.closest('form').icon.value = el.dataset.v; },
  'quick-date': (el) => { const f = el.closest('form'); f.date.value = addDays(today(), Number(el.dataset.v)); },
  'save-another': (el) => submitters['f-expense'](el.closest('form'), true),
  theme: (el) => change({ op: 'settings', settings: { theme: el.dataset.v } }),
  accent: (el) => change({ op: 'settings', settings: { accent: el.dataset.v } }),
  currency: (el) => change({ op: 'settings', settings: { currency: el.dataset.v } }),
  'toggle-veh': () => change({ op: 'settings', settings: { includeVehicles: !S.data.settings.includeVehicles } }),
  budget: () => budgetForm(),
  cats: () => catsSheet(),
  'cat-edit': (el) => catForm(S.data.category.find((c) => c.id === el.dataset.id)),
  'cat-new': () => catForm(null),
  'veh-edit': (el) => vehForm(vehById(el.dataset.id)),
  'veh-new': () => vehForm(null),
  'svc-date': () => { const v = currentVeh(); if (v) svcDateForm(v); },
  'nsd-quick': (el) => { el.closest('form').nsd.value = addDays(today(), Number(el.dataset.v)); },
  'nsd-clear': (el) => { const v = vehById(el.closest('form').dataset.id); closeSheet(); if (v) change({ op: 'save', kind: 'vehicle', record: Object.assign({}, v, { nextService: '' }) }, 'Service reminder off'); },
  pw: () => pwForm(),
  export: () => exportCsv(),
  sync: () => { syncNow({ pull: true }); render(); },
  lock: () => confirmSheet('Lock the app?', S.queue.length ? `${S.queue.length} change(s) are not synced yet. They stay on this phone and sync after you sign in again.` : 'You will need your password to open it again.', 'Lock', 'lock-yes'),
  'lock-yes': () => { closeSheet(); signOut(false); },
  'logout-all': () => confirmSheet('Sign out everywhere?', 'Every phone and computer (this one too) will need the password again.', 'Sign out all', 'logout-all-yes'),
  'logout-all-yes': () => { closeSheet(); signOut(true); },
  'show-pw': (el) => { const i = el.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; el.setAttribute('aria-label', i.type === 'password' ? 'Show password' : 'Hide password'); },
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const fn = submitters[f.id] || authSubmit[f.id];
  if (fn) fn(f, false);
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'q') {
    S.ui.q = t.value; S.ui.limit = 60;
    const r = periodRange();
    const box = $('#entries');
    if (box) box.innerHTML = entriesHtml(inRange(allEntries(), r.from, r.to));
  } else if (t.closest && t.closest('#f-fuel')) fuelCalc();
  if (t.form && t.form.dataset.warned) delete t.form.dataset.warned;
});
document.addEventListener('change', (e) => { if (e.target.closest && e.target.closest('#f-fuel')) fuelCalc(); });
window.addEventListener('hashchange', () => { if (S.data && $('#main')) { const t = location.hash.slice(1); if (t && t !== S.ui.tab) setTab(t); } });
window.addEventListener('online', () => { S.error = ''; syncNow({ pull: true }); });
window.addEventListener('offline', () => { S.error = 'offline'; syncPill(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !S.auth) return;
  if (S.auth.exp < Date.now()) return onSignedOut('Session ended. Please sign in.');
  if (Date.now() - S.lastPull > 30000 || S.queue.length) syncNow({ pull: true });
  if (S.ui.month > thisMonth()) S.ui.month = thisMonth();
});

/* ================================================================ sign-in screens */
function authScreen(msg) {
  closeSheet(true);
  const user = localStorage.getItem(K.user) || '';
  $('#app').innerHTML = `<div class="auth">
    <div class="brand"><div class="logo">${icon('wallet')}</div><h1>Pocket Ledger</h1></div>
    <form id="f-login" class="card" novalidate>
      <div class="field"><label for="un">Username</label><input id="un" class="input" name="username" value="${esc(user)}" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></div>
      <div class="field"><label for="pw">Password</label>
        <div class="pw-wrap"><input id="pw" type="password" name="password" autocomplete="current-password"><button type="button" class="icon-btn" data-act="show-pw" aria-label="Show password">${icon('eye')}</button></div></div>
      <label class="check"><input type="checkbox" name="remember" checked>Keep me signed in for 1 week</label>
      <button class="btn primary">Sign in</button>
      <p class="err" id="err">${esc(msg || '')}</p>
    </form></div>`;
  const first = user ? $('#pw') : $('#un');
  if (first && !('ontouchstart' in window)) first.focus();
}
const authSubmit = {
  async 'f-login'(f) {
    if (!f.username.value.trim()) return formErr('Enter your username.');
    if (!f.password.value) return formErr('Enter your password.');
    await doAuth(f, 'login', { username: f.username.value.trim(), password: f.password.value, remember: f.remember.checked }, 'Signing in…');
  },
};
async function doAuth(f, action, payload, busy) {
  const btn = f.querySelector('.btn.primary'), label = btn.textContent;
  btn.disabled = true; btn.textContent = busy; formErr('');
  try {
    const r = await api(action, payload);
    saveToken(r, payload.remember);
    if (r.username) localStorage.setItem(K.user, r.username);
    S.data = null; S.rev = 0;
    $('#app').innerHTML = '<div class="center-screen"><div class="spinner" aria-label="Loading"></div></div>';
    await syncNow({ pull: true });
    if (S.data) { showShell(); setTab('home'); }
  } catch (e) {
    btn.disabled = false; btn.textContent = label; formErr(e.message);
    if (f.password) { f.password.value = ''; f.password.focus(); }
  }
}
function onSignedOut(msg) {
  clearToken(); wipeLocalData();
  authScreen(msg);
}
async function signOut(all) {
  const t = S.auth;
  if (t) api(all ? 'logoutAll' : 'logout').catch(() => {});
  clearToken(); wipeLocalData();
  authScreen();
}
function showFatal(msg) {
  if ($('#main')) return toast(msg, true);
  $('#app').innerHTML = `<div class="auth"><div class="brand"><div class="logo">${icon('wallet')}</div><h1>Pocket Ledger</h1></div>
    <div class="card"><p>${esc(msg)}</p><button class="btn primary" data-act="retry">Try again</button></div></div>`;
}
actions.retry = () => location.reload();

/* ================================================================ start */
async function boot() {
  applyLook();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!API) {
    $('#app').innerHTML = `<div class="auth"><div class="brand"><div class="logo">${icon('wallet')}</div><h1>Pocket Ledger</h1></div><div class="card"><p>Almost ready: put your Apps Script web app URL into <b>config.js</b> (see SETUP.md step 4).</p></div></div>`;
    return;
  }
  S.queue = readJSON(localStorage, K.queue, []);
  Object.assign(S.ui, readJSON(localStorage, K.ui, {}));
  S.lastSync = Number(localStorage.getItem(K.synced)) || 0;
  S.auth = getToken();
  if (S.auth) {
    const cached = readJSON(store(), K.data, null);
    if (cached && cached.data) {
      S.data = cached.data; S.rev = cached.rev || 0;
      showShell(); setTab(location.hash.slice(1) || 'home');  // instant: show the saved copy first
      syncNow({ pull: true });                              // then refresh quietly
    } else {
      await syncNow({ pull: true });
      if (S.data) { showShell(); setTab(location.hash.slice(1) || 'home'); }
    }
    return;
  }
  clearToken();
  authScreen();
  try { const st = await api('status'); if (!st.ready && !S.auth) formErr('Not set up yet: run initialSetup in Apps Script (SETUP.md step 2).'); }
  catch (e) { if (!S.auth) formErr(e.message); }
}
boot();
})();
