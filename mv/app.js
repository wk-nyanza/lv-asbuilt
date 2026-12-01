/* WK MV As-Built — general medium-voltage line as-built field app
   Copyright (c) 2026 Eng. Wilbert KIRARA, Expert Surveyor in Electrical Power Lines. All rights reserved.
   The DGPS gives the precise coordinates; everything else (line, structure, back structure, support description,
   pole, assembly, equipment, stays, earthing, foundation, conductor, observations, photos) is recorded here and
   linked to the DGPS point ID. No project data is built in: lines and support descriptions belong to each project. */
'use strict';
var BUILD = '2026-12-01-mv2', APP_NAME = 'WK MV As-Built', KEY = 'wkmv.v1';

/* ===================================================================== lists */
var CATS = [
  {k: 'TAP', t: 'Tap on existing line', c: '#ca8a04', asm: 'T-off str-str 70kN', ic: 'M12 3v18M5 7h14M7 7l-3 5M17 7l3 5M3 20h18'},
  {k: 'INT', t: 'Intermediate', c: '#475569', asm: 'Susp Str 10kN', ic: 'M12 3v18M6 7h12M9 7v2M15 7v2'},
  {k: 'DEV', t: 'Small angle 1–9°', c: '#0891b2', asm: '1°-9°dev 10kN', ic: 'M12 4v17M4 9l8-3 8 1'},
  {k: 'INL', t: 'In-line strain', c: '#7c3aed', asm: 'Inline str 70kN', ic: 'M12 3v18M3 8h18M6 8l-2 3M18 8l2 3'},
  {k: 'A60', t: 'Angle 10–60°', c: '#2563eb', asm: '10-60° dev 70kN', ic: 'M12 3v18M3 9l9-3 8 6M4 20l8-7'},
  {k: 'A90', t: 'Angle 60–90°', c: '#1d4ed8', asm: '60-90° dev 70kN', ic: 'M12 3v18M3 7h9v12M4 20l8-7'},
  {k: 'TOFF', t: 'T-off', c: '#0e7490', asm: 'T-off str-str 70kN', ic: 'M12 3v18M3 7h18M12 7l7 7'},
  {k: 'TERM', t: 'Terminal', c: '#b45309', asm: 'Term Str 70kN', ic: 'M12 3v18M3 7h9M4 20l8-7'},
  {k: 'TFO', t: 'Transformer', c: '#dc2626', asm: 'Term Str 70kN', ic: 'M12 3v18M3 7h9M8 12a3 3 0 1 0 0 .1M14 12a3 3 0 1 0 0 .1'},
  {k: 'LINK', t: 'Link (ABS / recloser)', c: '#059669', asm: 'Inline str 70kN', ic: 'M12 3v18M3 7h6M15 7h6M9 7l5-3'}
];
var CAT = {}; CATS.forEach(function (c) { CAT[c.k] = c; });
var ASSEMBLY = [['Susp Str 10kN', 'Suspension 10 kN'], ['1°-9°dev 10kN', '1°–9° dev. 10 kN'], ['Inline str 70kN', 'In-line strain 70 kN'],
  ['10-60° dev 70kN', '10°–60° dev. 70 kN'], ['60-90° dev 70kN', '60°–90° dev. 70 kN'], ['Term Str 70kN', 'Terminal 70 kN'], ['T-off str-str 70kN', 'T-off str-str 70 kN']];
var MATERIALS = ['Wood', 'Steel', 'Concrete', 'Other'];
var HEIGHTS = {Wood: ['10', '11', '12', '14'], Steel: ['10', '12', '14'], Concrete: ['10', '12', '14']};
var CLASSES = {Wood: ['S140', 'S190', 'S255'], Steel: ['S800'], Concrete: ['C850', 'C1000', 'C1250']};
var STAKE_POLES = ['12 S140', '12 S190', '12 S255', '14 S255', '12 S800', '14 S800', '12 C850', '12 C1000', '12 C1250'];
var CROSSARM = ['None', 'Single steel', 'Double steel', 'Wooden', 'Horizontal (post)'];
var INSUL = ['Pin', 'Line post', 'Strain (disc / polymer)', 'Pin + strain'];
var CONDUCTORS = ['70/12 ACSR', '120/20 ACSR', '50/8 ACSR', '35 AAAC', '95 AAAC', '150 AAAC', 'Existing'];
var KVA = ['25', '50', '100', '160', '250', '400', '630'];
var OBS = ['Danger plate', 'Anti-climbing device', 'Number plate', 'Pole leaning', 'Pole damaged', 'Stay without guard',
  'Vegetation in corridor', 'Road crossing', 'River / wetland crossing', 'LV line crossing', 'Telecom crossing', 'House under the line'];
var PHOTO_KINDS = [['general', 'General view', true], ['top', 'Top / cross-arm'], ['stay', 'Stay(s)'], ['earth', 'Earthing'],
  ['equip', 'Equipment (TFO / DOF / ABS)'], ['plate', 'Nameplate'], ['base', 'Pole base'], ['other', 'Other']];
var PK = {}; PHOTO_KINDS.forEach(function (k) { PK[k[0]] = k[1]; });
var DEFAULT_CATALOG = ['EXISTING-TAP', 'S140_1p_INT_12', 'S190_1p_INT_12', 'S190_1-9 susp.str', 'S190_1p_12INLINE', 'S190_1p_Strain_12', 'S190_2p_Strain_12',
  'S255_1p_INT-14', 'S255_1p_strain_12', 'S255_1p_strain_14', 'S255_2p_strain_12', 'S255_2p_Strain_14',
  'S800-1P_HORIZ INT_12', 'S800-1P_STRAIN_12', 'S800_2p_12-3m Xarm. Str', 'S800T-OFFHor_12', 'S800T-OFFHor_14', 'S800T-STRAIN_14',
  'C850_2p_strain_tfo_12', 'C1000_2p_strain_tfo_12'];

/* ===================================================================== utils */
function $(s) { return document.querySelector(s); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
function toast(t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { e.classList.remove('on'); }, 2600); }
function hav(a, b, c, d) { var r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r, h = Math.pow(Math.sin(x / 2), 2) + Math.cos(a * r) * Math.cos(c * r) * Math.pow(Math.sin(y / 2), 2); return 12742e3 * Math.asin(Math.sqrt(h)); }
function brg(a, b, c, d) { var r = Math.PI / 180, y = Math.sin((d - b) * r) * Math.cos(c * r), x = Math.cos(a * r) * Math.sin(c * r) - Math.sin(a * r) * Math.cos(c * r) * Math.cos((d - b) * r); return (Math.atan2(y, x) / r + 360) % 360; }
function fmtD(m) { return m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(2) + ' km'; }
function fmtAcc(e) { return e < 10 ? e.toFixed(1) : String(Math.round(e)); }
function pad2(n) { return String(n).padStart(2, '0'); }
function stampTime(iso) { var d = iso ? new Date(iso) : new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()); }
function fileStamp() { var d = new Date(); return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '_' + pad2(d.getHours()) + pad2(d.getMinutes()); }
function safe(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9\-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'NA'; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function nextId(v) { var m = String(v || '').match(/^(.*?)(\d+)(\D*)$/); if (!m) return ''; return m[1] + String(+m[2] + 1).padStart(m[2].length, '0') + m[3]; }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function each(sel, fn, root) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); }

/* Rwanda TM 2005 (ITRF2005 / GRS80, CM 30°E, k0 0.9999, FE 500 000, FN 5 000 000) */
var A = 6378137, F = 1 / 298.257222101, E2 = F * (2 - F), EP2 = E2 / (1 - E2), K0 = 0.9999, LON0 = 30 * Math.PI / 180, FE = 5e5, FN = 5e6;
function toGrid(lat, lon) {
  var n = lat * Math.PI / 180, o = lon * Math.PI / 180, r = A / Math.sqrt(1 - E2 * Math.pow(Math.sin(n), 2)), a = Math.pow(Math.tan(n), 2), i = EP2 * Math.pow(Math.cos(n), 2), s = (o - LON0) * Math.cos(n),
    l = A * ((1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * Math.pow(E2, 3) / 256) * n - (3 * E2 / 8 + 3 * E2 * E2 / 32 + 45 * Math.pow(E2, 3) / 1024) * Math.sin(2 * n) + (15 * E2 * E2 / 256 + 45 * Math.pow(E2, 3) / 1024) * Math.sin(4 * n) - 35 * Math.pow(E2, 3) / 3072 * Math.sin(6 * n));
  return {x: FE + K0 * r * (s + (1 - a + i) * Math.pow(s, 3) / 6 + (5 - 18 * a + a * a + 72 * i - 58 * EP2) * Math.pow(s, 5) / 120),
    y: FN + K0 * (l + r * Math.tan(n) * (s * s / 2 + (5 - a + 9 * i + 4 * i * i) * Math.pow(s, 4) / 24 + (61 - 58 * a + a * a + 600 * i - 330 * EP2) * Math.pow(s, 6) / 720))};
}

/* ===================================================================== storage */
var idb = null;
function idbOpen() {
  return new Promise(function (res) {
    try {
      if (!window.indexedDB) return res(null);
      var r = indexedDB.open('wkmv', 1);
      r.onupgradeneeded = function () { var d = r.result; ['kv', 'photos', 'tiles'].forEach(function (s) { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s); }); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); };
    } catch (e) { res(null); }
  });
}
function idbDo(store, mode, fn) {
  return new Promise(function (res, rej) {
    if (!idb) return rej(new Error('no db'));
    try { var t = idb.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = function () { res(q && q.result); }; t.onerror = t.onabort = function () { rej(t.error); }; }
    catch (e) { rej(e); }
  });
}
function kvSet(k, v) { return idbDo('kv', 'readwrite', function (s) { return s.put(v, k); }); }
function kvGet(k) { return idbDo('kv', 'readonly', function (s) { return s.get(k); }).catch(function () { return null; }); }
function photoPut(id, b) { return idbDo('photos', 'readwrite', function (s) { return s.put(b, id); }); }
function photoGet(id) { return idbDo('photos', 'readonly', function (s) { return s.get(id); }).catch(function () { return null; }); }
function photoDel(id) { return idbDo('photos', 'readwrite', function (s) { return s.delete(id); }).catch(function () {}); }
function tilePut(k, b) { return idbDo('tiles', 'readwrite', function (s) { return s.put(b, k); }); }
function tileGet(k) { return idbDo('tiles', 'readonly', function (s) { return s.get(k); }).catch(function () { return null; }); }
function tileCount() { return idbDo('tiles', 'readonly', function (s) { return s.count(); }).catch(function () { return 0; }); }
function tileClear() { return idbDo('tiles', 'readwrite', function (s) { return s.clear(); }).catch(function () {}); }

var S = {agent: {name: '', tel: ''}, project: {name: '', district: '', client: '', contractor: '', catalog: DEFAULT_CATALOG.slice()}, lines: [], curLine: null, records: [], lastDgps: '', carry: {}, draft: null};
var lastSaveOk = true, persistT = null;
function persist() {
  var js = JSON.stringify(S);
  return kvSet(KEY, js).then(function () { lastSaveOk = true; try { localStorage.setItem(KEY, js); } catch (e) {} saveBadge(); })
    .catch(function () { var ok = false; try { localStorage.setItem(KEY, js); ok = localStorage.getItem(KEY) === js; } catch (e) {} lastSaveOk = ok; saveBadge(); if (!ok) $('#storagewarn').style.display = 'block'; });
}
function persistSoon() { clearTimeout(persistT); persistT = setTimeout(persist, 400); }
function saveBadge() { var e = $('#savestate'); e.textContent = lastSaveOk ? '✓ saved on phone' : '⚠ NOT saved — export now'; e.style.color = lastSaveOk ? 'var(--good)' : 'var(--poor)'; }
function restoreState() {
  return kvGet(KEY).then(function (js) {
    if (!js) try { js = localStorage.getItem(KEY); } catch (e) {}
    if (js) try { var o = JSON.parse(js); for (var k in o) S[k] = o[k]; } catch (e) {}
    if (!S.project.catalog || !S.project.catalog.length) S.project.catalog = DEFAULT_CATALOG.slice();
  });
}

/* ===================================================================== lines & records helpers */
function LINE(id) { return S.lines.find(function (l) { return l.id === id; }) || null; }
function REC(id) { return S.records.find(function (r) { return r.id === id; }) || null; }
function lineRecs(lid) { return S.records.filter(function (r) { return r.lineId === lid; }); }
function lineVoltage(lid) { var l = LINE(lid); return l ? String(l.v) : '30'; }
function nextNo(lid) {
  var l = LINE(lid), pre = l ? (l.prefix || '') : '', mx = 0;
  lineRecs(lid).forEach(function (r) { var m = String(r.no || '').match(/(\d+)\D*$/); if (m) mx = Math.max(mx, +m[1]); });
  return pre ? pre + String(mx + 1).padStart(3, '0') : String(mx + 1);
}
function lastOfLine(lid, exceptId) { var rs = lineRecs(lid).filter(function (r) { return r.id !== exceptId; }); rs.sort(function (a, b) { return String(a.created).localeCompare(String(b.created)); }); return rs[rs.length - 1] || null; }
function recLabel(r) { var l = LINE(r.lineId); return (r.no || '?') + (l ? ' · ' + l.name : ''); }
function spanOf(r) { var f = r.from ? REC(r.from) : null; if (!f || !f.pos || !r.pos) return null; return hav(f.pos.lat, f.pos.lon, r.pos.lat, r.pos.lon); }

/* ===================================================================== GPS (same rules as WK LV As-Built) */
var GPS = {maxAcc: 25, minSamples: 15, target: 3, maxTime: 6e4, skipFirst: 2}, ACC_GOOD = 5, ACC_OK = 10;
var live = null, lastSat = null, cap = null, watchId = null;
function isSat(c) { return c.altitude != null && !isNaN(c.altitude); }
function grade(a) { return a == null ? null : a <= ACC_GOOD ? 'good' : a <= ACC_OK ? 'fair' : 'poor'; }
function gradeColor(g) { return g === 'good' ? '#059669' : g === 'fair' ? '#d97706' : g === 'poor' ? '#dc2626' : '#94a3b8'; }
function setChip(cls, big, lbl, src, srcCls) { $('#gpsChip').className = 'gpschip ' + (cls || ''); $('#gpsBig').textContent = big; $('#gpsLbl').textContent = lbl; var s = $('#gpsSrc'); s.textContent = src; s.className = 'src ' + (srcCls || ''); }
function startWatch() {
  if (watchId !== null) return;
  if (!window.isSecureContext) { setChip('poor', '—', 'GPS needs https — open the app from its https link', '—'); return; }
  if (!navigator.geolocation) { setChip('poor', '—', 'This browser has no GPS — use Chrome', '—'); return; }
  setChip('wait', '…', 'Starting GPS…', 'GPS');
  watchId = navigator.geolocation.watchPosition(onFix, function (e) {
    if (e && e.code === 1) setChip('poor', 'OFF', 'Location blocked — Chrome ⋮ › Settings › Site settings › Location', '—');
    else setChip('wait', '…', 'Searching satellites… go outside, open sky', 'GPS');
  }, {enableHighAccuracy: true, maximumAge: 0, timeout: 30000});
}
function onFix(p) {
  if (cap) capFix(p);
  var c = p.coords, sat = isSat(c);
  if (sat) lastSat = {coords: c, t: Date.now()};
  var o = (!sat && lastSat && Date.now() - lastSat.t < 8000) ? lastSat.coords : c, s2 = isSat(o);
  live = {lat: o.latitude, lon: o.longitude, acc: o.accuracy || 99, sat: s2, t: Date.now()};
  var g = grade(o.accuracy);
  setChip(s2 ? g : 'poor', '±' + fmtAcc(o.accuracy) + ' m', s2 ? (g === 'good' ? 'Satellite fix · good' : g === 'fair' ? 'Satellite fix · fair — wait or move to open sky' : 'Satellite fix · weak') : 'Network position only — not usable, wait for satellites', s2 ? '🛰 SAT' : '📶 NET', s2 ? 'sat' : 'net');
  updateYou();
}
function startCapture() {
  startWatch(); if (cap) return;
  cap = {t0: Date.now(), seen: 0, fixes: [], rejNet: 0, rejAcc: 0, rejJump: 0, timer: null};
  $('#capBtn').textContent = '⏳ Capturing…'; $('#capBtn').disabled = true; $('#useBtn').classList.remove('hidden');
  cap.timer = setInterval(function () { if (!cap) return; renderCap(); if (Date.now() - cap.t0 > GPS.maxTime) finishCapture(); }, 500);
  renderCap();
}
function capFix(p) {
  var c = p.coords; cap.seen++;
  if (p.timestamp < cap.t0 - 1000 || cap.seen <= GPS.skipFirst) return;
  if (!isSat(c)) { cap.rejNet++; return; }
  if (c.accuracy > GPS.maxAcc) { cap.rejAcc++; return; }
  var est = estimate(cap.fixes);
  if (est && cap.fixes.length >= 4 && hav(est.lat, est.lng, c.latitude, c.longitude) > Math.max(3 * c.accuracy, 3 * est.prec, 8)) { cap.rejJump++; return; }
  cap.fixes.push({lat: c.latitude, lng: c.longitude, acc: Math.max(c.accuracy, 1)});
  var e2 = estimate(cap.fixes);
  if (cap.fixes.length >= GPS.minSamples && e2.prec <= GPS.target) finishCapture();
}
function estimate(f) {
  if (!f.length) return null;
  var w = 0, la = 0, lo = 0;
  f.forEach(function (x) { var k = 1 / (x.acc * x.acc); w += k; la += k * x.lat; lo += k * x.lng; });
  var lat = la / w, lng = lo / w, i = Math.sqrt(f.reduce(function (s, x) { return s + x.acc * x.acc; }, 0) / f.length) / Math.sqrt(Math.max(1, f.length / 5)), s = 0;
  if (f.length >= 3) s = Math.sqrt(f.reduce(function (a, x) { return a + Math.pow(hav(lat, lng, x.lat, x.lng), 2); }, 0) / (f.length - 1));
  return {lat: lat, lng: lng, prec: Math.max(i, s, 1), n: f.length};
}
function setRing(prec, pct, sub) { var r = $('#ring'); r.style.setProperty('--c', prec == null ? '#94a3b8' : gradeColor(grade(prec))); r.style.setProperty('--p', pct); $('#ringVal').textContent = prec == null ? '—' : '±' + fmtAcc(prec); $('#ringSub').textContent = sub; }
function renderCap() {
  if (!cap) return;
  var e = estimate(cap.fixes), t = Math.round((Date.now() - cap.t0) / 1000);
  $('#capState').textContent = e ? 'Averaging satellite fixes…' : 'Waiting for satellite fixes…';
  $('#capMeta').textContent = (e ? e.n : 0) + ' fixes · ' + t + ' s' + (cap.rejNet ? ' · ' + cap.rejNet + ' network ignored' : '') + (cap.rejJump ? ' · ' + cap.rejJump + ' jumps removed' : '');
  setRing(e ? e.prec : null, e ? Math.min(100, Math.round(50 * Math.min(e.n / GPS.minSamples, 1) + 50 * Math.min(GPS.target / e.prec, 1))) : Math.min(15, 2 * t), e ? 'est. · ' + e.n + ' fixes' : 'searching');
  if (e) { var g = toGrid(e.lat, e.lng); $('#capXY').textContent = 'E ' + g.x.toFixed(2) + '  ·  N ' + g.y.toFixed(2); }
}
function finishCapture() {
  if (!cap) return;
  clearInterval(cap.timer); var e = estimate(cap.fixes), c = cap; cap = null;
  $('#capBtn').disabled = false; $('#useBtn').classList.add('hidden');
  if (!e) { renderPos(); toast(c.rejNet ? 'Only network positions received — go outside, open sky, and retry' : 'No satellite fix — move to open sky and retry'); return; }
  var g = toGrid(e.lat, e.lng);
  D.pos = {lat: e.lat, lon: e.lng, x: +g.x.toFixed(3), y: +g.y.toFixed(3), acc: +e.prec.toFixed(1), n: e.n, time: new Date().toISOString()};
  draftChanged(); renderPos(); renderSpan(); drawDraft();
  toast('Position captured · ±' + e.prec.toFixed(1) + ' m · ' + e.n + ' satellite fixes');
}
function renderPos() {
  $('#capBtn').textContent = D.pos ? '🛰 Re-capture position' : '🛰 Capture position';
  $('#capBtn').disabled = !!cap; $('#useBtn').classList.toggle('hidden', !cap);
  if (!D.pos) { setRing(null, 0, 'not captured'); $('#capState').textContent = 'No position yet'; $('#capXY').textContent = 'E —  ·  N —'; $('#capMeta').textContent = ''; }
  else {
    var g = grade(D.pos.acc); setRing(D.pos.acc, 100, D.pos.n + ' fixes');
    $('#capState').textContent = g === 'good' ? 'Position captured · good' : g === 'fair' ? 'Position captured · fair' : 'Position captured · weak — re-capture in open sky';
    $('#capXY').textContent = 'E ' + D.pos.x.toFixed(2) + '  ·  N ' + D.pos.y.toFixed(2);
    $('#capMeta').textContent = 'Satellite average, TM Rwanda · ' + stampTime(D.pos.time).slice(11);
  }
  $('#posreq').textContent = D.pos ? '±' + fmtAcc(D.pos.acc) + ' m' : 'required'; $('#posreq').className = D.pos ? 'ok' : 'req';
  renderCapWarn();
}

/* ===================================================================== draft */
function blankDraft() {
  return {id: null, lineId: S.curLine, no: '', paint: '', from: '', dgps: '', pos: null, cat: '', desc: '', descOther: '', status: '', material: '', height: '', cls: '', otherH: '', otherCls: '', poles: 0,
    crossarm: '', insul: '', assembly: '', asmManual: false, voltage: '', trfName: '', kva: '', kvaOther: '', fabs: false, dofT: false, saT: false, fuseA: '', earthOhm: '', tfoSerial: '', tfoBrand: '',
    abs: false, dofL: false, absf: false, recl: false, lbs: false, sax: false, earthSteel: false, earthWire: false,
    stayN: 0, strut: 0, flying: 0, foundation: '', conductor: '', opgw: false, shield: false, obs: [], remarks: '', photos: [], created: null};
}
var D = blankDraft();
var CARRY_KEYS = ['status', 'desc', 'descOther', 'material', 'height', 'cls', 'otherH', 'otherCls', 'poles', 'crossarm', 'insul', 'foundation', 'conductor', 'opgw', 'shield'];
function draftChanged() { S.draft = D; persistSoon(); updateReq(); }

/* support description → material / height / class / poles */
function parseDesc(desc) {
  var d = String(desc || '').toUpperCase().replace(/\s+/g, ''), o = {};
  if (!d) return o;
  if (/EXISTING-TAP/.test(d)) { o.cat = 'TAP'; o.status = 'Existing'; return o; }
  var m = d.match(/([SC])(\d{3,4})/);
  if (m) { o.cls = m[1] + m[2]; o.material = m[1] === 'C' ? 'Concrete' : (+m[2] >= 800 ? 'Steel' : 'Wood'); }
  var pm = d.match(/[_-](\d)P/); o.poles = pm ? +pm[1] : 1;
  var hs = d.match(/(^|[^0-9])(1[0-4])(?=[^0-9]|$)/g); if (hs) o.height = hs[hs.length - 1].replace(/[^0-9]/g, '');
  if (/TFO/.test(d)) o.cat = 'TFO'; else if (/T-?OFF/.test(d)) o.cat = 'TOFF'; else if (/1-9/.test(d)) o.cat = 'DEV'; else if (/INLINE/.test(d)) o.cat = 'INL'; else if (/INT/.test(d)) o.cat = 'INT';
  o.status = 'New';
  return o;
}
function poleClass(r) { return r.material === 'Other' ? (r.otherCls || '') : (r.cls || ''); }
function poleHeight(r) { return r.material === 'Other' ? (r.otherH || '') : (r.height || ''); }
function descOf(r) { return r.desc === '__other' ? (r.descOther || '') : (r.desc || ''); }
function genCode(r) {
  var p = []; if (r.earthSteel || r.earthWire) p.push('E'); if (r.poles === 2) p.push('H');
  if (r.stayN) p.push(r.stayN + 'Stay'); if (r.strut) p.push(r.strut + 'Strut'); if (r.flying) p.push(r.flying + 'Fly');
  var h = poleHeight(r); if (h) p.push(h + 'm');
  var mt = {Wood: 'wp', Steel: 'sp', Concrete: 'cp'}[r.material]; if (mt) p.push(mt);
  if (r.cat === 'TFO' && (r.kva || r.kvaOther)) p.push('TRF' + (r.kva === 'Other' ? r.kvaOther : r.kva) + 'kVA');
  if (r.dofL || r.dofT) p.push('DOF'); if (r.abs) p.push('ABS');
  return p.join('-');
}

/* ===================================================================== line & structure UI */
function fillLineSel() {
  var sel = $('#lineSel');
  sel.innerHTML = S.lines.length ? S.lines.map(function (l) { return '<option value="' + l.id + '">' + esc(l.name) + ' (' + lineRecs(l.id).length + ')</option>'; }).join('') : '<option value="">— create a line first —</option>';
  if (D.lineId && LINE(D.lineId)) sel.value = D.lineId; else if (S.lines.length) { D.lineId = S.lines[S.lines.length - 1].id; S.curLine = D.lineId; sel.value = D.lineId; }
}
function fillFromSel() {
  var sel = $('#f_from'), lid = D.lineId, h = '<option value="">— start of the line (no back span) —</option>';
  var own = lineRecs(lid).filter(function (r) { return r.id !== D.id; }).sort(function (a, b) { return String(b.created).localeCompare(String(a.created)); });
  if (own.length) h += '<optgroup label="This line (latest first)">' + own.map(function (r) { return '<option value="' + r.id + '">' + esc(r.no) + (r.cat ? ' · ' + esc(CAT[r.cat].t) : '') + (r.dgps ? ' · ' + esc(r.dgps) : '') + '</option>'; }).join('') + '</optgroup>';
  S.lines.filter(function (l) { return l.id !== lid; }).forEach(function (l) {
    var rs = lineRecs(l.id); if (!rs.length) return;
    rs.sort(function (a, b) { return (a.cat === 'TOFF' ? -1 : 0) - (b.cat === 'TOFF' ? -1 : 0) || String(b.created).localeCompare(String(a.created)); });
    h += '<optgroup label="' + esc(l.name) + ' (T-off from another line)">' + rs.map(function (r) { return '<option value="' + r.id + '">' + esc(r.no) + (r.cat ? ' · ' + esc(CAT[r.cat].t) : '') + '</option>'; }).join('') + '</optgroup>';
  });
  sel.innerHTML = h; sel.value = D.from || '';
}
function renderStructHead() {
  fillLineSel(); fillFromSel();
  $('#f_no').value = D.no || ''; $('#f_paint').value = D.paint || ''; $('#f_dgps').value = D.dgps || '';
  var ok = D.lineId && D.no; $('#selreq').textContent = ok ? '✓' : 'required'; $('#selreq').className = ok ? 'ok' : 'req';
  renderSpan();
}
function renderSpan() {
  var el = $('#spaninfo'), f = D.from ? REC(D.from) : null;
  if (!f) { el.innerHTML = D.lineId && lineRecs(D.lineId).length ? 'No back structure: this starts a new section of the line (tap or first structure).' : ''; return; }
  var t = 'Span from <b>' + esc(recLabel(f)) + '</b>';
  if (f.pos && D.pos) { var d = hav(f.pos.lat, f.pos.lon, D.pos.lat, D.pos.lon); t += ': <b>' + d.toFixed(1) + ' m</b> (phone positions)'; if (d > 150) t += ' <span style="color:var(--poor);font-weight:700">— very long, check the back structure</span>'; }
  else if (f.pos && live) t += ': about ' + fmtD(hav(f.pos.lat, f.pos.lon, live.lat, live.lon)) + ' from you now';
  if (f.lineId !== D.lineId) t += ' · T-off from another line';
  el.innerHTML = t;
}
function renderCapWarn() {
  var w = [];
  if (D.dgps && S.records.some(function (r) { return r.dgps === D.dgps && r.id !== D.id; })) w.push(['bad', 'DGPS point ID ' + D.dgps + ' is already used on another structure.']);
  if (D.no && S.records.some(function (r) { return r.lineId === D.lineId && r.no === D.no && r.id !== D.id; })) w.push(['bad', 'Structure number ' + D.no + ' already exists on this line.']);
  if (D.pos) S.records.forEach(function (r) { if (r.id !== D.id && r.pos && hav(r.pos.lat, r.pos.lon, D.pos.lat, D.pos.lon) < 3) w.push(['warnlvl', 'This position is within 3 m of structure ' + recLabel(r) + ' — same pole recorded twice?']); });
  $('#capwarn').innerHTML = w.map(function (x) { return '<div class="flag ' + x[0] + '" style="margin:10px 0 0">' + esc(x[1]) + '</div>'; }).join('');
}

/* ===================================================================== form */
function segHTML(name, opts, val) {
  return '<div class="opts seg" data-seg="' + name + '">' + opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<button type="button" class="opt" data-v="' + esc(v) + '" aria-pressed="' + (String(val) === String(v)) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
}
function optsHTML(name, opts, val) {
  return '<div class="opts" data-seg="' + name + '">' + opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<button type="button" class="opt" data-v="' + esc(v) + '" aria-pressed="' + (String(val) === String(v)) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
}
function tglHTML(name, label) { return '<button type="button" class="tgl" data-tgl="' + name + '" aria-pressed="' + !!D[name] + '">' + esc(label) + '</button>'; }
function stepHTML(name, label, max) { return '<div class="field"><span class="lab">' + esc(label) + '</span><div class="stepper" data-step="' + name + '" data-max="' + max + '"><button type="button" data-d="-1">−</button><b>' + (D[name] || 0) + '</b><button type="button" data-d="1">+</button></div></div>'; }
function inputHTML(id, key, label, attrs) { return '<div class="field"><label for="' + id + '">' + label + '</label><input id="' + id + '" data-in="' + key + '" value="' + esc(D[key]) + '" ' + (attrs || '') + '></div>'; }
function catSVG(c) { return '<svg viewBox="0 0 24 24"><path d="' + c.ic + '" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }

function renderForm() {
  var h = '';
  h += '<div class="fsec">Structure category</div><div class="cats">' + CATS.map(function (c) { return '<button type="button" class="cat" data-cat="' + c.k + '" style="--c:' + c.c + '" aria-pressed="' + (D.cat === c.k) + '">' + catSVG(c) + '<b>' + esc(c.t) + '</b></button>'; }).join('') + '</div>';
  h += '<div class="fsec">Support description <span style="text-transform:none;letter-spacing:0;font-weight:600;color:var(--muted)">(BOQ / design file)</span></div>';
  h += '<div class="catlist" data-seg="desc">' + S.project.catalog.map(function (d) { return '<button type="button" class="opt" data-v="' + esc(d) + '" aria-pressed="' + (D.desc === d) + '">' + esc(d) + '</button>'; }).join('') +
    '<button type="button" class="opt" data-v="__other" aria-pressed="' + (D.desc === '__other') + '">Other — type the description</button></div>';
  if (D.desc === '__other') h += '<div class="field" style="margin-top:8px"><label for="f_dother">Description as built</label><input id="f_dother" data-in="descOther" value="' + esc(D.descOther) + '" placeholder="e.g. S190_2p_Strain_12"></div>';
  h += '<div class="fsec">Pole</div>';
  h += '<div class="field"><span class="lab">Status</span>' + segHTML('status', [['New', 'New pole'], ['Existing', 'Existing pole']], D.status) + '</div>';
  h += '<div class="field"><span class="lab">Material</span>' + segHTML('material', MATERIALS, D.material) + '</div>';
  if (D.material && D.material !== 'Other') {
    h += '<div class="field"><span class="lab">Height (m)</span>' + segHTML('height', HEIGHTS[D.material], D.height) + '</div>';
    h += '<div class="grid2"><div class="field"><span class="lab">Class (strength)</span>' + segHTML('cls', CLASSES[D.material], D.cls) + '</div>';
    h += '<div class="field"><span class="lab">Number of poles</span>' + segHTML('poles', [[1, '1 pole'], [2, 'H (2)']], D.poles) + '</div></div>';
  } else if (D.material === 'Other') {
    h += '<div class="grid2">' + inputHTML('f_oh', 'otherH', 'Height (m)', 'inputmode="decimal"') + inputHTML('f_oc', 'otherCls', 'Class / type', 'placeholder="e.g. S100, unknown"') + '</div>';
    h += '<div class="field"><span class="lab">Number of poles</span>' + segHTML('poles', [[1, '1 pole'], [2, 'H (2)']], D.poles) + '</div>';
  }
  h += '<div class="fsec">Head of pole</div><div class="field"><span class="lab">Assembly</span>' + optsHTML('assembly', ASSEMBLY, D.assembly) + '</div>';
  h += '<div class="field"><span class="lab">Cross-arm</span>' + optsHTML('crossarm', CROSSARM, D.crossarm) + '</div>';
  h += '<div class="field"><span class="lab">Insulators</span>' + optsHTML('insul', INSUL, D.insul) + '</div>';
  if (['TFO', 'LINK', 'TAP', 'TOFF'].indexOf(D.cat) >= 0) {
    h += '<div class="fsec">Equipment</div>';
    if (D.cat === 'TFO') {
      h += inputHTML('f_trf', 'trfName', 'Transformer name', 'placeholder="e.g. TRF Gisoko"');
      h += '<div class="field"><span class="lab">Rating (kVA)</span>' + optsHTML('kva', KVA.concat(['Other']), D.kva) + '</div>';
      if (D.kva === 'Other') h += inputHTML('f_kvao', 'kvaOther', 'Rating (kVA)', 'inputmode="numeric"');
      h += '<div class="tgls">' + tglHTML('fabs', 'FABS') + tglHTML('dofT', 'DOF (drop-out fuses)') + tglHTML('saT', 'Surge arresters') + '</div>';
      h += '<div class="grid2" style="margin-top:10px">' + inputHTML('f_fuse', 'fuseA', 'MV fuse (A)', 'inputmode="decimal"') + inputHTML('f_ohm', 'earthOhm', 'Earth resistance (Ω)', 'inputmode="decimal"') + '</div>';
      h += '<div class="grid2">' + inputHTML('f_tser', 'tfoSerial', 'Serial number') + inputHTML('f_tbr', 'tfoBrand', 'Make') + '</div>';
    } else if (D.cat === 'LINK') {
      h += '<div class="tgls">' + tglHTML('abs', 'ABS') + tglHTML('dofL', 'DOF set of 3') + tglHTML('absf', 'ABS + fuses') + tglHTML('recl', 'Auto-recloser') + tglHTML('lbs', 'Load break switch') + tglHTML('sax', 'SA on cross-arm') + '</div>';
    } else {
      h += '<div class="tgls">' + tglHTML('dofL', 'DOF set of 3') + tglHTML('abs', 'ABS') + '</div>';
    }
  }
  h += '<div class="fsec">Stays</div><div class="grid2" style="grid-template-columns:1fr 1fr 1fr">' + stepHTML('stayN', 'Normal stays', 6) + stepHTML('strut', 'Strut pole', 3) + stepHTML('flying', 'Flying stays', 3) + '</div>';
  h += '<div class="fsec">Earthing &amp; foundation</div><div class="tgls">' + tglHTML('earthSteel', 'Earth on steel pole') + tglHTML('earthWire', 'Earth ground wire') + '</div>';
  h += '<div class="field" style="margin-top:10px"><span class="lab">Foundation</span>' + segHTML('foundation', [['SBF', 'Stone backfill'], ['CF', 'Concrete'], ['NA', 'None / NA']], D.foundation) + '</div>';
  h += '<div class="fsec">Conductor (back span)</div><div class="field">' + optsHTML('conductor', CONDUCTORS, D.conductor) + '</div>';
  h += '<div class="tgls">' + tglHTML('opgw', 'OPGW') + tglHTML('shield', 'Shield wire') + '</div>';
  h += '<div class="fsec">Observations</div><div class="opts" data-multi="obs">' + OBS.map(function (o) { return '<button type="button" class="opt" data-v="' + esc(o) + '" aria-pressed="' + (D.obs.indexOf(o) >= 0) + '">' + esc(o) + '</button>'; }).join('') + '</div>';
  h += '<div class="field" style="margin-top:10px"><label for="f_rem">Remarks</label><textarea id="f_rem" data-in="remarks" rows="2" placeholder="Anything the office must know">' + esc(D.remarks) + '</textarea></div>';
  h += '<div class="descbox"><small>Support description</small><span id="gdesc">' + esc(descOf(D) || '—') + '</span><small style="margin-top:6px">Survey code</small><span id="gcode">' + esc(genCode(D) || '—') + '</span></div>';
  $('#form').innerHTML = h;
  $('#formcard').style.setProperty('--fc', D.cat ? CAT[D.cat].c : 'var(--ink)');
  wireForm(); updateReq();
}
function setCat(k) {
  D.cat = k; if (!D.asmManual) D.assembly = CAT[k].asm;
  if (k === 'TAP' && !D.status) D.status = 'Existing';
  if (['TFO', 'LINK', 'TAP', 'TOFF'].indexOf(k) >= 0) D.voltage = D.voltage || lineVoltage(D.lineId);
}
function wireForm() {
  var f = $('#form');
  each('.cat', function (b) { b.onclick = function () { setCat(b.dataset.cat); draftChanged(); renderForm(); }; }, f);
  each('[data-seg]', function (g) {
    var name = g.dataset.seg;
    each('.opt', function (b) {
      b.onclick = function () {
        var v = b.dataset.v; if (name === 'poles') v = +v;
        if (name === 'assembly') D.asmManual = true;
        D[name] = v;
        if (name === 'material') { D.height = ''; D.cls = ''; if (CLASSES[v] && CLASSES[v].length === 1) D.cls = CLASSES[v][0]; }
        if (name === 'desc' && v !== '__other') {
          var z = parseDesc(v);
          ['status', 'material', 'height', 'cls', 'poles'].forEach(function (k) { if (z[k] != null) D[k] = z[k]; });
          if (z.cat && !D.cat) setCat(z.cat);
          toast('Read from the description: ' + [z.material, z.height && z.height + ' m', z.cls, z.poles && z.poles + ' pole(s)'].filter(Boolean).join(' · ') + ' — correct if different');
        }
        draftChanged(); renderForm();
      };
    }, g);
  }, f);
  each('[data-tgl]', function (b) { b.onclick = function () { D[b.dataset.tgl] = !D[b.dataset.tgl]; b.setAttribute('aria-pressed', D[b.dataset.tgl]); draftChanged(); refreshDesc(); }; }, f);
  each('[data-step]', function (s) {
    each('button', function (b) { b.onclick = function () { var n = s.dataset.step, v = Math.max(0, Math.min(+s.dataset.max, (D[n] || 0) + (+b.dataset.d))); D[n] = v; s.querySelector('b').textContent = v; draftChanged(); refreshDesc(); }; }, s);
  }, f);
  each('[data-multi] .opt', function (b) { b.onclick = function () { var v = b.dataset.v, i = D.obs.indexOf(v); if (i >= 0) D.obs.splice(i, 1); else D.obs.push(v); b.setAttribute('aria-pressed', i < 0); draftChanged(); }; }, f);
  each('[data-in]', function (e) { e.oninput = function () { D[e.dataset.in] = e.value; draftChanged(); refreshDesc(); }; }, f);
}
function refreshDesc() { var a = $('#gdesc'), b = $('#gcode'); if (a) a.textContent = descOf(D) || '—'; if (b) b.textContent = genCode(D) || '—'; }
function missing(r) {
  var m = [];
  if (!r.lineId) m.push('line'); if (!r.no) m.push('structure number');
  if (!r.dgps) m.push('DGPS point ID'); if (!r.pos) m.push('phone position');
  if (!r.cat) m.push('category'); if (!descOf(r)) m.push('support description');
  if (!r.status) m.push('pole status');
  if (r.status === 'New') {
    if (!r.material) m.push('pole material');
    else if (r.material === 'Other') { if (!r.otherH) m.push('pole height'); }
    else { if (!r.height) m.push('pole height'); if (!r.cls) m.push('pole class'); }
    if (!r.poles) m.push('number of poles');
    if (!r.foundation) m.push('foundation');
  }
  if (!r.assembly && r.cat !== 'TAP') m.push('assembly');
  if (r.cat === 'TFO' && !(r.kva && (r.kva !== 'Other' || r.kvaOther))) m.push('transformer kVA');
  if (!r.photos.some(function (p) { return p.kind === 'general'; })) m.push('general view photo');
  return m;
}
function updateReq() { var m = missing(D), e = $('#formreq'); e.textContent = m.length ? m.length + ' missing' : '✓ complete'; e.className = m.length ? 'req' : 'ok'; renderPhotoKinds(); }

/* ===================================================================== photos */
var photoKind = 'general', urlCache = {};
function renderPhotoKinds() {
  var cnt = {}; D.photos.forEach(function (p) { cnt[p.kind] = (cnt[p.kind] || 0) + 1; });
  $('#pkinds').innerHTML = PHOTO_KINDS.map(function (k) { var c = cnt[k[0]] || 0; return '<button type="button" class="pk' + (c ? ' has' : (k[2] ? ' req' : '')) + '" data-k="' + k[0] + '">📷 ' + esc(k[1]) + (c ? '<span class="c">' + c + '</span>' : '') + '</button>'; }).join('');
  each('.pk', function (b) { b.onclick = function () { photoKind = b.dataset.k; var i = $('#photoIn'); i.value = ''; i.click(); }; }, $('#pkinds'));
  $('#phreq').textContent = cnt.general ? D.photos.length + ' photo(s)' : 'general view required'; $('#phreq').className = cnt.general ? 'ok' : 'req';
}
function renderPhotoGrid() {
  var g = $('#pgrid');
  g.innerHTML = D.photos.map(function (p, i) { return '<figure><img data-ph="' + p.id + '" alt=""><figcaption>' + esc(PK[p.kind] || p.kind) + '</figcaption><button type="button" data-rm="' + i + '">×</button></figure>'; }).join('');
  each('img[data-ph]', function (im) { photoURL(im.dataset.ph).then(function (u) { if (u) im.src = u; }); }, g);
  each('[data-rm]', function (b) {
    b.onclick = function () { if (!confirm('Remove this photo?')) return; var p = D.photos.splice(+b.dataset.rm, 1)[0]; if (!isPhotoInSaved(p.id)) photoDel(p.id); draftChanged(); renderPhotoGrid(); renderPhotoKinds(); };
  }, g);
}
function isPhotoInSaved(id) { return S.records.some(function (r) { return r.photos.some(function (p) { return p.id === id; }); }); }
function photoURL(id) { if (urlCache[id]) return Promise.resolve(urlCache[id]); return photoGet(id).then(function (b) { if (!b) return null; urlCache[id] = URL.createObjectURL(b); return urlCache[id]; }); }
function loadImage(blob) { return new Promise(function (res, rej) { var u = URL.createObjectURL(blob), i = new Image(); i.onload = function () { URL.revokeObjectURL(u); res(i); }; i.onerror = function () { URL.revokeObjectURL(u); rej(new Error('image')); }; i.src = u; }); }
function resizePhoto(file) {
  return loadImage(file).then(function (im) {
    var s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return new Promise(function (r) { c.toBlob(r, 'image/jpeg', 0.85); });
  });
}
function onPhoto(input) {
  var f = input.files && input.files[0]; if (!f) return;
  resizePhoto(f).then(function (b) {
    if (!b) throw new Error('photo'); var id = 'ph_' + uid();
    return photoPut(id, b).then(function () { D.photos.push({id: id, kind: photoKind, time: new Date().toISOString(), stamped: false}); draftChanged(); renderPhotoGrid(); renderPhotoKinds(); toast((PK[photoKind] || 'Photo') + ' added'); });
  }).catch(function () { toast('Could not read the photo'); });
}

/* ===================================================================== save / edit / delete */
function saveStructure() {
  if (!D.lineId || !LINE(D.lineId)) { toast('Create or choose the line first'); return; }
  if (!D.no) { toast('Give the structure number'); return; }
  if (!D.cat) { toast('Choose the structure category'); return; }
  if (D.dgps && S.records.some(function (r) { return r.dgps === D.dgps && r.id !== D.id; }) && !confirm('DGPS point ID ' + D.dgps + ' is already used on another structure. Save anyway?')) return;
  if (S.records.some(function (r) { return r.lineId === D.lineId && r.no === D.no && r.id !== D.id; }) && !confirm('Structure number ' + D.no + ' already exists on this line. Save anyway?')) return;
  var m = missing(D);
  if (m.length && !confirm('Missing: ' + m.join(', ') + '.\n\nSave anyway? It will be listed in Check.')) return;
  var now = new Date().toISOString(), rec = clone(D);
  rec.agent = S.agent.name; rec.updated = now; rec.voltage = rec.voltage || lineVoltage(rec.lineId);
  var wasEdit = !!rec.id;
  if (!rec.id) { rec.id = 'mv_' + uid(); rec.created = now; S.records.push(rec); }
  else { var i = S.records.findIndex(function (r) { return r.id === rec.id; }); if (i >= 0) S.records[i] = rec; else S.records.push(rec); }
  if (rec.dgps) S.lastDgps = rec.dgps;
  S.carry = {}; if ($('#repeatchk').checked) CARRY_KEYS.forEach(function (k) { S.carry[k] = rec[k]; });
  S.curLine = rec.lineId;
  newDraft(true);
  persist(); renderAll(); window.scrollTo(0, 0);
  toast((wasEdit ? 'Updated ' : 'Saved ') + recLabel(rec) + (wasEdit ? '' : ' · next: ' + D.no));
}
function newDraft(keepCarry) {
  D = blankDraft(); D.lineId = S.curLine;
  if (keepCarry && $('#repeatchk').checked && S.carry) CARRY_KEYS.forEach(function (k) { if (S.carry[k] !== undefined) D[k] = clone(S.carry[k]); });
  D.dgps = nextId(S.lastDgps) || '';
  if (D.lineId) { D.no = nextNo(D.lineId); var last = lastOfLine(D.lineId); D.from = last ? last.id : ''; D.conductor = D.conductor || (LINE(D.lineId) || {}).cond || ''; }
  $('#btn_cancel').classList.add('hidden'); $('#btn_save').textContent = '💾 Save structure';
  draftChanged();
}
function editRecord(id) {
  var r = REC(id); if (!r) return;
  D = clone(r); S.curLine = D.lineId;
  $('#btn_cancel').classList.remove('hidden'); $('#btn_save').textContent = '💾 Update structure';
  draftChanged(); showTab('capture'); renderCaptureAll(); toast('Editing ' + recLabel(r));
}
function cancelEdit() { newDraft(true); renderCaptureAll(); toast('Edit cancelled'); }
function deleteRecord(id) {
  var r = REC(id); if (!r) return;
  var kids = S.records.filter(function (x) { return x.from === id; });
  if (!confirm('Delete structure ' + recLabel(r) + ' (DGPS ' + (r.dgps || '—') + ') and its photos?' + (kids.length ? '\n' + kids.length + ' structure(s) use it as back structure; they will take its back structure instead.' : ''))) return;
  kids.forEach(function (k) { k.from = r.from || ''; k.updated = new Date().toISOString(); });
  S.records = S.records.filter(function (x) { return x.id !== id; });
  r.photos.forEach(function (p) { photoDel(p.id); });
  if (D.from === id) D.from = r.from || '';
  persist(); renderAll(); toast('Deleted');
}

/* ===================================================================== lines (create / edit) */
var lineEditing = null;
function openLineModal(id) {
  lineEditing = id || null; var l = id ? LINE(id) : null;
  $('#lm_title').textContent = l ? 'Edit line' : 'New line';
  $('#lm_name').value = l ? l.name : ''; $('#lm_prefix').value = l ? (l.prefix || '') : ''; $('#lm_v').value = l ? String(l.v) : '30';
  $('#lm_cond').innerHTML = CONDUCTORS.filter(function (c) { return c !== 'Existing'; }).map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  $('#lm_cond').value = l ? (l.cond || '70/12 ACSR') : '70/12 ACSR';
  $('#lm_del').classList.toggle('hidden', !(l && !lineRecs(l.id).length));
  $('#lineModal').classList.remove('hidden'); setTimeout(function () { $('#lm_name').focus(); }, 50);
}
function saveLine() {
  var name = $('#lm_name').value.trim(); if (!name) { toast('Give the line a name'); return; }
  if (S.lines.some(function (l) { return l.name.toLowerCase() === name.toLowerCase() && l.id !== lineEditing; })) { toast('A line with this name already exists'); return; }
  var o = {name: name, prefix: $('#lm_prefix').value.trim().toUpperCase(), v: $('#lm_v').value, cond: $('#lm_cond').value};
  if (lineEditing) Object.assign(LINE(lineEditing), o);
  else { o.id = 'ln_' + uid(); o.created = new Date().toISOString(); S.lines.push(o); S.curLine = o.id; if (!D.id) { D.lineId = o.id; D.no = nextNo(o.id); D.from = ''; D.conductor = D.conductor || o.cond; } }
  $('#lineModal').classList.add('hidden'); persist(); renderAll(); toast(lineEditing ? 'Line updated' : 'Line created: ' + name);
}
function deleteLine() {
  var l = LINE(lineEditing); if (!l || lineRecs(l.id).length) return;
  if (!confirm('Delete line ' + l.name + '?')) return;
  S.lines = S.lines.filter(function (x) { return x.id !== l.id; }); if (S.curLine === l.id) S.curLine = S.lines.length ? S.lines[0].id : null; if (D.lineId === l.id) { D.lineId = S.curLine; D.no = D.lineId ? nextNo(D.lineId) : ''; D.from = ''; }
  $('#lineModal').classList.add('hidden'); persist(); renderAll();
}
function changeLine(lid) {
  if (D.lineId === lid) return;
  D.lineId = lid; S.curLine = lid;
  if (!D.id) { D.no = nextNo(lid); var last = lastOfLine(lid); D.from = last ? last.id : ''; }
  draftChanged(); renderStructHead(); renderProgress(); fitLine();
}

/* ===================================================================== map */
var LMap = null, recLayer = null, youMk = null, draftMk = null, followMe = false;
var SAT_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/';
function initMap() {
  if (LMap || !window.L) return;
  LMap = L.map('map', {attributionControl: false, preferCanvas: true, maxZoom: 21, zoomSnap: 0.5});
  var Sat = L.TileLayer.extend({
    createTile: function (c, done) {
      var img = document.createElement('img'); img.alt = ''; var k = c.z + '/' + c.x + '/' + c.y, self = this;
      tileGet(k).then(function (b) {
        if (b) { var u = URL.createObjectURL(b); img.onload = function () { URL.revokeObjectURL(u); done(null, img); }; img.onerror = function () { done(new Error('tile'), img); }; img.src = u; }
        else { img.onload = function () { done(null, img); }; img.onerror = function (e) { done(e, img); }; img.src = self.getTileUrl(c); }
      });
      return img;
    }
  });
  new Sat(SAT_URL + '{z}/{y}/{x}', {maxNativeZoom: 18, maxZoom: 21}).addTo(LMap);
  recLayer = L.layerGroup().addTo(LMap);
  var lastPerm = null; LMap.on('zoomend', function () { var pm = LMap.getZoom() >= 16; if (pm !== lastPerm) { lastPerm = pm; drawRecords(); } });
  LMap.on('dragstart', function () { followMe = false; $('#mapMe').setAttribute('aria-pressed', 'false'); });
  drawRecords(); updateYou(); fitLine();
}
function drawRecords() {
  if (!LMap) return; recLayer.clearLayers();
  S.records.forEach(function (r) {
    var f = r.from ? REC(r.from) : null;
    if (f && f.pos && r.pos) L.polyline([[f.pos.lat, f.pos.lon], [r.pos.lat, r.pos.lon]], {color: r.lineId === D.lineId ? '#f43f5e' : '#fb923c', weight: r.lineId === D.lineId ? 3 : 2, interactive: false}).addTo(recLayer);
  });
  S.records.forEach(function (r) {
    if (!r.pos) return;
    var m = L.circleMarker([r.pos.lat, r.pos.lon], {radius: r.cat === 'TFO' ? 8 : 6, color: '#0f172a', weight: 1.4, fillColor: r.cat ? CAT[r.cat].c : '#94a3b8', fillOpacity: 1});
    m.bindTooltip(String(r.no), {permanent: LMap.getZoom() >= 16, direction: 'right', className: 'ptlbl', offset: [6, 0]});
    m.bindPopup(function () {
      var div = document.createElement('div');
      div.innerHTML = '<b>' + esc(recLabel(r)) + '</b><br>' + esc(r.cat ? CAT[r.cat].t : '') + ' · ' + esc(descOf(r)) + '<br>DGPS ' + esc(r.dgps || '—') + (spanOf(r) != null ? ' · span ' + spanOf(r).toFixed(1) + ' m' : '') +
        '<div style="display:flex;gap:6px;margin-top:8px"><button data-a="edit" style="border:0;background:#0369a1;color:#fff;border-radius:8px;padding:7px 10px;font-weight:700">Edit</button><button data-a="from" style="border:0;background:#f1f5f9;border-radius:8px;padding:7px 10px;font-weight:700">Use as back structure</button></div>';
      div.querySelector('[data-a=edit]').onclick = function () { LMap.closePopup(); editRecord(r.id); };
      div.querySelector('[data-a=from]').onclick = function () { LMap.closePopup(); D.from = r.id; draftChanged(); fillFromSel(); renderSpan(); toast('Back structure: ' + recLabel(r)); };
      return div;
    });
    m.addTo(recLayer);
  });
  drawDraft();
}
function drawDraft() {
  if (!LMap) return; if (draftMk) { LMap.removeLayer(draftMk); draftMk = null; }
  if (D.pos) draftMk = L.circleMarker([D.pos.lat, D.pos.lon], {radius: 11, color: '#0ea5e9', weight: 3, fill: false, interactive: false}).addTo(LMap);
}
function updateYou() {
  if (!LMap || !live) return;
  if (!youMk) youMk = L.marker([live.lat, live.lon], {icon: L.divIcon({className: '', html: '<div class="youdot"></div>', iconSize: [20, 20], iconAnchor: [10, 10]}), interactive: false, zIndexOffset: 1000}).addTo(LMap);
  else youMk.setLatLng([live.lat, live.lon]);
  if (followMe) LMap.panTo([live.lat, live.lon]);
  if (!LMap._wkCentred && !S.records.length) { LMap._wkCentred = true; LMap.setView([live.lat, live.lon], 16); }
}
function fitLine() {
  if (!LMap) return;
  var rs = (D.lineId ? lineRecs(D.lineId) : S.records).filter(function (r) { return r.pos; });
  if (!rs.length) rs = S.records.filter(function (r) { return r.pos; });
  if (rs.length) LMap.fitBounds(L.latLngBounds(rs.map(function (r) { return [r.pos.lat, r.pos.lon]; })).pad(0.2), {maxZoom: 18});
  else if (live) LMap.setView([live.lat, live.lon], 16);
  else LMap.setView([-1.95, 30.06], 9);
}
function lon2tile(lon, z) { return Math.floor((lon + 180) / 360 * Math.pow(2, z)); }
function lat2tile(lat, z) { var r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z)); }
function saveViewOffline() {
  if (!LMap) return; if (!navigator.onLine) { toast('No internet — connect to Wi-Fi or mobile data first'); return; }
  var b = LMap.getBounds(), z0 = Math.max(10, Math.floor(LMap.getZoom()) - 3), list = [];
  for (var z = z0; z <= 18; z++) {
    var x0 = lon2tile(b.getWest(), z), x1 = lon2tile(b.getEast(), z), y0 = lat2tile(b.getNorth(), z), y1 = lat2tile(b.getSouth(), z);
    for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) list.push(z + '/' + x + '/' + y);
  }
  if (list.length > 4000) { toast('Area too large (' + list.length + ' tiles) — zoom in and save in parts'); return; }
  if (!confirm('Save ' + list.length + ' satellite tiles of this view (about ' + Math.max(1, Math.round(list.length * 18 / 1024)) + ' MB)?')) return;
  var done = 0, fail = 0, idx = 0, note = $('#mapnote');
  function worker() {
    if (idx >= list.length) return Promise.resolve();
    var k = list[idx++], a = k.split('/');
    return tileGet(k).then(function (have) {
      if (have) return null;
      return fetch(SAT_URL + a[0] + '/' + a[2] + '/' + a[1]).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (bl) { return tilePut(k, bl); });
    }).then(function () { done++; }, function () { fail++; }).then(function () { note.textContent = 'Saving offline map… ' + (done + fail) + ' / ' + list.length; return worker(); });
  }
  Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]).then(function () {
    note.textContent = 'Offline map saved: ' + done + ' tiles' + (fail ? ' (' + fail + ' failed — retry with better network)' : '') + '.'; renderStorage();
  });
}
function toggleFs() {
  var c = $('#mapcard'), on = !c.classList.contains('fs'); c.classList.toggle('fs', on); document.body.classList.toggle('fsmap', on);
  $('#mapFs').textContent = on ? '✕ Close' : '⛶ Full screen'; setTimeout(function () { if (LMap) LMap.invalidateSize(); }, 150);
}
function renderLegend() { $('#legend').innerHTML = CATS.filter(function (c) { return ['TAP', 'INT', 'A60', 'TOFF', 'TFO', 'LINK'].indexOf(c.k) >= 0; }).map(function (c) { return '<span><i style="background:' + c.c + '"></i>' + esc(c.t.split(' (')[0].replace(' on existing line', '')) + '</span>'; }).join('') + '<span><i style="background:#2563eb"></i>you</span>'; }

/* ===================================================================== network order, spans, stations */
function lineOrder(lid) {
  var rs = lineRecs(lid), ids = {}, kids = {}, size = {}, out = [], info = {}, seen = {};
  rs.forEach(function (r) { ids[r.id] = r; });
  rs.forEach(function (r) { if (r.from && ids[r.from]) (kids[r.from] = kids[r.from] || []).push(r); });
  function sz(r, guard) { if (size[r.id] != null) return size[r.id]; guard = guard || {}; if (guard[r.id]) return 0; guard[r.id] = 1; var n = 1; (kids[r.id] || []).forEach(function (k) { n += sz(k, guard); }); size[r.id] = n; return n; }
  function byMain(a, b) { return sz(b) - sz(a) || String(a.created).localeCompare(String(b.created)); }
  function segment(start, base, hostId, queue) {
    var cur = start, sp0 = spanOf(start), station = hostId || start.from ? base + (sp0 || 0) : 0;
    while (cur && !seen[cur.id]) {
      seen[cur.id] = 1; out.push(cur);
      info[cur.id] = {station: station, span: cur === start && !hostId && !start.from ? null : spanOf(cur), branchOf: cur === start ? (hostId || (start.from && !ids[start.from] ? start.from : null)) : null};
      var ks = (kids[cur.id] || []).filter(function (k) { return !seen[k.id]; }).sort(byMain), main = ks.shift();
      ks.forEach(function (k) { queue.push([k, station, cur.id]); });
      if (main) station += spanOf(main) || 0;
      cur = main;
    }
  }
  var roots = rs.filter(function (r) { return !r.from || !ids[r.from]; }).sort(function (a, b) { return (a.cat === 'TAP' ? -1 : 0) - (b.cat === 'TAP' ? -1 : 0) || String(a.created).localeCompare(String(b.created)); });
  roots.forEach(function (r) {
    var q = []; segment(r, 0, null, q);
    while (q.length) { var e = q.shift(); segment(e[0], e[1], e[2], q); }
  });
  rs.forEach(function (r) { if (!seen[r.id]) { out.push(r); info[r.id] = {station: 0, span: spanOf(r), branchOf: null}; } });
  out.forEach(function (r) {
    var f = r.from ? REC(r.from) : null, ks = (kids[r.id] || []).slice().sort(byMain), n = ks[0];
    if (f && f.pos && r.pos && n && n.pos) { var b1 = brg(f.pos.lat, f.pos.lon, r.pos.lat, r.pos.lon), b2 = brg(r.pos.lat, r.pos.lon, n.pos.lat, n.pos.lon); info[r.id].angle = ((b2 - b1 + 540) % 360) - 180; }
  });
  return {order: out, info: info, kids: kids};
}
function lineLength(lid) { return lineRecs(lid).reduce(function (a, r) { var s = spanOf(r); return a + (s || 0); }, 0); }

/* ===================================================================== records, project, checks */
function renderList() {
  var sel = $('#r_line'), cur = sel.value;
  sel.innerHTML = '<option value="">All lines (' + S.records.length + ')</option>' + S.lines.map(function (l) { return '<option value="' + l.id + '">' + esc(l.name) + ' (' + lineRecs(l.id).length + ')</option>'; }).join('');
  if (Array.prototype.some.call(sel.options, function (o) { return o.value === cur; })) sel.value = cur;
  var q = $('#r_search').value.trim().toLowerCase(), f = sel.value, issues = qaIssues(), html = '';
  S.lines.filter(function (l) { return !f || l.id === f; }).forEach(function (l) {
    var lo = lineOrder(l.id), rs = lo.order.filter(function (r) { return !q || [r.no, r.paint, r.dgps, descOf(r), r.remarks, r.trfName].join(' ').toLowerCase().indexOf(q) >= 0; });
    if (!rs.length) return;
    html += '<h2>' + esc(l.name) + ' · ' + lineRecs(l.id).length + ' structures · ' + fmtD(lineLength(l.id)) + '</h2>';
    html += rs.map(function (r) {
      var iss = issues.byRec[r.id] || [], c = r.cat ? CAT[r.cat].c : '#94a3b8', inf = lo.info[r.id] || {}, sp = spanOf(r);
      return '<div class="rec" style="--c:' + c + '"><img class="thumb" data-ph="' + (r.photos[0] ? r.photos[0].id : '') + '" alt=""><div class="body">' +
        '<div class="tag">' + esc(r.cat ? CAT[r.cat].t : 'No category') + (inf.branchOf ? ' · branch from ' + esc((REC(inf.branchOf) || {}).no || '') : '') + '</div>' +
        '<div class="id">' + esc(r.no) + ' · DGPS ' + esc(r.dgps || '—') + '</div>' +
        '<div class="meta">' + esc(descOf(r) || '—') + '<br>' + esc(genCode(r)) + (sp != null ? '<br>span ' + sp.toFixed(1) + ' m · station ' + (inf.station || 0).toFixed(1) + ' m' : '') + (r.pos ? '<br>E ' + r.pos.x.toFixed(2) + ' N ' + r.pos.y.toFixed(2) + ' ±' + fmtAcc(r.pos.acc) + ' m' : '') + ' · ' + r.photos.length + ' photo(s)</div>' +
        iss.map(function (x) { return '<div class="flag ' + (x[0] === 'fix' ? 'bad' : 'warnlvl') + '" style="margin:6px 0 0;padding:5px 8px">' + esc(x[1]) + '</div>'; }).join('') +
        '<div class="tools"><button data-ed="' + r.id + '">Edit</button><button class="del" data-del="' + r.id + '">Delete</button></div></div></div>';
    }).join('');
  });
  $('#reclist').innerHTML = html || '<div class="card note">No structure recorded yet.</div>';
  each('img[data-ph]', function (im) { if (im.dataset.ph) photoURL(im.dataset.ph).then(function (u) { if (u) im.src = u; }); }, $('#reclist'));
  each('[data-ed]', function (b) { b.onclick = function () { editRecord(b.dataset.ed); }; }, $('#reclist'));
  each('[data-del]', function (b) { b.onclick = function () { deleteRecord(b.dataset.del); }; }, $('#reclist'));
}
function renderProject() {
  $('#p_name').value = S.project.name || ''; $('#p_dist').value = S.project.district || ''; $('#p_client').value = S.project.client || ''; $('#p_contr').value = S.project.contractor || '';
  $('#p_catalog').value = S.project.catalog.join('\n');
  $('#catinfo').textContent = S.project.catalog.length + ' support descriptions.';
  $('#linesList').innerHTML = S.lines.length ? S.lines.map(function (l) {
    var n = lineRecs(l.id).length;
    return '<div class="lnrow' + (l.id === D.lineId ? ' cur' : '') + '"><div class="nm"><b>' + esc(l.name) + '</b><span class="note">' + l.v + ' kV · ' + esc(l.cond || '') + (l.prefix ? ' · prefix ' + esc(l.prefix) : '') + ' · ' + n + ' structures · ' + fmtD(lineLength(l.id)) + '</span></div><button data-use="' + l.id + '">Use</button><button data-edl="' + l.id + '">Edit</button></div>';
  }).join('') : '<div class="note">No line yet. Create the first line of this project.</div>';
  each('[data-use]', function (b) { b.onclick = function () { if (D.id) { toast('Finish or cancel the edit first'); return; } changeLine(b.dataset.use); showTab('capture'); }; }, $('#linesList'));
  each('[data-edl]', function (b) { b.onclick = function () { openLineModal(b.dataset.edl); }; }, $('#linesList'));
}
function saveProjectFields() {
  S.project.name = $('#p_name').value.trim(); S.project.district = $('#p_dist').value.trim(); S.project.client = $('#p_client').value.trim(); S.project.contractor = $('#p_contr').value.trim();
  var cat = $('#p_catalog').value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean), seen = {};
  S.project.catalog = cat.filter(function (c) { if (seen[c]) return false; seen[c] = 1; return true; });
  $('#catinfo').textContent = S.project.catalog.length + ' support descriptions.';
  persist(); renderProgress();
}
function importCatalog(input) {
  var f = input.files && input.files[0]; if (!f) return; input.value = '';
  f.text().then(function (t) {
    var items = [];
    t.split(/\r?\n/).forEach(function (line) {
      var cells = line.split(/[;,\t]/).map(function (c) { return c.replace(/^"|"$/g, '').trim(); }).filter(Boolean);
      cells.forEach(function (c) { if (/^[SC]\s?\d{3,4}|EXISTING|TAP/i.test(c) && c.length < 60) items.push(c); });
    });
    if (!items.length) { toast('No support description found in this file'); return; }
    var seen = {}; S.project.catalog.concat(items).forEach(function (c) { seen[c] = 1; });
    var before = S.project.catalog.length; S.project.catalog = Object.keys(seen);
    persist(); renderProject(); toast((S.project.catalog.length - before) + ' description(s) added');
  });
}
function qaIssues() {
  var by = {}, all = [], dg = {}, nos = {};
  S.records.forEach(function (r) { if (r.dgps) (dg[r.dgps] = dg[r.dgps] || []).push(r); var k = r.lineId + '|' + r.no; (nos[k] = nos[k] || []).push(r); });
  var kidsCount = {}; S.records.forEach(function (r) { if (r.from) kidsCount[r.from] = (kidsCount[r.from] || 0) + 1; });
  S.records.forEach(function (r) {
    var a = [];
    missing(r).forEach(function (m) { a.push(['fix', 'Missing ' + m]); });
    if (r.dgps && dg[r.dgps].length > 1) a.push(['fix', 'DGPS ID ' + r.dgps + ' used ' + dg[r.dgps].length + ' times']);
    if (nos[r.lineId + '|' + r.no].length > 1) a.push(['fix', 'Structure number ' + r.no + ' used ' + nos[r.lineId + '|' + r.no].length + ' times on the line']);
    if (r.from && !REC(r.from)) a.push(['fix', 'Back structure was deleted']);
    if (r.pos && r.pos.acc > ACC_OK) a.push(['chk', 'Weak phone position ±' + fmtAcc(r.pos.acc) + ' m']);
    var sp = spanOf(r); if (sp != null && sp > 150) a.push(['chk', 'Very long span ' + sp.toFixed(0) + ' m']); if (sp != null && sp < 5) a.push(['chk', 'Very short span ' + sp.toFixed(1) + ' m']);
    if (!r.from && r.cat !== 'TAP' && lineRecs(r.lineId).length > 1) a.push(['chk', 'No back structure (start of a section)']);
    if ((r.cat === 'INT' || r.cat === 'DEV' || r.cat === 'INL') && (kidsCount[r.id] || 0) > 1) a.push(['chk', 'Two spans leave this structure — should it be a T-off?']);
    if (a.length) { by[r.id] = a; a.forEach(function (x) { all.push([x[0], x[1], r]); }); }
  });
  return {byRec: by, all: all};
}
function renderCheck() {
  var q = qaIssues(), fix = q.all.filter(function (x) { return x[0] === 'fix'; }), chk = q.all.filter(function (x) { return x[0] === 'chk'; }), h = '';
  if (!S.records.length) h = '<div class="note">Nothing recorded yet.</div>';
  else if (!q.all.length) h = '<div class="flag">✓ All ' + S.records.length + ' structures are complete.</div>';
  function key(m) { return m.replace(/ \d+ times.*| ±.*| [\d.]+ m$|ID \S+ used|number \S+ used/, function (x) { return /used/.test(x) ? x.replace(/ \S+ used/, ' used') : ''; }); }
  function grp(arr, title, col, cls) {
    if (!arr.length) return ''; var byMsg = {};
    arr.forEach(function (x) { var k = key(x[1]); (byMsg[k] = byMsg[k] || []).push(x[2]); });
    return '<div class="qagrp"><h3><span class="qadot" style="background:' + col + '"></span>' + title + ' (' + arr.length + ')</h3>' + Object.keys(byMsg).map(function (m) { return '<div class="note" style="margin:6px 0 4px;font-weight:700">' + esc(m) + '</div>' + byMsg[m].map(function (r) { return '<button class="qachip ' + cls + '" data-ed="' + r.id + '">' + esc(recLabel(r)) + ' · ' + esc(r.dgps || '—') + '</button>'; }).join(''); }).join('') + '</div>';
  }
  h += grp(fix, 'To fix', 'var(--poor)', 'fix') + grp(chk, 'To check', 'var(--fair)', 'chk');
  $('#qacard').innerHTML = h;
  each('[data-ed]', function (b) { b.onclick = function () { editRecord(b.dataset.ed); }; }, $('#qacard'));
  $('#n_chk').textContent = fix.length; $('#n_chk').style.background = fix.length ? 'var(--poor)' : '';
}

/* ===================================================================== export */
var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zipStore(files, mime) {
  var enc = new TextEncoder(), parts = [], cen = [], off = 0, d = new Date();
  var dt = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dd = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  files.forEach(function (f) {
    var nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length, h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true);
    h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    parts.push(h.buffer, nm, f.data);
    var c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, dt, true); c.setUint16(14, dd, true);
    c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cen.push(c.buffer, nm); off += 30 + nm.length + sz;
  });
  var cs = cen.reduce(function (a, b) { return a + (b.byteLength !== undefined ? b.byteLength : b.length); }, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob(parts.concat(cen, [e.buffer]), {type: mime || 'application/zip'});
}
function unzip(buf) {
  var dv = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder(), i = buf.byteLength - 22;
  while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--;
  if (i < 0) return Promise.reject(new Error('Not a ZIP file'));
  var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true), out = [];
  for (var k = 0; k < n; k++) {
    var method = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    var name = dec.decode(u8.subarray(p + 46, p + 46 + nl)), ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
    out.push({name: name, method: method, data: u8.subarray(ds, ds + csz)}); p += 46 + nl + xl + cl;
  }
  return Promise.all(out.map(function (f) {
    if (f.method === 0) return Promise.resolve({name: f.name, blob: new Blob([f.data])});
    if (f.method === 8 && window.DecompressionStream) return new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob().then(function (b) { return {name: f.name, blob: b}; });
    return Promise.resolve({name: f.name, blob: null});
  }));
}
function csvCell(v) { v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 5000); }
function scopeRecords() {
  var sc = $('#exScope').value, keep = {};
  S.records.forEach(function (r) { if (sc === 'all' || (sc === 'new' && (!r.exportedAt || r.exportedAt < r.updated)) || (sc === 'line' && r.lineId === D.lineId)) keep[r.id] = 1; });
  var out = [];
  S.lines.forEach(function (l) { lineOrder(l.id).order.forEach(function (r) { if (keep[r.id]) out.push(r); }); });
  S.records.forEach(function (r) { if (keep[r.id] && out.indexOf(r) < 0) out.push(r); });
  return out;
}
var QTY = ['TFO Qty', 'TFO 15kV-Size (kVA)', 'TFO 30kV-Size (kVA)', 'LINK STR'].concat(STAKE_POLES, ['Other pole', 'Susp Str 10kN', '1°-9°dev 10kN', 'Inline str 70kN', '10-60° dev 70kN', '60-90° dev 70kN', 'Term Str 70kN', 'T-off str-str 70kN', 'H-Poles', '1P +Xarm', 'FABS', '15kV DOF', '30kV DOF', '15kV SA', '30kV SA', 'ABS', '15kV DOF (set of 3)_LINK', '30kV DOF (set of 3)_LINK', '15kV ABS+FUSES', '30kV ABS+FUSES', '15kV AUTO RECL', '30kV AUTO RECL', '15kV LOAD BRK', '30kV LOAD BRK', '15kV SA Mounted on Xarm_Link', '30 kV SA Mounted on Xarm_Link', 'Earth Steel pole', 'Earth grd wire', 'Norm stays', 'Strut pole (3%)', 'Flying (1%)', 'Foundation']);
function qtyRow(r) {
  var q = {}, v = String(r.voltage || lineVoltage(r.lineId)), vk = v === '15' ? '15' : '30', isNew = r.status === 'New';
  if (r.cat === 'TFO') { q['TFO Qty'] = 1; q['TFO ' + vk + 'kV-Size (kVA)'] = r.kva === 'Other' ? r.kvaOther : r.kva; if (r.fabs) q.FABS = 1; if (r.dofT) q[vk + 'kV DOF'] = 1; if (r.saT) q[vk + 'kV SA'] = 1; }
  if (r.cat === 'TAP' || r.cat === 'LINK') q['LINK STR'] = 1;
  if (isNew) {
    var key = (poleHeight(r) + ' ' + poleClass(r)).trim();
    if (r.material !== 'Other' && STAKE_POLES.indexOf(key) >= 0) q[key] = r.poles || 1; else if (key) q['Other pole'] = (r.poles || 1) + ' x ' + (r.material || '') + ' ' + key;
    if (r.poles === 2) q['H-Poles'] = 1; else if (r.poles === 1) q['1P +Xarm'] = 1;
  }
  if (r.assembly) q[r.assembly] = 1;
  if (r.abs) q.ABS = 1; if (r.dofL) q[vk + 'kV DOF (set of 3)_LINK'] = 1; if (r.absf) q[vk + 'kV ABS+FUSES'] = 1; if (r.recl) q[vk + 'kV AUTO RECL'] = 1; if (r.lbs) q[vk + 'kV LOAD BRK'] = 1;
  if (r.sax) q[vk === '15' ? '15kV SA Mounted on Xarm_Link' : '30 kV SA Mounted on Xarm_Link'] = 1;
  if (r.earthSteel) q['Earth Steel pole'] = 1; if (r.earthWire) q['Earth grd wire'] = 1;
  if (r.stayN) q['Norm stays'] = r.stayN; if (r.strut) q['Strut pole (3%)'] = r.strut; if (r.flying) q['Flying (1%)'] = r.flying;
  if (r.foundation) q.Foundation = r.foundation;
  return q;
}
function photoName(r, p, i) { var l = LINE(r.lineId); return safe(l ? l.name : 'line') + '_' + safe(r.no) + '_DGPS-' + safe(r.dgps || 'NA') + '_' + safe(p.kind) + '_' + (i + 1) + '.jpg'; }
function stakingCSV(rs) {
  var infos = {}; S.lines.forEach(function (l) { var lo = lineOrder(l.id); for (var k in lo.info) infos[k] = lo.info[k]; });
  var head = ['N°', 'Project', 'District', 'Line', 'Structure Number', 'Number painted', 'DGPS point ID', 'Back structure', 'Branch from', 'Station (m)', 'Back span (m)', 'Line angle (deg)',
    'Phone X (TM)', 'Phone Y (TM)', 'Phone accuracy (m)', 'Satellite fixes', 'Phone lat', 'Phone lon',
    'Structure Description', 'Structure Comment 2 (survey code)', 'Category', 'Pole status', 'Material', 'Height (m)', 'Class', 'Number of poles', 'Assembly', 'Cross-arm', 'Insulators', 'Voltage (kV)'].concat(QTY,
    ['Conductor (back span)', 'OPGW', 'Shield wire', 'Transformer name', 'MV fuse (A)', 'Earth resistance (ohm)', 'TFO serial', 'TFO make', 'Observations', 'Remarks', 'Photos', 'Photo files', 'Surveyor', 'Saved at', 'Record ID']);
  var rows = [head.map(csvCell).join(',')];
  rs.forEach(function (r, i) {
    var l = LINE(r.lineId), f = r.from ? REC(r.from) : null, inf = infos[r.id] || {}, q = qtyRow(r), bo = inf.branchOf ? REC(inf.branchOf) : null;
    var row = [i + 1, S.project.name, S.project.district, l ? l.name : '', r.no, r.paint, r.dgps, f ? f.no + (f.lineId !== r.lineId ? ' (' + ((LINE(f.lineId) || {}).name || '') + ')' : '') : '', bo ? bo.no : '',
      inf.station != null ? inf.station.toFixed(2) : '', spanOf(r) != null ? spanOf(r).toFixed(2) : '', inf.angle != null ? inf.angle.toFixed(1) : '',
      r.pos ? r.pos.x.toFixed(3) : '', r.pos ? r.pos.y.toFixed(3) : '', r.pos ? r.pos.acc : '', r.pos ? r.pos.n : '', r.pos ? r.pos.lat.toFixed(8) : '', r.pos ? r.pos.lon.toFixed(8) : '',
      descOf(r), genCode(r), r.cat ? CAT[r.cat].t : '', r.status, r.material, poleHeight(r), poleClass(r), r.poles || '', r.assembly, r.crossarm, r.insul, r.voltage];
    QTY.forEach(function (k) { row.push(q[k] != null ? q[k] : ''); });
    row.push(r.conductor, r.opgw ? 1 : '', r.shield ? 1 : '', r.trfName, r.fuseA, r.earthOhm, r.tfoSerial, r.tfoBrand, r.obs.join('; '), r.remarks, r.photos.length, r.photos.map(function (p, j) { return photoName(r, p, j); }).join(' | '), r.agent, stampTime(r.updated), r.id);
    rows.push(row.map(csvCell).join(','));
  });
  return '﻿' + rows.join('\r\n');
}
function stampLines(r, p) {
  var l = LINE(r.lineId), g = r.pos;
  return [(l ? l.name : '') + '  ·  Str. ' + r.no + '  ·  DGPS ' + (r.dgps || '—'),
    (descOf(r) || '') + '  ·  ' + (r.cat ? CAT[r.cat].t : '') + '  ·  ' + (PK[p.kind] || p.kind),
    g ? 'E ' + g.x.toFixed(2) + '  N ' + g.y.toFixed(2) + '  (TM Rwanda, phone ±' + fmtAcc(g.acc) + ' m)' : 'No phone position',
    stampTime(p.time) + '  ·  ' + (S.project.name ? S.project.name + '  ·  ' : '') + 'Agent: ' + (r.agent || '')];
}
function stampPhoto(blob, r, p) {
  return loadImage(blob).then(function (im) {
    var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; var g = c.getContext('2d'); g.drawImage(im, 0, 0);
    var lines = stampLines(r, p), fs = Math.max(14, Math.round(c.width / 42)), lh = Math.round(1.35 * fs), bh = lh * lines.length + fs;
    g.fillStyle = 'rgba(15,23,42,.72)'; g.fillRect(0, c.height - bh, c.width, bh); g.fillStyle = '#fff'; g.font = '600 ' + fs + 'px sans-serif'; g.textBaseline = 'top';
    lines.forEach(function (t, i) { var s = t; while (g.measureText(s).width > c.width - fs && s.length > 6) s = s.slice(0, -2); g.fillText(s === t ? t : s + '…', Math.round(0.6 * fs), c.height - bh + Math.round(0.5 * fs) + i * lh); });
    var tag = r.dgps || 'NO DGPS', tf = Math.round(c.width / 15); g.font = '800 ' + tf + 'px sans-serif'; var tw = g.measureText(tag).width, ph = tf * 1.45, pw = tw + tf * 0.9, x0 = tf * 0.35, y0 = tf * 0.35;
    g.fillStyle = r.dgps ? 'rgba(255,255,255,.93)' : 'rgba(254,202,202,.95)'; g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, pw, ph, tf * 0.3); else g.rect(x0, y0, pw, ph); g.fill();
    g.fillStyle = '#0f172a'; g.textBaseline = 'middle'; g.fillText(tag, x0 + tf * 0.45, y0 + ph / 2);
    return new Promise(function (res) { c.toBlob(res, 'image/jpeg', 0.86); });
  });
}
function photoForExport(r, p) { return photoGet(p.id).then(function (b) { if (!b) return null; return p.stamped ? b : stampPhoto(b, r, p); }); }
function kmlDoc(rs, names, prefix) {
  function kc(hex) { hex = hex.replace('#', ''); return 'ff' + hex.slice(4, 6) + hex.slice(2, 4) + hex.slice(0, 2); }
  var k = '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>' + esc((S.project.name || 'WK MV As-Built') + ' · ' + S.agent.name + ' · ' + stampTime().slice(0, 16)) + '</name>';
  CATS.forEach(function (c) { k += '<Style id="' + c.k + '"><IconStyle><color>' + kc(c.c) + '</color><scale>0.9</scale><Icon><href>http://maps.google.com/mapfiles/kml/shapes/placemark_circle.png</href></Icon></IconStyle><LabelStyle><scale>0.75</scale></LabelStyle></Style>'; });
  k += '<Style id="X"><IconStyle><scale>0.9</scale><Icon><href>http://maps.google.com/mapfiles/kml/shapes/placemark_circle.png</href></Icon></IconStyle></Style><Style id="span"><LineStyle><color>ff3c3cf4</color><width>2.5</width></LineStyle></Style>';
  var inScope = {}; rs.forEach(function (r) { inScope[r.id] = 1; });
  S.lines.forEach(function (l) {
    var lr = rs.filter(function (r) { return r.lineId === l.id; }); if (!lr.length) return;
    k += '<Folder><name>' + esc(l.name) + ' (' + lr.length + ')</name><Folder><name>Spans</name>';
    lr.forEach(function (r) { var f = r.from ? REC(r.from) : null; if (f && f.pos && r.pos) k += '<Placemark><name>' + esc(f.no + ' → ' + r.no) + ' (' + spanOf(r).toFixed(1) + ' m)</name><styleUrl>#span</styleUrl><LineString><tessellate>1</tessellate><coordinates>' + f.pos.lon + ',' + f.pos.lat + ',0 ' + r.pos.lon + ',' + r.pos.lat + ',0</coordinates></LineString></Placemark>'; });
    k += '</Folder><Folder><name>Structures</name>';
    lr.forEach(function (r) {
      if (!r.pos) return; var f = r.from ? REC(r.from) : null;
      var rows = [['Line', l.name], ['Structure', r.no + (r.paint ? ' (painted ' + r.paint + ')' : '')], ['DGPS point ID', r.dgps || '—'], ['Back structure', f ? f.no + (spanOf(r) != null ? ' · span ' + spanOf(r).toFixed(1) + ' m' : '') : '—'],
        ['Category', r.cat ? CAT[r.cat].t : ''], ['Support description', descOf(r)], ['Survey code', genCode(r)],
        ['Pole', [r.status, r.material, poleHeight(r) && poleHeight(r) + ' m', poleClass(r), r.poles && r.poles + ' pole(s)'].filter(Boolean).join(' · ')], ['Assembly', r.assembly], ['Cross-arm / insulators', [r.crossarm, r.insul].filter(Boolean).join(' · ')],
        ['Stays', [r.stayN && r.stayN + ' normal', r.strut && r.strut + ' strut', r.flying && r.flying + ' flying'].filter(Boolean).join(', ') || '—'], ['Earthing', [r.earthSteel && 'steel pole', r.earthWire && 'ground wire'].filter(Boolean).join(', ') || '—'],
        ['Foundation', r.foundation], ['Conductor', (r.conductor || '') + (r.opgw ? ' + OPGW' : '')], ['Phone position', 'E ' + r.pos.x.toFixed(2) + ' N ' + r.pos.y.toFixed(2) + ' ±' + fmtAcc(r.pos.acc) + ' m'],
        ['Observations', r.obs.join(', ')], ['Remarks', r.remarks], ['Surveyor', r.agent + ' · ' + stampTime(r.updated)]];
      if (r.cat === 'TFO') rows.splice(5, 0, ['Transformer', [r.trfName, (r.kva === 'Other' ? r.kvaOther : r.kva) + ' kVA', r.voltage + ' kV', r.tfoSerial && 'S/N ' + r.tfoSerial].filter(Boolean).join(' · ')]);
      var html = '<table border="1" cellpadding="3" style="border-collapse:collapse;font-family:Arial;font-size:12px">' + rows.map(function (x) { return '<tr><td><b>' + esc(x[0]) + '</b></td><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</table>';
      html += r.photos.map(function (p, j) { var n = names[r.id + ':' + j]; return n ? '<br><img src="' + prefix + n + '" width="420">' : ''; }).join('');
      k += '<Placemark><name>' + esc(r.no) + ' / ' + esc(r.dgps || 'NA') + '</name><styleUrl>#' + (r.cat || 'X') + '</styleUrl><description><![CDATA[' + html + ']]></description><Point><coordinates>' + r.pos.lon + ',' + r.pos.lat + ',0</coordinates></Point></Placemark>';
    });
    k += '</Folder></Folder>';
  });
  return k + '</Document></kml>';
}
function collectPhotos(rs, msg) {
  var out = [], names = {}, rows = ['﻿N°,Line,Structure,DGPS point ID,Photo type,File,Taken at'], total = rs.reduce(function (a, r) { return a + r.photos.length; }, 0), done = 0, chain = Promise.resolve();
  rs.forEach(function (r, i) {
    r.photos.forEach(function (p, j) {
      chain = chain.then(function () { return photoForExport(r, p); }).then(function (b) {
        done++; msg('Preparing photos… ' + done + ' / ' + total); if (!b) return;
        var n = photoName(r, p, j); names[r.id + ':' + j] = n;
        rows.push([i + 1, (LINE(r.lineId) || {}).name, r.no, r.dgps, PK[p.kind] || p.kind, n, stampTime(p.time)].map(csvCell).join(','));
        return b.arrayBuffer().then(function (ab) { out.push({name: n, data: new Uint8Array(ab)}); });
      });
    });
  });
  return chain.then(function () { return {files: out, names: names, csv: rows.join('\r\n')}; });
}
function exportName(ext) { return 'WK_MV_' + safe(S.project.name || 'project') + '_' + safe(S.agent.name) + '_' + fileStamp() + '.' + ext; }
function markExported(rs) { var t = new Date().toISOString(); rs.forEach(function (r) { r.exportedAt = t; }); persist(); renderCounts(); }
function backupObj(rs, names) {
  var lids = {}; rs.forEach(function (r) { lids[r.lineId] = 1; });
  var need = {}; rs.forEach(function (r) { var f = r.from ? REC(r.from) : null; if (f) need[f.lineId] = 1; });
  return {app: APP_NAME, build: BUILD, exported: new Date().toISOString(), agent: S.agent, project: S.project, lines: S.lines.filter(function (l) { return lids[l.id] || need[l.id]; }), records: rs, photoFiles: names || {}};
}
function exportPackage() {
  var rs = scopeRecords(); if (!rs.length) { toast('Nothing to export'); return; }
  var st = $('#exstat'), enc = new TextEncoder(); st.textContent = 'Preparing…';
  collectPhotos(rs, function (m) { st.textContent = m; }).then(function (ph) {
    var files = [{name: 'staking.csv', data: enc.encode(stakingCSV(rs))}, {name: 'photos.csv', data: enc.encode(ph.csv)},
      {name: 'Google_Earth.kml', data: enc.encode(kmlDoc(rs, ph.names, 'photos/'))},
      {name: 'backup.wkmv.json', data: enc.encode(JSON.stringify(backupObj(rs, ph.names)))},
      {name: 'README.txt', data: enc.encode('WK MV As-Built package\r\nProject: ' + S.project.name + '\r\nDistrict: ' + S.project.district + '\r\nSurveyor: ' + S.agent.name + '\r\nExported: ' + stampTime() + '\r\nStructures: ' + rs.length + '\r\n\r\nstaking.csv       one row per structure, in line order (sections from tap to end, then branches): stations, back spans, line angles from the phone positions, staking-table quantity columns\r\nphotos.csv        one row per photo\r\nphotos/           stamped photos\r\nGoogle_Earth.kml  open after extracting the ZIP (photos load from photos/)\r\nbackup.wkmv.json  restore in the app (Export > Restore)\r\n\r\nPhone coordinates are TM Rwanda (ITRF2005). The DGPS point ID links each structure to the DGPS survey, which gives the final coordinates.\r\n')}];
    ph.files.forEach(function (f) { files.push({name: 'photos/' + f.name, data: f.data}); });
    download(zipStore(files), exportName('zip')); markExported(rs);
    st.textContent = 'Package exported: ' + rs.length + ' structures, ' + ph.files.length + ' photos. Keep the data on the phone until the supervisor confirms.';
  }).catch(function (e) { st.textContent = 'Export failed: ' + (e && e.message || e) + '. Try one line at a time.'; });
}
function exportKMZ() {
  var rs = scopeRecords(); if (!rs.length) { toast('Nothing to export'); return; }
  var st = $('#exstat'), enc = new TextEncoder();
  collectPhotos(rs, function (m) { st.textContent = m; }).then(function (ph) {
    var files = [{name: 'doc.kml', data: enc.encode(kmlDoc(rs, ph.names, 'files/'))}];
    ph.files.forEach(function (f) { files.push({name: 'files/' + f.name, data: f.data}); });
    download(zipStore(files, 'application/vnd.google-earth.kmz'), exportName('kmz'));
    st.textContent = 'KMZ exported: ' + rs.length + ' structures, ' + ph.files.length + ' photos.';
  }).catch(function (e) { st.textContent = 'Export failed: ' + (e && e.message || e); });
}
function exportCSV() { var rs = scopeRecords(); if (!rs.length) { toast('Nothing to export'); return; } download(new Blob([stakingCSV(rs)], {type: 'text/csv'}), exportName('csv')); $('#exstat').textContent = 'CSV exported: ' + rs.length + ' structures.'; }
function exportSend() { if (!S.records.length) { toast('Nothing to send'); return; } download(new Blob([JSON.stringify(backupObj(S.records.slice()))], {type: 'application/json'}), exportName('wkmv.json')); $('#exstat').textContent = 'Send file created (' + S.records.length + ' structures, no photos). Share it on WhatsApp.'; }
function restoreFile(input) {
  var f = input.files && input.files[0]; if (!f) return; input.value = '';
  var isZip = /\.zip$/i.test(f.name) || f.type === 'application/zip';
  (isZip ? f.arrayBuffer().then(unzip).then(function (entries) {
    var bk = entries.find(function (e) { return /backup\.wkmv\.json$/i.test(e.name); }); if (!bk || !bk.blob) throw new Error('No backup.wkmv.json in this ZIP');
    return bk.blob.text().then(function (t) { return {obj: JSON.parse(t), entries: entries}; });
  }) : f.text().then(function (t) { return {obj: JSON.parse(t), entries: []}; })).then(function (o) {
    var b = o.obj; if (!b || !Array.isArray(b.records)) throw new Error('Not a WK MV file');
    var byName = {}; o.entries.forEach(function (e) { byName[e.name.replace(/^photos\//, '')] = e.blob; });
    (b.lines || []).forEach(function (l) { if (!LINE(l.id)) S.lines.push(l); });
    if (b.project && !S.project.name) S.project = Object.assign(S.project, {name: b.project.name, district: b.project.district, client: b.project.client, contractor: b.project.contractor});
    if (b.project && b.project.catalog) { var seen = {}; S.project.catalog.concat(b.project.catalog).forEach(function (c) { seen[c] = 1; }); S.project.catalog = Object.keys(seen); }
    var added = 0, updated = 0, chain = Promise.resolve();
    b.records.forEach(function (r) {
      r.photos = (r.photos || []).map(function (p, j) { var n = b.photoFiles && b.photoFiles[r.id + ':' + j], blob = n && byName[n]; if (blob) { chain = chain.then(function () { return photoPut(p.id, blob); }); return Object.assign({}, p, {stamped: true}); } return p; });
      var have = REC(r.id);
      if (!have) { S.records.push(r); added++; } else if ((r.updated || '') > (have.updated || '')) { Object.assign(have, r); updated++; }
    });
    return chain.then(function () { if (!S.curLine && S.lines.length) S.curLine = S.lines[0].id; if (!D.lineId) { D.lineId = S.curLine; D.no = D.lineId ? nextNo(D.lineId) : ''; } persist(); renderAll(); toast('Restored: ' + added + ' new, ' + updated + ' updated'); });
  }).catch(function (e) { alert('Restore failed: ' + (e && e.message || e)); });
}
function renderCounts() {
  var rs = S.records, n = rs.filter(function (r) { return !r.exportedAt || r.exportedAt < r.updated; }).length, ph = rs.reduce(function (a, r) { return a + r.photos.length; }, 0), km = S.lines.reduce(function (a, l) { return a + lineLength(l.id); }, 0);
  var cats = {}; rs.forEach(function (r) { cats[r.cat || '—'] = (cats[r.cat || '—'] || 0) + 1; });
  $('#counts').innerHTML = '<div class="cnt"><span>Structures recorded</span><b>' + rs.length + '</b></div><div class="cnt"><span>Line length (phone positions)</span><b>' + fmtD(km) + '</b></div><div class="cnt"><span>Photos</span><b>' + ph + '</b></div><div class="cnt"><span>Not yet exported</span><b style="color:' + (n ? 'var(--poor)' : 'var(--good)') + '">' + n + '</b></div>' +
    '<div class="note" style="margin-top:8px">' + Object.keys(cats).map(function (k) { return (CAT[k] ? CAT[k].t : 'No category') + ': ' + cats[k]; }).join(' · ') + '</div>';
  var b = $('#n_send'); b.textContent = n; b.style.display = n ? '' : 'none'; b.style.background = n ? 'var(--poor)' : '';
  renderStorage();
}
function renderStorage() {
  Promise.all([navigator.storage && navigator.storage.estimate ? navigator.storage.estimate().catch(function () { return null; }) : null, tileCount()]).then(function (a) {
    var e = a[0], t = a[1]; $('#storageInfo').textContent = (e ? 'Using ' + Math.round(e.usage / 1048576) + ' MB of ' + Math.round(e.quota / 1048576) + ' MB available. ' : '') + 'Offline map tiles: ' + (t || 0) + '.';
  });
}

/* ===================================================================== navigation */
var curTab = 'capture';
function showTab(t) {
  curTab = t;
  each('nav button', function (b) { b.setAttribute('aria-selected', b.dataset.tab === t); });
  ['capture', 'list', 'project', 'check', 'send', 'guide'].forEach(function (x) { $('#tab-' + x).hidden = x !== t; });
  $('.savebar').style.display = t === 'capture' ? '' : 'none';
  if (t === 'capture') setTimeout(function () { initMap(); if (LMap) LMap.invalidateSize(); }, 50);
  if (t === 'list') renderList(); if (t === 'project') renderProject(); if (t === 'check') renderCheck(); if (t === 'send') renderCounts();
  window.scrollTo(0, 0);
}
function renderProgress() {
  var l = LINE(D.lineId), today = new Date().toISOString().slice(0, 10), td = S.records.filter(function (r) { return String(r.created).slice(0, 10) === today; }).length;
  $('#progress').textContent = (l ? l.name + ' · ' + lineRecs(l.id).length + ' str. · ' + fmtD(lineLength(l.id)) + ' · ' : '') + 'today ' + td + ' · total ' + S.records.length;
  $('#zonelbl').textContent = [S.project.name, S.project.district].filter(Boolean).join(' · ').toUpperCase() || 'MV LINE AS-BUILT';
  $('#n_all').textContent = S.records.length;
}
function renderCaptureAll() { renderStructHead(); renderPos(); renderForm(); renderPhotoGrid(); renderPhotoKinds(); renderProgress(); drawRecords(); }
function renderAll() { renderCaptureAll(); renderCounts(); renderCheck(); if (curTab === 'list') renderList(); if (curTab === 'project') renderProject(); }
function openGate() { $('#g_name').value = S.agent.name || ''; $('#g_tel').value = S.agent.tel || ''; $('#g_proj').value = S.project.name || ''; $('#g_dist').value = S.project.district || ''; $('#gate').classList.remove('hidden'); }
function closeGate() {
  var n = $('#g_name').value.trim().replace(/\s+/g, ' ');
  if (n.length < 3 || !/\s/.test(n)) { toast('Enter your first and last name'); return; }
  S.agent = {name: n, tel: $('#g_tel').value.trim()}; S.project.name = $('#g_proj').value.trim(); S.project.district = $('#g_dist').value.trim();
  $('#gate').classList.add('hidden'); $('#agentpill').textContent = '👤 ' + S.agent.name; persist(); renderAll();
  if (!S.lines.length) setTimeout(function () { openLineModal(null); }, 300);
}

/* ===================================================================== init */
var deferredInstall = null;
function init() {
  each('nav button', function (b) { b.onclick = function () { showTab(b.dataset.tab); }; });
  $('#g_ok').onclick = closeGate; $('#agentpill').onclick = openGate;
  $('#capBtn').onclick = startCapture; $('#useBtn').onclick = function () { finishCapture(); };
  $('#lineSel').onchange = function () { if ($('#lineSel').value) changeLine($('#lineSel').value); };
  $('#btnNewLine').onclick = function () { openLineModal(null); }; $('#btnNewLine2').onclick = function () { openLineModal(null); };
  $('#lm_ok').onclick = saveLine; $('#lm_cancel').onclick = function () { $('#lineModal').classList.add('hidden'); }; $('#lm_del').onclick = deleteLine;
  $('#f_no').oninput = function () { D.no = $('#f_no').value.trim().toUpperCase(); draftChanged(); renderCapWarn(); $('#selreq').textContent = D.no ? '✓' : 'required'; $('#selreq').className = D.no ? 'ok' : 'req'; };
  $('#f_paint').oninput = function () { D.paint = $('#f_paint').value.trim().toUpperCase(); draftChanged(); };
  $('#f_dgps').oninput = function () { D.dgps = $('#f_dgps').value.trim().toUpperCase(); draftChanged(); renderCapWarn(); };
  $('#f_from').onchange = function () { D.from = $('#f_from').value; draftChanged(); renderSpan(); };
  $('#photoIn').onchange = function () { onPhoto($('#photoIn')); };
  $('#btn_save').onclick = saveStructure; $('#btn_cancel').onclick = cancelEdit;
  $('#r_line').onchange = renderList; $('#r_search').oninput = renderList;
  ['#p_name', '#p_dist', '#p_client', '#p_contr', '#p_catalog'].forEach(function (s) { $(s).onchange = saveProjectFields; });
  $('#btnCatImport').onclick = function () { $('#catIn').click(); }; $('#catIn').onchange = function () { importCatalog($('#catIn')); };
  $('#btnCatReset').onclick = function () { if (!confirm('Replace the list by the default support descriptions?')) return; S.project.catalog = DEFAULT_CATALOG.slice(); persist(); renderProject(); renderForm(); };
  $('#mapMe').onclick = function () { followMe = !followMe; $('#mapMe').setAttribute('aria-pressed', followMe); startWatch(); if (followMe && live && LMap) LMap.setView([live.lat, live.lon], Math.max(LMap.getZoom(), 17)); };
  $('#mapFit').onclick = fitLine; $('#mapFs').onclick = toggleFs; $('#mapSave').onclick = saveViewOffline;
  $('#ex_pkg').onclick = exportPackage; $('#ex_kmz').onclick = exportKMZ; $('#ex_csv').onclick = exportCSV; $('#ex_send').onclick = exportSend;
  $('#btnRestore').onclick = function () { $('#restoreIn').click(); }; $('#restoreIn').onchange = function () { restoreFile($('#restoreIn')); };
  $('#btnClearTiles').onclick = function () { if (confirm('Delete the offline map tiles?')) tileClear().then(renderStorage); };
  $('#btnErase').onclick = function () {
    if (!confirm('Erase ALL structures and photos on this phone? Only do this after the supervisor confirmed receipt of your package.')) return;
    if (prompt('Type ERASE to confirm') !== 'ERASE') return;
    S.records.forEach(function (r) { r.photos.forEach(function (p) { photoDel(p.id); }); }); D.photos.forEach(function (p) { photoDel(p.id); });
    S.records = []; S.lastDgps = ''; newDraft(false); persist(); renderAll(); toast('All structures erased (project and lines kept)');
  };
  $('#btn_update').onclick = function () {
    toast('Checking for a new version…');
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { return r && r.update(); }).catch(function () {}).then(function () { setTimeout(function () { location.reload(); }, 1200); });
    else location.reload();
  };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; $('#installBtn').classList.remove('hidden'); });
  $('#installBtn').onclick = function () { if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; $('#installBtn').classList.add('hidden'); } };
  function net() { var p = $('#netPill'); p.textContent = navigator.onLine ? 'online' : 'offline'; p.className = 'netpill ' + (navigator.onLine ? 'net-on' : 'net-off'); }
  window.addEventListener('online', net); window.addEventListener('offline', net); net();
  $('#appver').textContent = APP_NAME + ' · build ' + BUILD;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  renderLegend();
  if (S.draft) D = Object.assign(blankDraft(), S.draft); else newDraft(false);
  if (D.lineId && !LINE(D.lineId)) D.lineId = S.lines.length ? S.lines[0].id : null;
  if (D.lineId && !D.no && !D.id) D.no = nextNo(D.lineId);
  if (D.id) { $('#btn_cancel').classList.remove('hidden'); $('#btn_save').textContent = '💾 Update structure'; }
  $('#agentpill').textContent = '👤 ' + (S.agent.name || 'Set surveyor');
  renderAll(); showTab('capture'); startWatch();
  if (!S.agent.name) openGate(); else if (!S.lines.length) openLineModal(null);
}
idbOpen().then(function (d) { idb = d; if (!d) $('#storagewarn').style.display = 'block'; return restoreState(); }).then(init);
