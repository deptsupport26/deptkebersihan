/* ============================================================================
 * DEPARTEMEN KEBERSIHAN — FRONTEND WEB APP v4.2.0
 * Multi-Wilayah • Offline Queue • Inline SVG • Lazy-Load jsPDF • ES2017 Safe
 * ============================================================================ */

var APP_CONFIG = {
  API_URL: 'PASTE_URL_EXEC_BARU_ANDA_DI_SINI',
  VERSION: '4.2.0',
  TIMEOUT_MS: 14000,
  JSPDF_URL: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  AUTOTABLE_URL: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js'
};

var ROLE_LEVEL = { KRU: 1, PENGAWAS: 2, DEVELOPER: 4 };

var state = {
  session: null,
  activeWilayah: '',
  wilayahObj: null,
  stockPool: '',
  wilayahList: [],
  inventaris: [],
  personil: [],
  tugas: [],
  konfig: { LOW_STOCK_RATIO: '0.2' },
  lastSync: '',
  dashAll: null,
  dashShift: 'SEMUA',
  activePage: 'gudang',
  invTab: 'BAWAAN',
  invView: 'list',
  invCat: 'Semua',
  invOnlyDipinjam: false,
  invOnlyMenipis: false,
  invBox: 'SEMUA',
  invGudang: 'SEMUA',
  invQuery: '',
  tgsStatus: 'SEMUA',
  tgsZona: 'SEMUA',
  tgsShift: 'SEMUA',
  tgsQuery: '',
  prsZona: 'SEMUA',
  prsShift: 'SEMUA',
  prsQuery: '',
  pgwTab: 'kendala',
  logsData: { total: 0, offset: 0, limit: 35, logs: [], aksi: 'SEMUA', loaded: false },
  devTab: 'wilayah',
  devPins: [],
  devBugs: [],
  devBugFilter: 'SEMUA',
  devHealth: null,
  isFlushing: false,
  inFlightCount: 0,
  pdfLoaded: false,
  toastTimer: null,
  invSearchTimer: null,
  tgsSearchTimer: null,
  prsSearchTimer: null
};

/* ---------- INLINE SVG ICONS ---------- */
var ICONS = {
  refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>',
  bug: '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M19 10h-3M8 10H5M19 15h-3M8 15H5M10 3l2 3 2-3"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  check: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  drop: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
  spark: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mega: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  chev: '<polyline points="6 9 12 15 18 9"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'
};

function ico(name, cls) {
  return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24">' + (ICONS[name] || ICONS.box) + '</svg>';
}

function itemVisual(nama, kat) {
  var n = String(nama || '').toLowerCase();
  if (n.indexOf('sabun') > -1 || n.indexOf('soap') > -1 || n.indexOf('wipol') > -1 || n.indexOf('sos') > -1 || n.indexOf('sunlight') > -1 || n.indexOf('harpic') > -1 || n.indexOf('karbol') > -1 || n.indexOf('porstex') > -1 || n.indexOf('soklin') > -1 || n.indexOf('cling') > -1 || n.indexOf('stella') > -1 || n.indexOf('hit') > -1) {
    return '<div class="item-ico c-info">' + ico('drop') + '</div>';
  }
  if (n.indexOf('sampah') > -1 || n.indexOf('plastik') > -1 || n.indexOf('kresek') > -1 || n.indexOf('engkrak') > -1 || n.indexOf('pengki') > -1) {
    return '<div class="item-ico text-muted">' + ico('trash') + '</div>';
  }
  if (n.indexOf('sapu') > -1 || n.indexOf('pel') > -1 || n.indexOf('wiper') > -1 || n.indexOf('wipper') > -1 || n.indexOf('kanebo') > -1 || n.indexOf('lap') > -1 || n.indexOf('sikat') > -1 || n.indexOf('kemoceng') > -1 || n.indexOf('spons') > -1) {
    return '<div class="item-ico c-primary">' + ico('spark') + '</div>';
  }
  if (n.indexOf('kabel') > -1 || n.indexOf('amplas') > -1 || n.indexOf('scrap') > -1 || n.indexOf('safety') > -1) {
    return '<div class="item-ico c-warn">' + ico('wrench') + '</div>';
  }
  return '<div class="item-ico ' + (kat === 'Habis Pakai' ? 'c-purple' : 'c-ok') + '">' + ico('box') + '</div>';
}

/* ---------- SAFE HELPERS ---------- */
function esc(v) {
  if (v === null || v === undefined) return '';
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escJs(v) {
  if (v === null || v === undefined) return '';
  return String(v)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/[\r\n]+/g, ' ');
}

function safeGetJSON(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    if (!raw) return fallback;
    var parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch (e) {
    return fallback;
  }
}

function safeSetJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
}

function round2(n) { return Math.round(Number(n || 0) * 100) / 100; }
function fmtNum(n) { var v = round2(n); return String(v); }
function hasRole(minRole) { return state.session && (ROLE_LEVEL[state.session.role] || 0) >= (ROLE_LEVEL[minRole] || 99); }
function isMultiWilayah() { return state.wilayahList.length > 1 || (state.session && state.session.role === 'DEVELOPER'); }
function nowHHMM() {
  var d = new Date();
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
}
function genTxId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function isApiConfigured() { return APP_CONFIG.API_URL && APP_CONFIG.API_URL.indexOf('PASTE_URL_EXEC') === -1 && APP_CONFIG.API_URL.indexOf('http') === 0; }

function getActiveFeatures(wObj) {
  var w = wObj || state.wilayahObj;
  var raw = (w && w.Fitur_Aktif) ? String(w.Fitur_Aktif).trim() : '';
  if (!raw) return ['gudang', 'tugas', 'personil', 'laporan'];
  var arr = raw.toLowerCase().split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  return arr.length ? arr : ['gudang', 'tugas', 'personil', 'laporan'];
}

function isFeatureOn(feat, wObj) {
  return getActiveFeatures(wObj).indexOf(feat) !== -1;
}

function hasAnyPengawasModule() {
  return isFeatureOn('gudang') || isFeatureOn('tugas') || isFeatureOn('personil') || isFeatureOn('laporan');
}

function getShifts() {
  var raw = (state.wilayahObj && state.wilayahObj.Shift_Tersedia) ? String(state.wilayahObj.Shift_Tersedia) : 'Pagi, Siang, Sore, Full Day';
  var arr = raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var seen = {}, out = [];
  arr.forEach(function (s) {
    var k = s.toLowerCase();
    if (!seen[k]) { seen[k] = 1; out.push(s); }
  });
  return out.length ? out : ['Pagi', 'Siang', 'Sore', 'Full Day'];
}

function fillShiftSelect(selectId, currentVal) {
  var sel = document.getElementById(selectId);
  if (!sel) return;
  var list = getShifts().slice();
  if (currentVal && list.indexOf(currentVal) === -1) list.push(currentVal);
  sel.innerHTML = list.map(function (sh) {
    return '<option value="' + esc(sh) + '">' + esc(sh) + '</option>';
  }).join('');
  sel.value = (currentVal && list.indexOf(currentVal) !== -1) ? currentVal : list[0];
}

function getZonas() {
  var raw = state.wilayahObj && state.wilayahObj.Zona_Tersedia ? String(state.wilayahObj.Zona_Tersedia) : 'Zona Aula, Zona Toilet, Zona Lobi & Kaca, Zona Koridor & Luar';
  var arr = raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var set = {};
  var out = [];
  arr.forEach(function (z) { if (!set[z]) { set[z] = 1; out.push(z); } });
  state.tugas.forEach(function (t) { if (t.Zona_Area && !set[t.Zona_Area]) { set[t.Zona_Area] = 1; out.push(t.Zona_Area); } });
  return out;
}

function getUserDisplayName(sess) {
  var s = sess || state.session;
  if (!s) return '';
  var n = s.nama ? String(s.nama).trim() : '';
  return n || (s.label || '');
}

function getTimeGreeting() {
  var h = new Date().getHours();
  if (h >= 4 && h < 11) return 'Selamat pagi';
  if (h >= 11 && h < 15) return 'Selamat siang';
  if (h >= 15 && h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function getPengawasTabs() {
  var kendalaCnt = state.tugas.filter(function (t) { return t.Status === 'KENDALA'; }).length;
  var pinjamCnt = state.inventaris.filter(function (i) { return i.Sedang_Dipakai > 0; }).length;
  var tabs = [];
  if (isFeatureOn('tugas')) tabs.push(['kendala', 'Kendala (' + kendalaCnt + ')']);
  if (isFeatureOn('gudang')) tabs.push(['pinjam', 'Pinjaman (' + pinjamCnt + ')']);
  if (isFeatureOn('personil')) tabs.push(['personil', 'Personil (' + state.personil.length + ')']);
  if (isFeatureOn('tugas')) tabs.push(['shift', 'Shift & Zona']);
  if (isFeatureOn('gudang')) tabs.push(['log', 'Log Penuh']);
  if (isFeatureOn('laporan')) tabs.push(['laporan', 'Laporan']);
  return tabs;
}

function openPengawasTab(tab) {
  if (!hasRole('PENGAWAS') || !hasAnyPengawasModule()) return;
  var tabs = getPengawasTabs();
  var ids = tabs.map(function (x) { return x[0]; });
  state.pgwTab = ids.indexOf(tab) !== -1 ? tab : (ids[0] || 'kendala');
  switchPage('pengawas');
  if (state.pgwTab === 'log') loadLogs(0);
}

function roleLabel(r) {
  if (r === 'DEVELOPER') return 'Developer';
  if (r === 'PENGAWAS') return 'Pengawas';
  return 'Personil';
}

function roleBadgeClass(r) {
  if (r === 'DEVELOPER') return 'b-purple';
  if (r === 'PENGAWAS') return 'b-warn';
  return 'b-info';
}

/* ---------- UI FEEDBACK ---------- */
function setLoadingBar(delta) {
  state.inFlightCount = Math.max(0, state.inFlightCount + delta);
  var el = document.getElementById('topLoader');
  if (el) el.classList.toggle('active', state.inFlightCount > 0);
}

function showToast(msg, type) {
  var t = document.getElementById('toast');
  var m = document.getElementById('toastMsg');
  if (!t || !m) return;
  m.textContent = msg;
  t.className = 'toast show' + (type === 'err' ? ' toast-err' : (type === 'warn' ? ' toast-warn' : ''));
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3000);
}

function showTopAlert(msg) {
  document.getElementById('topAlertMsg').textContent = msg;
  document.getElementById('topAlert').classList.remove('hidden');
}

function hideTopAlert() {
  document.getElementById('topAlert').classList.add('hidden');
}

function updateSyncUI() {
  var dot = document.getElementById('syncDot');
  var txt = document.getElementById('syncText');
  var qBtn = document.getElementById('queueBtn');
  var q = getQueue(state.activeWilayah);
  var online = navigator.onLine !== false;

  if (qBtn) {
    if (q.length > 0) {
      qBtn.textContent = (state.isFlushing ? 'Mengirim ' : 'Antrean: ') + q.length;
      qBtn.classList.remove('hidden');
    } else {
      qBtn.classList.add('hidden');
    }
  }
  if (!dot || !txt) return;
  if (!online) {
    dot.className = 'sync-dot offline';
    txt.textContent = 'Offline' + (state.lastSync ? ' • ' + state.lastSync : '');
  } else if (q.length > 0) {
    dot.className = 'sync-dot queue';
    txt.textContent = q.length + ' menunggu';
  } else {
    dot.className = 'sync-dot';
    txt.textContent = state.lastSync ? 'Sinkron ' + state.lastSync : 'Online';
  }
}

/* ---------- THEME & HEADER ICONS ---------- */
function hydrateStaticIcons() {
  document.getElementById('btnRefresh').innerHTML = ico('refresh');
  document.getElementById('btnBug').innerHTML = ico('bug');
  document.getElementById('btnGuide').innerHTML = ico('help');
  document.getElementById('btnLogout').innerHTML = ico('logout');
  document.getElementById('btnViewList').innerHTML = ico('list');
  document.getElementById('btnViewGrid').innerHTML = ico('grid');
  syncThemeIcon();
}

function syncThemeIcon() {
  var isDark = document.documentElement.classList.contains('dark');
  var btn = document.getElementById('btnTheme');
  if (btn) btn.innerHTML = ico(isDark ? 'sun' : 'moon');
}

function toggleDarkMode() {
  var isDark = document.documentElement.classList.toggle('dark');
  try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {}
  syncThemeIcon();
}

/* ---------- NETWORK LAYER (POST + TIMEOUT) ---------- */
function apiCall(payload) {
  if (!isApiConfigured()) {
    return Promise.reject({ isConfig: true, message: 'APP_CONFIG.API_URL di js/app.js belum diisi URL /exec.' });
  }
  var bodyObj = Object.assign({}, payload);
  if (state.session && state.session.token && bodyObj.action !== 'login') {
    bodyObj.token = state.session.token;
  }

  var opts = {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(bodyObj)
  };

  var controller = null;
  var timer = null;
  if (typeof AbortController !== 'undefined') {
    controller = new AbortController();
    opts.signal = controller.signal;
    timer = setTimeout(function () { controller.abort(); }, APP_CONFIG.TIMEOUT_MS);
  }

  setLoadingBar(1);
  return fetch(APP_CONFIG.API_URL, opts)
    .then(function (res) {
      if (!res.ok) throw { isNetwork: true, message: 'HTTP ' + res.status };
      return res.text();
    })
    .then(function (txt) {
      var json;
      try { json = JSON.parse(txt); } catch (e) { throw { message: 'Respon server bukan JSON valid. Pastikan deploy Apps Script akses = Anyone.' }; }
      if (json.status === 'error') {
        if (json.code === 'UNAUTHORIZED') {
          forceLogout('Sesi habis atau diputus. Silakan masuk ulang.');
        } else if (json.code === 'MAINTENANCE') {
          showTopAlert(json.message);
        }
        throw { code: json.code || 'API_ERROR', message: json.message || 'Terjadi kesalahan server.' };
      }
      return json;
    })
    .catch(function (err) {
      if (err && (err.name === 'AbortError' || err instanceof TypeError)) {
        throw { isNetwork: true, message: 'Koneksi lambat atau terputus (timeout).' };
      }
      throw err;
    })
    .then(
      function (val) { if (timer) clearTimeout(timer); setLoadingBar(-1); return val; },
      function (err) { if (timer) clearTimeout(timer); setLoadingBar(-1); throw err; }
    );
}

/* ---------- OFFLINE QUEUE (FIFO PER WILAYAH) ---------- */
function queueKey(wId) { return 'pendingQueue_' + (wId || state.activeWilayah || 'DEFAULT'); }
function getQueue(wId) { return safeGetJSON(queueKey(wId), []); }
function saveQueue(wId, list) { safeSetJSON(queueKey(wId), list); updateSyncUI(); }

function enqueueTx(wId, payload) {
  var q = getQueue(wId);
  if (!payload.client_tx_id) payload.client_tx_id = genTxId();
  q.push({ queued_at: Date.now(), payload: payload });
  saveQueue(wId, q);
}

function flushQueue(notify) {
  var wId = state.activeWilayah;
  if (!wId || !state.session || state.isFlushing || navigator.onLine === false) {
    updateSyncUI();
    return Promise.resolve(false);
  }
  var q = getQueue(wId);
  if (!q.length) {
    updateSyncUI();
    return Promise.resolve(true);
  }

  state.isFlushing = true;
  updateSyncUI();
  var sent = 0;

  function next() {
    var curQ = getQueue(wId);
    if (!curQ.length) {
      state.isFlushing = false;
      updateSyncUI();
      if (sent > 0) {
        if (notify) showToast('Semua ' + sent + ' antrean berhasil disinkronkan.');
        loadBundle(true, false);
      }
      return Promise.resolve(true);
    }
    var head = curQ[0];
    return apiCall(head.payload).then(function (res) {
      var latest = getQueue(wId);
      latest.shift();
      saveQueue(wId, latest);
      sent++;
      if (res.data && res.data.item) patchLocalItem(res.data.item);
      if (res.data && res.data.tugas) patchLocalTugas(res.data.tugas);
      return next();
    }).catch(function (err) {
      state.isFlushing = false;
      updateSyncUI();
      if (err && err.isNetwork) {
        if (notify) showToast('Masih offline. Antrean tetap aman tersimpan.', 'warn');
        return false;
      }
      // Server logic error (mis. melebihi stok) — buang item bermasalah agar antrean tidak macet
      if (err && err.code !== 'UNAUTHORIZED' && err.code !== 'SERVER_BUSY' && err.code !== 'MAINTENANCE') {
        var latest = getQueue(wId);
        latest.shift();
        saveQueue(wId, latest);
        showTopAlert('1 transaksi offline ditolak server: ' + (err.message || 'tidak valid'));
        loadBundle(true, false);
        return next();
      }
      return false;
    });
  }

  return next();
}

/* ---------- BOOT & AUTH ---------- */
document.addEventListener('DOMContentLoaded', function () {
  hydrateStaticIcons();
  setupModalDirtyTracking();
  setupSwipeDelegation();
  setupPullToRefresh();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  }

  window.addEventListener('online', function () {
    updateSyncUI();
    showToast('Koneksi kembali online.');
    flushQueue(true);
  });
  window.addEventListener('offline', function () {
    updateSyncUI();
    showToast('Mode offline aktif. Aksi tetap dicatat ke antrean.', 'warn');
  });

  // Read optional URL parameters (?w=JA-01&box=Box%201)
  try {
    var sp = new URLSearchParams(window.location.search);
    var qW = sp.get('w');
    var qBox = sp.get('box');
    if (qW) state._urlWilayah = qW.trim().toUpperCase();
    if (qBox) state._urlBox = qBox.trim();
  } catch (e) {}

  var saved = safeGetJSON('app_session_v4', null);
  if (saved && saved.token && saved.exp && Date.now() < Number(saved.exp)) {
    if (saved.role === 'ADMIN_WILAYAH') saved.role = 'PENGAWAS';
    startSession(saved);
  } else {
    showLoginScreen();
  }
});

function showLoginScreen(errMsg) {
  document.getElementById('appShell').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
  document.getElementById('apiSetupWarn').classList.toggle('hidden', isApiConfigured());
  var errEl = document.getElementById('loginErr');
  if (errMsg) {
    errEl.textContent = errMsg;
    errEl.classList.remove('hidden');
  } else {
    errEl.classList.add('hidden');
  }
  var inp = document.getElementById('loginPin');
  inp.value = '';
  setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
}

function handleLoginSubmit(ev) {
  ev.preventDefault();
  var pin = document.getElementById('loginPin').value.trim();
  if (!pin) return;
  var btn = document.getElementById('loginBtn');
  var errEl = document.getElementById('loginErr');
  errEl.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Memeriksa...';

  apiCall({ action: 'login', pin: pin }).then(function (res) {
    var d = res.data;
    safeSetJSON('app_session_v4', d);
    hideTopAlert();
    startSession(d);
    showToast('Hai, ' + getUserDisplayName(d) + '!');
  }).catch(function (err) {
    errEl.textContent = (err && err.message) ? err.message : 'Gagal masuk.';
    errEl.classList.remove('hidden');
  }).then(function () {
    btn.disabled = false;
    btn.textContent = 'Buka Akses';
  });
}

function handleLogout() {
  if (!confirm('Keluar dari akun ' + getUserDisplayName(state.session) + '?')) return;
  forceLogout('');
}

function forceLogout(msg) {
  state.session = null;
  state.dashAll = null;
  try { localStorage.removeItem('app_session_v4'); } catch (e) {}
  closeAllModals(true);
  showLoginScreen(msg);
}

function startSession(sess) {
  state.session = sess;
  state.wilayahList = Array.isArray(sess.wilayah_list) ? sess.wilayah_list : [];

  var lastW = '';
  try { lastW = localStorage.getItem('last_wilayah_v4') || ''; } catch (e) {}
  var pick = '';
  var ids = state.wilayahList.map(function (w) { return String(w.ID_Wilayah).toUpperCase(); });
  if (state._urlWilayah && ids.indexOf(state._urlWilayah) > -1) pick = state._urlWilayah;
  else if (lastW && ids.indexOf(lastW) > -1) pick = lastW;
  else if (sess.default_wilayah && ids.indexOf(sess.default_wilayah) > -1) pick = sess.default_wilayah;
  else if (ids.length) pick = ids[0];

  state.activeWilayah = pick;
  state.activePage = (state._urlBox) ? 'gudang' : 'dashboard';

  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');

  renderHeaderMeta();
  renderBottomNav();
  loadBundle(false, false);
  if (hasRole('PENGAWAS') && isMultiWilayah()) loadDashboardAll();
}

function renderHeaderMeta() {
  var wObj = state.wilayahObj;
  var title = 'Dept. Kebersihan';
  var acaraTxt = wObj ? (wObj.Nama_Acara || 'Pertemuan Wilayah') : 'Multi-Wilayah v4.1';
  var tglTxt = (wObj && wObj.Tanggal_Acara) ? String(wObj.Tanggal_Acara).trim() : '';
  var sub = (tglTxt && acaraTxt.indexOf(tglTxt) === -1) ? (acaraTxt + ' • ' + tglTxt) : acaraTxt;
  document.getElementById('headerTitle').textContent = title;
  document.getElementById('headerSub').textContent = sub;

  var badge = document.getElementById('roleBadge');
  badge.className = 'badge ' + roleBadgeClass(state.session.role);
  var firstNm = (state.session.nama && String(state.session.nama).trim()) ? String(state.session.nama).trim().split(' ')[0] : '';
  badge.textContent = roleLabel(state.session.role) + (firstNm ? ' · ' + firstNm : '');

  var slot = document.getElementById('wilayahSlot');
  if (state.wilayahList.length > 1) {
    var opts = state.wilayahList.map(function (w) {
      var id = String(w.ID_Wilayah).toUpperCase();
      var tag = (w.Status_Wilayah && w.Status_Wilayah !== 'AKTIF') ? ' [' + w.Status_Wilayah + ']' : '';
      return '<option value="' + esc(id) + '"' + (id === state.activeWilayah ? ' selected' : '') + '>' + esc(id + ' — ' + w.Nama_Wilayah + tag) + '</option>';
    }).join('');
    slot.innerHTML = '<select class="wilayah-select" aria-label="Pilih Wilayah" onchange="changeWilayah(this.value)">' + opts + '</select>';
  } else if (state.wilayahList.length === 1) {
    var w0 = state.wilayahList[0];
    slot.innerHTML = '<span class="wilayah-pill">' + esc(w0.ID_Wilayah + ' — ' + w0.Nama_Wilayah) + '</span>';
  } else {
    slot.innerHTML = '<span class="wilayah-pill">Belum ada wilayah</span>';
  }

  // Announcement banners
  var aw = document.getElementById('announceWrap');
  var msgs = [];
  if (state.konfig.PENGUMUMAN_GLOBAL) msgs.push(state.konfig.PENGUMUMAN_GLOBAL);
  if (state.konfig.PENGUMUMAN_WILAYAH) msgs.push('[' + state.activeWilayah + '] ' + state.konfig.PENGUMUMAN_WILAYAH);
  if (state.konfig.MAINTENANCE_MODE === 'ON' && state.session.role === 'DEVELOPER') {
    msgs.unshift('MODE MAINTENANCE AKTIF — hanya Developer yang bisa mengakses aplikasi.');
  }
  if (msgs.length) {
    aw.innerHTML = '<div class="announce">' + ico('mega', 'ico-sm') + '<div>' + msgs.map(esc).join('<br>') + '</div></div>';
    aw.classList.remove('hidden');
  } else {
    aw.classList.add('hidden');
  }

  // Update datalist zona
  var dl = document.getElementById('zonaDatalist');
  dl.innerHTML = getZonas().map(function (z) { return '<option value="' + esc(z) + '">'; }).join('');
  updateSyncUI();
}

function changeWilayah(newId) {
  if (!newId || newId === state.activeWilayah) return;
  state.activeWilayah = newId;
  try { localStorage.setItem('last_wilayah_v4', newId); } catch (e) {}
  state.invBox = 'SEMUA';
  state.invGudang = 'SEMUA';
  state.dashShift = 'SEMUA';
  state.tgsZona = 'SEMUA';
  state.tgsShift = 'SEMUA';
  state.prsZona = 'SEMUA';
  state.prsShift = 'SEMUA';
  state.logsData = { total: 0, offset: 0, limit: 35, logs: [], aksi: 'SEMUA', loaded: false };
  loadBundle(false, false);
}

/* ---------- BOTTOM NAV & PAGE ROUTING ---------- */
function getNavSpec() {
  var r = state.session.role;
  var kendalaCnt = isFeatureOn('tugas') ? state.tugas.filter(function (t) { return t.Status === 'KENDALA'; }).length : 0;
  var bugCnt = state.devBugs.filter(function (b) { return b.Status === 'BARU'; }).length;
  var items = [{ id: 'dashboard', label: 'Beranda', icon: 'home', badge: (r !== 'KRU' ? kendalaCnt : 0) }];
  if (isFeatureOn('gudang')) items.push({ id: 'gudang', label: 'Gudang', icon: 'box' });
  if (isFeatureOn('tugas')) items.push({ id: 'tugas', label: 'Tugas', icon: 'check', badge: (r === 'KRU' ? kendalaCnt : 0) });
  if (r !== 'DEVELOPER' && isFeatureOn('personil')) items.push({ id: 'personil', label: 'Personil', icon: 'users' });
  if (r !== 'KRU' && hasAnyPengawasModule()) items.push({ id: 'pengawas', label: 'Pengawas', icon: 'shield' });
  if (r === 'DEVELOPER') items.push({ id: 'dev', label: 'Dev Panel', icon: 'wrench', badge: bugCnt });
  return items;
}

function renderBottomNav() {
  var items = getNavSpec();
  var html = items.map(function (it) {
    var b = it.badge > 0 ? '<span class="nav-badge">' + (it.badge > 9 ? '9+' : it.badge) + '</span>' : '';
    return '<button type="button" class="nav-item' + (state.activePage === it.id ? ' active' : '') + '" onclick="switchPage(\'' + it.id + '\')">' + b + ico(it.icon) + '<span>' + esc(it.label) + '</span></button>';
  }).join('');
  document.getElementById('bottomNavInner').innerHTML = html;
}

function switchPage(page) {
  if (page === 'dev' && state.session.role !== 'DEVELOPER') page = 'dashboard';
  if (page === 'pengawas' && (!hasRole('PENGAWAS') || !hasAnyPengawasModule())) page = 'dashboard';
  if (page === 'gudang' && !isFeatureOn('gudang')) page = 'dashboard';
  if (page === 'tugas' && !isFeatureOn('tugas')) page = 'dashboard';
  if (page === 'personil' && !isFeatureOn('personil')) page = 'dashboard';
  state.activePage = page;
  var pages = ['dashboard', 'gudang', 'tugas', 'personil', 'pengawas', 'dev'];
  pages.forEach(function (p) {
    var el = document.getElementById('page' + p.charAt(0).toUpperCase() + p.slice(1));
    if (el) el.classList.toggle('hidden', p !== page);
  });
  renderBottomNav();
  renderActivePage();
  window.scrollTo(0, 0);

  if (page === 'dashboard' && hasRole('PENGAWAS') && isMultiWilayah() && !state.dashAll) loadDashboardAll();
  if (page === 'pengawas' && state.pgwTab === 'log' && isFeatureOn('gudang') && !state.logsData.loaded) loadLogs(0);
  if (page === 'dev') loadDevTabData(state.devTab);
}

function renderActivePage() {
  renderBottomNav();
  if (state.activePage === 'dashboard') renderDashboard();
  else if (state.activePage === 'gudang') renderGudang();
  else if (state.activePage === 'tugas') renderTugas();
  else if (state.activePage === 'personil') renderPersonil('pagePersonil');
  else if (state.activePage === 'pengawas') renderPengawas();
  else if (state.activePage === 'dev') renderDev();
}

/* ---------- DATA LOADING (STALE-WHILE-REVALIDATE PER WILAYAH) ---------- */
function bundleCacheKey(wId) { return 'cache_bundle_v4_' + wId; }

function applyBundle(d) {
  state.wilayahObj = d.wilayah || null;
  state.stockPool = d.stock_pool || state.activeWilayah;
  if (Array.isArray(d.wilayah_list) && d.wilayah_list.length) {
    state.wilayahList = d.wilayah_list;
    if (state.session) {
      state.session.wilayah_list = d.wilayah_list;
      safeSetJSON('app_session_v4', state.session);
    }
  }
  state.inventaris = Array.isArray(d.inventaris) ? d.inventaris : [];
  state.personil = Array.isArray(d.personil) ? d.personil : [];
  state.tugas = Array.isArray(d.tugas) ? d.tugas : [];
  state.konfig = d.konfig || { LOW_STOCK_RATIO: '0.2' };

  if (state._urlBox) {
    state.invBox = state._urlBox;
    state._urlBox = '';
  }

  populateInvDropdowns();
  renderHeaderMeta();
  document.getElementById('globalLoading').classList.add('hidden');
  document.getElementById('globalError').classList.add('hidden');
  switchPage(state.activePage);
}

function saveCurrentBundleCache() {
  if (!state.activeWilayah) return;
  safeSetJSON(bundleCacheKey(state.activeWilayah), {
    saved_at: state.lastSync || nowHHMM(),
    data: {
      wilayah: state.wilayahObj,
      stock_pool: state.stockPool,
      wilayah_list: state.wilayahList,
      inventaris: state.inventaris,
      personil: state.personil,
      tugas: state.tugas,
      konfig: state.konfig
    }
  });
}

function loadBundle(force, showDoneToast) {
  var wId = state.activeWilayah;
  var cached = wId ? safeGetJSON(bundleCacheKey(wId), null) : null;
  var loadEl = document.getElementById('globalLoading');
  var errEl = document.getElementById('globalError');

  if (cached && cached.data && !force) {
    state.lastSync = cached.saved_at || '';
    applyBundle(cached.data);
  } else if (!cached) {
    errEl.classList.add('hidden');
    loadEl.classList.remove('hidden');
    ['dashboard', 'gudang', 'tugas', 'personil', 'pengawas', 'dev'].forEach(function (p) {
      document.getElementById('page' + p.charAt(0).toUpperCase() + p.slice(1)).classList.add('hidden');
    });
  }

  // Jangan timpa optimistik lokal jika masih ada antrean offline menunggu
  if (getQueue(wId).length > 0 && !force) {
    flushQueue(false);
    return;
  }

  apiCall({ action: 'get_bundle', wilayah_id: wId, force: !!force }).then(function (res) {
    state.lastSync = nowHHMM();
    safeSetJSON(bundleCacheKey(wId), { saved_at: state.lastSync, data: res.data });
    applyBundle(res.data);
    if (showDoneToast) showToast('Data ' + (wId || '') + ' diperbarui.');
  }).catch(function (err) {
    if (err && err.code === 'UNAUTHORIZED') return;
    loadEl.classList.add('hidden');
    if (!cached) {
      document.getElementById('globalErrorMsg').textContent = (err && err.message) ? err.message : 'Gagal terhubung.';
      errEl.classList.remove('hidden');
    } else if (showDoneToast) {
      showToast('Gagal sinkron: ' + (err.message || 'offline'), 'warn');
    }
    updateSyncUI();
  });
}

function loadDashboardAll() {
  apiCall({ action: 'get_dashboard_all' }).then(function (res) {
    state.dashAll = res.data;
    if (state.activePage === 'dashboard') renderDashboard();
  }).catch(function () {});
}

function refreshCurrentData(showDone) {
  var q = getQueue(state.activeWilayah);
  if (q.length > 0 && navigator.onLine !== false) {
    flushQueue(true);
    return;
  }
  loadBundle(true, showDone);
  if (hasRole('PENGAWAS') && isMultiWilayah()) loadDashboardAll();
  if (state.activePage === 'pengawas' && state.pgwTab === 'log') loadLogs(0);
  if (state.activePage === 'dev') loadDevTabData(state.devTab);
}

/* ---------- PATCH HELPERS (1x ROUND-TRIP) ---------- */
function patchLocalItem(item) {
  if (!item || !item.ID_Barang) return;
  var idx = state.inventaris.findIndex(function (x) { return x.ID_Barang === item.ID_Barang; });
  if (idx > -1) state.inventaris[idx] = item;
  else state.inventaris.push(item);
  saveCurrentBundleCache();
  populateInvDropdowns();
  renderActivePage();
}

function patchLocalTugas(tgs) {
  if (!tgs || !tgs.ID_Tugas) return;
  var idx = state.tugas.findIndex(function (x) { return x.ID_Tugas === tgs.ID_Tugas; });
  if (idx > -1) state.tugas[idx] = tgs;
  else state.tugas.push(tgs);
  saveCurrentBundleCache();
  renderActivePage();
}

function patchLocalPersonil(prs) {
  if (!prs || !prs.ID_Personil) return;
  var idx = state.personil.findIndex(function (x) { return x.ID_Personil === prs.ID_Personil; });
  if (idx > -1) state.personil[idx] = prs;
  else state.personil.push(prs);
  saveCurrentBundleCache();
  renderActivePage();
}

function isLowStock(it) {
  var ratio = Number(state.konfig.LOW_STOCK_RATIO || 0.2);
  return it.Dibawa_Ke_Gedung === 'YA' && (it.Sisa_Stok <= 0 || (it.Total_Stok > 0 && (it.Sisa_Stok / it.Total_Stok) <= ratio));
}

/* ============================================================================
 * PAGE 1: DASHBOARD PROGRESS PEKERJAAN (PURE CSS, ZERO CHART.JS)
 * ============================================================================ */
function setDashShift(sh) {
  state.dashShift = sh;
  renderDashboard();
}

function drillToZona(zona) {
  state.tgsZona = zona;
  state.tgsStatus = 'SEMUA';
  switchPage('tugas');
}

function buildGudangSummaryBlock(bawaCnt, dipinjamList, lowList) {
  var out = [];
  out.push('<div class="sec-head" style="margin-bottom:8px;"><div><h3 style="font-size:15px;font-weight:800;">Ringkasan Gudang</h3><div class="sec-sub">Modul tugas sedang dinonaktifkan untuk wilayah ini</div></div>');
  if (isFeatureOn('laporan') && hasRole('PENGAWAS')) {
    out.push('<button type="button" class="btn btn-secondary btn-sm" onclick="copyWhatsAppRecap()">' + ico('copy', 'ico-sm') + ' Rekap WA</button>');
  }
  out.push('</div>');
  out.push('<div class="kpi-grid kpi-grid-3">');
  out.push('<div class="kpi"><div class="kpi-lbl">Dibawa / Master</div><div class="kpi-val c-primary">' + bawaCnt + '/' + state.inventaris.length + '</div></div>');
  out.push('<div class="kpi"><div class="kpi-lbl">Dipinjam</div><div class="kpi-val ' + (dipinjamList.length ? 'c-warn' : 'c-ok') + '">' + dipinjamList.length + '</div></div>');
  out.push('<div class="kpi"><div class="kpi-lbl">Menipis / 0</div><div class="kpi-val ' + (lowList.length ? 'c-danger' : 'c-ok') + '">' + lowList.length + '</div></div>');
  out.push('</div>');
  if (dipinjamList.length || lowList.length) {
    out.push('<div class="card mb-2">');
    if (dipinjamList.length) {
      out.push('<div class="label c-info">Sedang Dipinjam (' + dipinjamList.length + ')</div><div class="chips mb-2">');
      dipinjamList.slice(0, 12).forEach(function (i) {
        out.push('<button type="button" class="badge b-info" onclick="openPinjamModal(\'' + esc(i.ID_Barang) + '\',-1)">' + esc(i.Nama_Barang) + ': ' + fmtNum(i.Sedang_Dipakai) + '</button>');
      });
      out.push('</div>');
    }
    if (lowList.length) {
      out.push('<div class="label c-warn">Stok Habis / Menipis (' + lowList.length + ')</div><div class="chips">');
      lowList.slice(0, 15).forEach(function (i) {
        out.push('<span class="badge ' + (i.Sisa_Stok <= 0 ? 'b-danger' : 'b-warn') + '">' + esc(i.Nama_Barang) + ': ' + fmtNum(i.Sisa_Stok) + ' ' + esc(i.Satuan) + '</span>');
      });
      out.push('</div>');
    }
    out.push('</div>');
  }
  return out.join('');
}

function buildMultiWilayahCard() {
  if (!isMultiWilayah() || !state.dashAll || !Array.isArray(state.dashAll.wilayah_summary)) return '';
  var out = ['<div class="card mb-2"><div class="row-between mb-2"><h3 style="font-size:14px;font-weight:800;">Perbandingan Semua Wilayah</h3><span class="text-muted">' + state.dashAll.total_unique_items + ' barang unik</span></div>'];
  state.dashAll.wilayah_summary.forEach(function (w) {
    var activeTag = w.ID_Wilayah === state.activeWilayah ? ' <span class="badge b-info">Aktif</span>' : '';
    var stTag = w.Status_Wilayah !== 'AKTIF' ? ' <span class="badge b-muted">' + esc(w.Status_Wilayah) + '</span>' : '';
    var hasT = w.has_tugas !== false;
    var kTag = (hasT && w.kendala > 0) ? ' <span class="badge b-danger">' + w.kendala + ' kendala</span>' : '';
    var offTag = !hasT ? ' <span class="badge b-muted">Tugas nonaktif</span>' : '';
    var fCls = w.kendala > 0 ? 'danger' : (w.avg_progress >= 100 && w.total_tugas > 0 ? 'ok' : '');
    out.push('<div class="prog-item clickable" onclick="changeWilayah(\'' + esc(w.ID_Wilayah) + '\')">');
    out.push('<div class="prog-top"><span>' + esc(w.ID_Wilayah) + ' — ' + esc(w.Nama_Wilayah) + activeTag + stTag + kTag + offTag + '</span><span class="prog-meta">' + (hasT ? (w.avg_progress + '%') : '&mdash;') + '</span></div>');
    var metaParts = [];
    if (hasT) metaParts.push('Tugas: ' + w.selesai + '/' + w.total_tugas);
    if (isFeatureOn('personil', w)) metaParts.push('Personil: ' + w.personil_aktif);
    if (w.has_gudang !== false) metaParts.push('Barang (' + esc(w.Stok_Pool) + '): ' + w.total_barang + ' (dipinjam ' + w.dipinjam + ')');
    out.push('<div class="text-muted" style="margin-bottom:5px;font-size:11px;">' + metaParts.join(' &bull; ') + '</div>');
    if (hasT) out.push('<div class="prog-track"><div class="prog-fill ' + fCls + '" style="width:' + w.avg_progress + '%"></div></div>');
    out.push('</div>');
  });
  out.push('</div>');
  return out.join('');
}

function renderDashboard() {
  var el = document.getElementById('pageDashboard');
  var isPgw = hasRole('PENGAWAS');
  var isDev = state.session && state.session.role === 'DEVELOPER';
  var fGud = isFeatureOn('gudang'), fTgs = isFeatureOn('tugas'), fPrs = isFeatureOn('personil'), fLap = isFeatureOn('laporan');
  var displayName = getUserDisplayName();
  var aksesLabel = (state.session && state.session.nama && state.session.label && state.session.nama !== state.session.label)
    ? esc(state.session.label) + ' &bull; '
    : '';
  var wilText = state.activeWilayah + (state.wilayahObj ? ' — ' + state.wilayahObj.Nama_Wilayah : '');

  var bawaCnt = 0, dipinjamList = [], lowList = [];
  state.inventaris.forEach(function (i) {
    if (i.Dibawa_Ke_Gedung === 'YA') bawaCnt++;
    if (i.Sedang_Dipakai > 0) dipinjamList.push(i);
    if (isLowStock(i)) lowList.push(i);
  });
  var activePrs = state.personil.filter(function (p) { return p.Status_Aktif === 'AKTIF'; });
  var allDone = 0, kendalaList = [];
  state.tugas.forEach(function (t) {
    if (t.Status === 'SELESAI') allDone++;
    if (t.Status === 'KENDALA') kendalaList.push(t);
  });
  var bugBaru = state.devBugs.filter(function (b) { return b.Status === 'BARU'; }).length;

  var heroStats = [];
  if (fGud) heroStats.push(bawaCnt + ' barang dibawa' + (dipinjamList.length ? ' (' + dipinjamList.length + ' dipinjam)' : ''));
  if (fTgs) heroStats.push(allDone + '/' + state.tugas.length + ' tugas selesai');
  if (!heroStats.length && fPrs) heroStats.push(activePrs.length + ' personil aktif');

  var out = [];
  out.push('<div class="hero-card">');
  out.push('<div class="hero-top"><span class="hero-pill">' + esc(getTimeGreeting()) + '</span><span class="hero-pill">' + esc(roleLabel(state.session.role)) + '</span></div>');
  out.push('<h2 class="hero-title">Hai, ' + esc(displayName) + '!</h2>');
  out.push('<p class="hero-sub">' + aksesLabel + esc(wilText) + (heroStats.length ? '<br>' + heroStats.join(' &bull; ') : '') + '</p>');
  out.push('</div>');

  // Menu Cepat adaptif sesuai fitur wilayah & peran
  var tiles = [];
  if (fGud) tiles.push('<button type="button" class="nav-tile" onclick="switchPage(\'gudang\')"><span class="tile-ico b-ok">' + ico('box') + '</span><span class="tile-title">Gudang</span><span class="tile-sub">' + bawaCnt + ' dibawa' + (dipinjamList.length ? ' &bull; ' + dipinjamList.length + ' dipinjam' : ' &bull; ' + state.inventaris.length + ' master') + '</span></button>');
  if (fTgs) tiles.push('<button type="button" class="nav-tile" onclick="switchPage(\'tugas\')">' + (kendalaList.length ? '<span class="tile-badge">' + kendalaList.length + '</span>' : '') + '<span class="tile-ico b-info">' + ico('check') + '</span><span class="tile-title">Tugas</span><span class="tile-sub">' + allDone + '/' + state.tugas.length + ' selesai</span></button>');
  if (fPrs) tiles.push('<button type="button" class="nav-tile" onclick="switchPage(\'personil\')"><span class="tile-ico b-purple">' + ico('users') + '</span><span class="tile-title">Personil</span><span class="tile-sub">' + activePrs.length + ' orang aktif</span></button>');
  if (isPgw && hasAnyPengawasModule()) {
    var pgwSub = [];
    if (fTgs) pgwSub.push(kendalaList.length + ' kendala');
    if (fGud) pgwSub.push(dipinjamList.length + ' pinjam');
    tiles.push('<button type="button" class="nav-tile" onclick="openPengawasTab(\'' + (fTgs ? 'kendala' : 'pinjam') + '\')">' + (fTgs && kendalaList.length ? '<span class="tile-badge">' + kendalaList.length + '</span>' : '') + '<span class="tile-ico b-warn">' + ico('shield') + '</span><span class="tile-title">Pengawas</span><span class="tile-sub">' + (pgwSub.join(' &bull; ') || 'Monitoring wilayah') + '</span></button>');
  }
  if (isPgw && fTgs) {
    tiles.push('<button type="button" class="nav-tile" onclick="openPengawasTab(\'shift\')"><span class="tile-ico b-ok">' + ico('list') + '</span><span class="tile-title">Atur Shift</span><span class="tile-sub">' + getShifts().length + ' shift &bull; ' + getZonas().length + ' zona</span></button>');
  }
  if (isPgw && fLap) {
    tiles.push('<button type="button" class="nav-tile" onclick="openPengawasTab(\'laporan\')"><span class="tile-ico b-info">' + ico('file') + '</span><span class="tile-title">Laporan &amp; WA</span><span class="tile-sub">PDF &amp; rekap cepat</span></button>');
  }
  if (isDev) {
    tiles.push('<button type="button" class="nav-tile" onclick="switchPage(\'dev\')">' + (bugBaru ? '<span class="tile-badge">' + bugBaru + '</span>' : '') + '<span class="tile-ico b-purple">' + ico('wrench') + '</span><span class="tile-title">Dev Panel</span><span class="tile-sub">' + state.wilayahList.length + ' wilayah &amp; akses</span></button>');
  }
  tiles.push('<button type="button" class="nav-tile" onclick="openBugModal()"><span class="tile-ico b-danger">' + ico('bug') + '</span><span class="tile-title">Lapor Bug</span><span class="tile-sub">Kirim ke Developer</span></button>');
  tiles.push('<a href="panduan.html" class="nav-tile"><span class="tile-ico b-muted">' + ico('help') + '</span><span class="tile-title">Panduan</span><span class="tile-sub">Cara penggunaan</span></a>');

  out.push('<div class="quick-sec-lbl">Menu Cepat</div>');
  out.push('<div class="nav-grid' + (tiles.length >= 7 ? ' cols-4' : '') + '">' + tiles.join('') + '</div>');

  // Jika modul Tugas dimatikan untuk wilayah aktif
  if (!fTgs) {
    if (fGud) out.push(buildGudangSummaryBlock(bawaCnt, dipinjamList, lowList));
    if (isPgw) out.push(buildMultiWilayahCard());
    el.innerHTML = out.join('');
    return;
  }

  // Tampilan ringkas untuk Personil (KRU)
  if (!isPgw) {
    out.push('<div class="kpi-grid' + (fGud ? ' kpi-grid-3' : '') + '">');
    if (fGud) {
      out.push('<div class="kpi"><div class="kpi-lbl">Barang Dibawa</div><div class="kpi-val c-primary">' + bawaCnt + '</div></div>');
      out.push('<div class="kpi"><div class="kpi-lbl">Dipinjam</div><div class="kpi-val ' + (dipinjamList.length ? 'c-warn' : 'c-ok') + '">' + dipinjamList.length + '</div></div>');
    }
    out.push('<div class="kpi"><div class="kpi-lbl">Tugas Selesai</div><div class="kpi-val c-ok">' + allDone + '/' + state.tugas.length + '</div></div>');
    out.push('</div>');

    var openTasks = state.tugas.filter(function (t) { return t.Status !== 'SELESAI'; });
    out.push('<div class="card"><div class="row-between mb-2"><h3 style="font-size:14px;font-weight:800;">Tugas Belum Selesai (' + openTasks.length + ')</h3><button type="button" class="btn btn-sm btn-secondary" onclick="switchPage(\'tugas\')">Lihat Semua</button></div>');
    if (!openTasks.length) {
      out.push('<p class="text-muted">Belum ada tugas tertunda. Bagus sekali!</p>');
    } else {
      openTasks.slice(0, 5).forEach(function (t) {
        var bCls = t.Status === 'KENDALA' ? 'b-danger' : (t.Status === 'BERJALAN' ? 'b-info' : 'b-muted');
        out.push('<div class="prog-item clickable" onclick="switchPage(\'tugas\')"><div class="prog-top"><span>' + esc(t.Area_Tugas) + '</span><span class="badge ' + bCls + '">' + esc(t.Status) + ' ' + t.Progress_Persen + '%</span></div><div class="text-muted" style="font-size:11.5px;">PJ: ' + esc(t.Nama_Kru) + (t.Zona_Area ? ' &bull; ' + esc(t.Zona_Area) : '') + ' &bull; Shift ' + esc(t.Shift_Waktu) + '</div></div>');
      });
      if (openTasks.length > 5) out.push('<p class="text-muted mt-1">+' + (openTasks.length - 5) + ' tugas lainnya di menu Tugas.</p>');
    }
    out.push('</div>');
    el.innerHTML = out.join('');
    return;
  }

  // Dashboard Progress lengkap (PENGAWAS & DEVELOPER)
  var availShifts = getShifts();
  if (state.dashShift !== 'SEMUA' && availShifts.indexOf(state.dashShift) === -1) state.dashShift = 'SEMUA';
  var tgsAll = state.tugas.filter(function (t) {
    return state.dashShift === 'SEMUA' || t.Shift_Waktu === state.dashShift;
  });
  var total = tgsAll.length, selesai = 0, berjalan = 0, kendala = 0, sumPct = 0;
  var zonaMap = {};
  getZonas().forEach(function (z) { zonaMap[z] = { total: 0, selesai: 0, kendala: 0, sum: 0 }; });

  tgsAll.forEach(function (t) {
    if (t.Status === 'SELESAI') selesai++;
    else if (t.Status === 'BERJALAN') berjalan++;
    else if (t.Status === 'KENDALA') kendala++;
    sumPct += Number(t.Progress_Persen || 0);
    var z = t.Zona_Area || 'Tanpa Zona';
    if (!zonaMap[z]) zonaMap[z] = { total: 0, selesai: 0, kendala: 0, sum: 0 };
    zonaMap[z].total++;
    if (t.Status === 'SELESAI') zonaMap[z].selesai++;
    if (t.Status === 'KENDALA') zonaMap[z].kendala++;
    zonaMap[z].sum += Number(t.Progress_Persen || 0);
  });
  var avgPct = total ? Math.round(sumPct / total) : 0;
  var alertCount = kendalaList.length + (fGud ? (lowList.length + dipinjamList.length) : 0);

  out.push('<div class="sec-head" style="margin-bottom:8px;"><div><h3 style="font-size:15px;font-weight:800;">Progress Pekerjaan</h3></div><div class="btn-row">');
  if (fLap) out.push('<button type="button" class="btn btn-secondary btn-sm" onclick="copyWhatsAppRecap()">' + ico('copy', 'ico-sm') + ' Rekap WA</button>');
  out.push('<button type="button" class="btn btn-primary btn-sm" onclick="openTugasModal()">' + ico('plus', 'ico-sm') + ' Tugas</button></div></div>');

  var shifts = ['SEMUA'].concat(availShifts);
  out.push('<div class="chips mb-2">' + shifts.map(function (s) {
    return '<button type="button" class="chip' + (state.dashShift === s ? ' active' : '') + '" onclick="setDashShift(\'' + escJs(s) + '\')">' + (s === 'SEMUA' ? 'Semua Shift' : esc(s)) + '</button>';
  }).join('') + '</div>');

  out.push('<div class="kpi-grid kpi-grid-4">');
  out.push('<div class="kpi"><div class="kpi-lbl">Rata-rata Progress</div><div class="kpi-val c-primary">' + avgPct + '%</div><div class="kpi-sub">' + selesai + ' / ' + total + ' selesai</div></div>');
  out.push('<div class="kpi"><div class="kpi-lbl">Sedang Berjalan</div><div class="kpi-val c-info">' + berjalan + '</div><div class="kpi-sub">Belum: ' + Math.max(0, total - selesai - berjalan - kendala) + '</div></div>');
  out.push('<div class="kpi"><div class="kpi-lbl">Tugas Kendala</div><div class="kpi-val ' + (kendala > 0 ? 'c-danger' : 'c-ok') + '">' + kendala + '</div><div class="kpi-sub">' + (kendala > 0 ? 'Perlu perhatian' : 'Semua lancar') + '</div></div>');
  if (fGud) out.push('<div class="kpi"><div class="kpi-lbl">Alat Dipinjam</div><div class="kpi-val ' + (dipinjamList.length > 0 ? 'c-warn' : 'c-ok') + '">' + dipinjamList.length + '</div><div class="kpi-sub">Stok tipis: ' + lowList.length + '</div></div>');
  else out.push('<div class="kpi"><div class="kpi-lbl">Personil Aktif</div><div class="kpi-val c-purple">' + activePrs.length + '</div><div class="kpi-sub">Terdaftar</div></div>');
  out.push('</div>');

  out.push('<div class="card mb-2"><div class="row-between mb-2"><h3 style="font-size:14px;font-weight:800;">Progress per Zona / Area</h3><span class="text-muted">Ketuk untuk lihat tugas</span></div>');
  if (!total) {
    out.push('<p class="text-muted">Belum ada tugas pada filter ini. Tambahkan tugas lewat tombol <strong>+ Tugas</strong>.</p>');
  } else {
    Object.keys(zonaMap).forEach(function (z) {
      var info = zonaMap[z];
      if (!info.total) return;
      var pct = Math.round(info.sum / info.total);
      var fCls = info.kendala > 0 ? 'danger' : (pct >= 100 ? 'ok' : (pct >= 50 ? '' : 'warn'));
      out.push('<div class="prog-item clickable" onclick="drillToZona(\'' + escJs(z) + '\')">');
      out.push('<div class="prog-top"><span>' + esc(z) + (info.kendala > 0 ? ' <span class="badge b-danger">' + info.kendala + ' kendala</span>' : '') + '</span><span class="prog-meta">' + info.selesai + '/' + info.total + ' &bull; ' + pct + '%</span></div>');
      out.push('<div class="prog-track"><div class="prog-fill ' + fCls + '" style="width:' + pct + '%"></div></div>');
      out.push('</div>');
    });
  }
  out.push('</div>');

  out.push(buildMultiWilayahCard());

  out.push('<details class="collap"' + (kendalaList.length > 0 || (fGud && dipinjamList.length > 0) ? ' open' : '') + '><summary><span>Alert Prioritas <span class="badge ' + (kendalaList.length ? 'b-danger' : 'b-warn') + '">' + alertCount + '</span></span>' + ico('chev', 'ico-sm chev') + '</summary><div class="collap-body">');
  if (!alertCount) {
    out.push('<p class="text-muted">Tidak ada kendala' + (fGud ? ', pinjaman aktif, maupun stok menipis.' : ' aktif.') + '</p>');
  } else {
    if (kendalaList.length) {
      out.push('<div class="label c-danger">Tugas Kendala (' + kendalaList.length + ')</div>');
      kendalaList.forEach(function (t) {
        out.push('<div class="card-soft mb-2 row-between"><div><div style="font-weight:700;font-size:13px;">' + esc(t.Area_Tugas) + '</div><div class="text-muted">' + esc(t.Nama_Kru) + ' &bull; ' + esc(t.Catatan_Lapangan || 'Tanpa catatan') + '</div></div><button type="button" class="btn btn-sm btn-ok" onclick="openTugasNoteModal(\'' + esc(t.ID_Tugas) + '\')">Tindak</button></div>');
      });
    }
    if (fGud && lowList.length) {
      out.push('<div class="label c-warn mt-2">Stok Habis / Menipis (' + lowList.length + ')</div><div class="chips mb-2">');
      lowList.slice(0, 15).forEach(function (i) {
        out.push('<span class="badge ' + (i.Sisa_Stok <= 0 ? 'b-danger' : 'b-warn') + '">' + esc(i.Nama_Barang) + ': ' + fmtNum(i.Sisa_Stok) + ' ' + esc(i.Satuan) + '</span>');
      });
      if (lowList.length > 15) out.push('<span class="badge b-muted">+' + (lowList.length - 15) + ' lainnya</span>');
      out.push('</div>');
    }
    if (fGud && dipinjamList.length) {
      out.push('<div class="label c-info mt-2">Barang Sedang Dipinjam (' + dipinjamList.length + ')</div><div class="chips">');
      dipinjamList.slice(0, 12).forEach(function (i) {
        out.push('<button type="button" class="badge b-info" onclick="openPinjamModal(\'' + esc(i.ID_Barang) + '\',-1)">' + esc(i.Nama_Barang) + ': ' + fmtNum(i.Sedang_Dipakai) + '</button>');
      });
      out.push('</div>');
    }
  }
  out.push('</div></details>');

  if (fPrs) {
    out.push('<details class="collap"><summary><span>Beban Personil Aktif <span class="badge b-muted">' + activePrs.length + '</span></span>' + ico('chev', 'ico-sm chev') + '</summary><div class="collap-body">');
    if (!activePrs.length) {
      out.push('<p class="text-muted">Belum ada personil terdaftar di ' + esc(state.activeWilayah) + '.</p>');
    } else {
      activePrs.forEach(function (p) {
        var mine = state.tugas.filter(function (t) {
          return t.ID_Personil === p.ID_Personil || t.Nama_Kru.toLowerCase() === p.Nama_Panggilan.toLowerCase() || t.Nama_Kru.toLowerCase() === p.Nama_Lengkap.toLowerCase();
        });
        var dn = mine.filter(function (t) { return t.Status === 'SELESAI'; }).length;
        var pct = mine.length ? Math.round((dn / mine.length) * 100) : 0;
        out.push('<div class="prog-item"><div class="prog-top"><span>' + esc(p.Nama_Lengkap) + ' <span class="badge b-muted">' + esc(p.Shift) + '</span></span><span class="prog-meta">' + dn + '/' + mine.length + ' tugas</span></div><div class="prog-track"><div class="prog-fill ' + (pct === 100 && mine.length ? 'ok' : '') + '" style="width:' + pct + '%"></div></div></div>');
      });
    }
    out.push('</div></details>');
  }

  el.innerHTML = out.join('');
}

/* ============================================================================
 * PAGE 2: GUDANG / INVENTARIS (BATCH RENDER + EVENT DELEGATION SWIPE)
 * ============================================================================ */
function populateInvDropdowns() {
  var boxSet = {}, gudSet = {}, hasNoBox = false, hasNoGud = false;
  state.inventaris.forEach(function (it) {
    if (it.Lokasi_Box) boxSet[it.Lokasi_Box] = 1; else hasNoBox = true;
    if (it.Lokasi_Simpan) gudSet[it.Lokasi_Simpan] = 1; else hasNoGud = true;
  });
  var boxes = Object.keys(boxSet).sort();
  var guds = Object.keys(gudSet).sort();

  var bSel = document.getElementById('invBoxFilter');
  var bOpts = ['<option value="SEMUA">Semua Box</option>'];
  boxes.forEach(function (b) { bOpts.push('<option value="' + esc(b) + '">' + esc(b) + '</option>'); });
  if (hasNoBox) bOpts.push('<option value="__NONE__">Tanpa Box</option>');
  bSel.innerHTML = bOpts.join('');
  bSel.value = state.invBox;
  if (bSel.value !== state.invBox) { state.invBox = 'SEMUA'; bSel.value = 'SEMUA'; }

  var gSel = document.getElementById('invGudangFilter');
  var gOpts = ['<option value="SEMUA">Semua Gudang</option>'];
  guds.forEach(function (g) { gOpts.push('<option value="' + esc(g) + '">' + esc(g) + '</option>'); });
  if (hasNoGud) gOpts.push('<option value="__NONE__">Gudang Kosong</option>');
  gSel.innerHTML = gOpts.join('');
  gSel.value = state.invGudang;
  if (gSel.value !== state.invGudang) { state.invGudang = 'SEMUA'; gSel.value = 'SEMUA'; }
}

function setInvTab(tab) { state.invTab = tab; renderGudang(); }
function setInvView(v) { state.invView = v; renderGudang(); }
function setInvCat(cat) { state.invCat = cat; renderGudang(); }
function toggleInvDipinjam() { state.invOnlyDipinjam = !state.invOnlyDipinjam; renderGudang(); }
function toggleInvMenipis() { state.invOnlyMenipis = !state.invOnlyMenipis; renderGudang(); }
function onInvFilterChange() {
  state.invBox = document.getElementById('invBoxFilter').value;
  state.invGudang = document.getElementById('invGudangFilter').value;
  renderGudang();
}
function onInvSearch() {
  if (state.invSearchTimer) clearTimeout(state.invSearchTimer);
  state.invSearchTimer = setTimeout(function () {
    state.invQuery = document.getElementById('invSearch').value.trim().toLowerCase();
    renderGudang();
  }, 150);
}
function resetInvFilters() {
  state.invCat = 'Semua';
  state.invOnlyDipinjam = false;
  state.invOnlyMenipis = false;
  state.invBox = 'SEMUA';
  state.invGudang = 'SEMUA';
  state.invQuery = '';
  document.getElementById('invSearch').value = '';
  document.getElementById('invBoxFilter').value = 'SEMUA';
  document.getElementById('invGudangFilter').value = 'SEMUA';
  renderGudang();
}

function parseLogForQuickReturn(logText) {
  var m = /^(.+?)\s*\[Pakai:\s*([0-9]+(?:[.,][0-9]+)?)\]/i.exec(logText);
  if (!m) return null;
  var q = parseFloat(m[2].replace(',', '.'));
  return (!isNaN(q) && q > 0) ? { nama: m[1].trim(), qty: q } : null;
}

function renderGudang() {
  var note = document.getElementById('invPoolNote');
  note.textContent = (state.stockPool && state.stockPool !== state.activeWilayah)
    ? 'Pool stok bersama: ' + state.stockPool + ' (terpisah tugas/personil)'
    : 'Stok wilayah: ' + state.activeWilayah;

  var actEl = document.getElementById('invTopActions');
  var actHtml = [];
  if (hasRole('PENGAWAS') && isFeatureOn('laporan')) {
    actHtml.push('<button type="button" class="btn btn-secondary btn-sm" onclick="generatePDF(\'stok\')">' + ico('file', 'ico-sm') + ' PDF</button>');
  }
  if (hasRole('DEVELOPER')) {
    actHtml.push('<button type="button" class="btn btn-primary btn-sm" onclick="openItemModal()">' + ico('plus', 'ico-sm') + ' Barang</button>');
  }
  actEl.innerHTML = actHtml.join('');

  // Collapsible summary bar
  var totAll = state.inventaris.length;
  var totDip = 0, totLow = 0, totBawa = 0;
  state.inventaris.forEach(function (i) {
    if (i.Dibawa_Ke_Gedung === 'YA') totBawa++;
    if (i.Sedang_Dipakai > 0) totDip++;
    if (isLowStock(i)) totLow++;
  });
  document.getElementById('invSumShort').textContent = totBawa + ' dibawa / ' + totAll + ' master' + (totDip ? ' • ' + totDip + ' dipinjam' : '');
  document.getElementById('invSummaryGrid').innerHTML =
    '<div class="kpi" style="padding:8px 10px;"><div class="kpi-lbl">Dibawa / Master</div><div class="kpi-val c-primary" style="font-size:18px;">' + totBawa + '/' + totAll + '</div></div>' +
    '<div class="kpi" style="padding:8px 10px;"><div class="kpi-lbl">Dipinjam</div><div class="kpi-val c-warn" style="font-size:18px;">' + totDip + '</div></div>' +
    '<div class="kpi" style="padding:8px 10px;"><div class="kpi-lbl">Menipis / 0</div><div class="kpi-val c-danger" style="font-size:18px;">' + totLow + '</div></div>';

  document.getElementById('tabInvBawaan').classList.toggle('active', state.invTab === 'BAWAAN');
  document.getElementById('tabInvSemua').classList.toggle('active', state.invTab === 'SEMUA');
  document.getElementById('btnViewList').style.background = state.invView === 'list' ? 'var(--primary-soft)' : '';
  document.getElementById('btnViewGrid').style.background = state.invView === 'grid' ? 'var(--primary-soft)' : '';
  document.getElementById('invSwipeHint').classList.toggle('hidden', state.invView !== 'list');

  var catBtns = document.querySelectorAll('#invCatChips .chip');
  catBtns[0].classList.toggle('active', state.invCat === 'Semua');
  catBtns[1].classList.toggle('active', state.invCat === 'Alat / Sabun');
  catBtns[2].classList.toggle('active', state.invCat === 'Habis Pakai');
  document.getElementById('chipDipinjam').classList.toggle('active', state.invOnlyDipinjam);
  document.getElementById('chipMenipis').classList.toggle('active', state.invOnlyMenipis);

  var q = state.invQuery;
  var filtered = state.inventaris.filter(function (it) {
    if (state.invTab === 'BAWAAN' && it.Dibawa_Ke_Gedung !== 'YA') return false;
    if (state.invCat !== 'Semua' && it.Kategori !== state.invCat) return false;
    if (state.invOnlyDipinjam && it.Sedang_Dipakai <= 0) return false;
    if (state.invOnlyMenipis && !isLowStock(it)) return false;
    if (state.invBox === '__NONE__' && it.Lokasi_Box) return false;
    else if (state.invBox !== 'SEMUA' && state.invBox !== '__NONE__' && it.Lokasi_Box !== state.invBox) return false;
    if (state.invGudang === '__NONE__' && it.Lokasi_Simpan) return false;
    else if (state.invGudang !== 'SEMUA' && state.invGudang !== '__NONE__' && it.Lokasi_Simpan !== state.invGudang) return false;
    if (q) {
      var hay = (it.ID_Barang + ' ' + it.Nama_Barang + ' ' + it.Lokasi_Simpan + ' ' + it.Lokasi_Box + ' ' + it.Keterangan + ' ' + it.Zona_Penempatan + ' ' + it.Dipinjam_Oleh).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  document.getElementById('invCountLine').textContent = 'Menampilkan ' + filtered.length + ' barang';
  var cont = document.getElementById('invContainer');
  if (!filtered.length) {
    cont.innerHTML = '<div class="state-box"><h4>Tidak ada barang cocok</h4><p>Coba ubah kata kunci atau reset filter pencarian.</p><button type="button" class="btn btn-secondary btn-sm" onclick="resetInvFilters()">Reset Filter</button></div>';
    return;
  }

  var canEdit = hasRole('DEVELOPER');
  var canClear = hasRole('PENGAWAS');
  var parts = ['<div class="' + (state.invView === 'grid' ? 'inv-grid' : 'inv-list') + '">'];

  for (var i = 0; i < filtered.length; i++) {
    var it = filtered[i];
    var barCls = it.Sisa_Stok <= 0 ? 'empty' : (isLowStock(it) ? 'low' : '');
    var numCls = it.Sisa_Stok <= 0 ? 'c-danger' : (isLowStock(it) ? 'c-warn' : 'c-ok');
    var locTag = '<span class="badge b-muted">' + ico('pin', 'ico-sm') + ' ' + esc(it.Lokasi_Simpan || 'Tanpa Gudang') + '</span>';
    var boxTag = it.Lokasi_Box ? '<span class="badge b-info">' + esc(it.Lokasi_Box) + '</span>' : '<span class="badge b-muted">Tanpa Box</span>';
    var dipTag = it.Sedang_Dipakai > 0 ? '<span class="badge b-warn">Dipinjam: ' + fmtNum(it.Sedang_Dipakai) + '</span>' : '';
    var bawaTag = (state.invTab === 'SEMUA' && it.Dibawa_Ke_Gedung === 'TIDAK') ? '<span class="badge b-muted">Di Gudang</span>' : '';
    var editBtn = canEdit ? '<button type="button" class="icon-btn" style="width:28px;height:28px;border-radius:7px;" onclick="openItemModal(\'' + esc(it.ID_Barang) + '\')" title="Edit Barang">' + ico('edit', 'ico-sm') + '</button>' : '';
    var ketHtml = it.Keterangan ? '<div class="inv-ket">' + esc(it.Keterangan) + '</div>' : '';

    var logHtml = '';
    if (it.Dipinjam_Oleh) {
      var entries = it.Dipinjam_Oleh.split(';').map(function (s) { return s.trim(); }).filter(Boolean);
      var lRows = [];
      for (var j = 0; j < entries.length; j++) {
        var line = entries[j];
        var isKembali = line.indexOf('[Kembali:') > -1;
        var qr = (!isKembali && it.Sedang_Dipakai > 0) ? parseLogForQuickReturn(line) : null;
        var qrBtn = qr ? '<button type="button" class="qr-btn" onclick="openPinjamModal(\'' + esc(it.ID_Barang) + '\',-1,' + Math.min(qr.qty, it.Sedang_Dipakai) + ',\'' + escJs(qr.nama) + '\')">Kembali</button>' : '';
        lRows.push('<div class="log-entry ' + (isKembali ? 'kembali' : 'pakai') + '"><span>' + esc(line) + '</span>' + qrBtn + '</div>');
      }
      var clrBtn = canClear ? '<button type="button" style="color:var(--danger);font-size:10.5px;font-weight:800;" onclick="clearItemHistory(\'' + esc(it.ID_Barang) + '\')">Bersihkan</button>' : '';
      logHtml = '<div class="log-box"><div class="log-head"><span>Log Terakhir</span>' + clrBtn + '</div>' + lRows.join('') + '</div>';
    }

    var core = '<div class="inv-row">' + itemVisual(it.Nama_Barang, it.Kategori) +
      '<div class="inv-body">' +
        '<div class="inv-top"><div class="inv-tags">' + locTag + boxTag + bawaTag + '</div>' + editBtn + '</div>' +
        '<div class="inv-name">' + esc(it.Nama_Barang) + '</div>' +
        ketHtml +
        '<div class="inv-foot">' +
          '<div class="stock-num"><span class="stock-sisa ' + numCls + '">' + fmtNum(it.Sisa_Stok) + '</span><span class="stock-tot">/ ' + fmtNum(it.Total_Stok) + ' ' + esc(it.Satuan) + '</span>' + dipTag + '</div>' +
          (state.invView === 'list'
            ? '<div class="desk-actions"><button type="button" class="btn btn-sm btn-danger" onclick="openPinjamModal(\'' + esc(it.ID_Barang) + '\',1)">' + ico('minus', 'ico-sm') + ' Pakai</button><button type="button" class="btn btn-sm btn-ok" onclick="openPinjamModal(\'' + esc(it.ID_Barang) + '\',-1)">' + ico('plus', 'ico-sm') + ' Kembali</button></div>'
            : '') +
        '</div>' +
      '</div></div>' + logHtml;

    if (state.invView === 'grid') {
      parts.push('<div class="inv-card-grid"><div class="stock-bar ' + barCls + '"></div><div>' + core + '</div><div class="grid-actions"><button type="button" class="btn btn-sm btn-danger" onclick="openPinjamModal(\'' + esc(it.ID_Barang) + '\',1)">' + ico('minus', 'ico-sm') + ' Pakai</button><button type="button" class="btn btn-sm btn-ok" onclick="openPinjamModal(\'' + esc(it.ID_Barang) + '\',-1)">' + ico('plus', 'ico-sm') + ' Kembali</button></div></div>');
    } else {
      parts.push('<div class="swipe-wrap"><div class="swipe-bg"><span class="swipe-bg-l">' + ico('plus', 'ico-sm') + ' KEMBALI</span><span class="swipe-bg-r">PAKAI ' + ico('minus', 'ico-sm') + '</span></div><div class="inv-card" data-id="' + esc(it.ID_Barang) + '"><div class="stock-bar ' + barCls + '"></div>' + core + '</div></div>');
    }
  }

  parts.push('</div>');
  cont.innerHTML = parts.join('');
}

function setupSwipeDelegation() {
  var cont = document.getElementById('invContainer');
  if (!cont) return;
  var card = null, wrap = null, sx = 0, sy = 0, locked = 0, lastDx = 0;

  function resetCard(target, targetWrap) {
    target.style.transition = 'transform 0.22s ease-out';
    target.style.transform = 'translateX(0)';
    if (targetWrap) {
      targetWrap.classList.remove('swiping');
      targetWrap.classList.remove('swipe-right');
      targetWrap.classList.remove('swipe-left');
    }
  }

  cont.addEventListener('touchstart', function (e) {
    if (state.invView !== 'list' || e.touches.length !== 1) return;
    var t = e.target && e.target.nodeType === 3 ? e.target.parentNode : e.target;
    if (!t || (t.closest && t.closest('button,a,input,select'))) return;
    card = t.closest ? t.closest('.inv-card') : null;
    if (!card) return;
    wrap = card.parentNode;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    locked = 0;
    lastDx = 0;
    card.style.transition = 'none';
  }, { passive: true });

  cont.addEventListener('touchmove', function (e) {
    if (!card || e.touches.length !== 1) return;
    var dx = e.touches[0].clientX - sx;
    var dy = e.touches[0].clientY - sy;
    if (locked === 0) {
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) locked = 1;
      else if (Math.abs(dy) > 12) locked = -1;
    }
    if (locked === 1) {
      lastDx = Math.max(-135, Math.min(135, dx));
      card.style.transform = 'translateX(' + lastDx + 'px)';
      if (wrap) {
        wrap.classList.add('swiping');
        if (lastDx > 20) wrap.classList.add('swipe-right'); else wrap.classList.remove('swipe-right');
        if (lastDx < -20) wrap.classList.add('swipe-left'); else wrap.classList.remove('swipe-left');
      }
    }
  }, { passive: true });

  cont.addEventListener('touchend', function () {
    if (!card) return;
    var target = card, targetWrap = wrap, dx = lastDx, wasH = locked === 1;
    card = null; wrap = null;
    if (wasH && dx > 78) {
      target.style.transition = 'transform 0.14s ease-out';
      target.style.transform = 'translateX(120px)';
      setTimeout(function () {
        resetCard(target, targetWrap);
        openPinjamModal(target.getAttribute('data-id'), -1);
      }, 150);
    } else if (wasH && dx < -78) {
      target.style.transition = 'transform 0.14s ease-out';
      target.style.transform = 'translateX(-120px)';
      setTimeout(function () {
        resetCard(target, targetWrap);
        openPinjamModal(target.getAttribute('data-id'), 1);
      }, 150);
    } else {
      resetCard(target, targetWrap);
    }
  }, { passive: true });

  cont.addEventListener('touchcancel', function () {
    if (card) { resetCard(card, wrap); card = null; wrap = null; }
  }, { passive: true });
}

/* ---------- PAKAI / KEMBALI MODAL ---------- */
function getRecentNames() { return safeGetJSON('recent_names_' + state.activeWilayah, []); }
function pushRecentName(name) {
  var clean = String(name || '').trim();
  if (!clean) return;
  var list = getRecentNames().filter(function (n) { return n.toLowerCase() !== clean.toLowerCase(); });
  list.unshift(clean);
  safeSetJSON('recent_names_' + state.activeWilayah, list.slice(0, 6));
}

function openPinjamModal(id, dir, preQty, preName) {
  var it = state.inventaris.find(function (x) { return x.ID_Barang === id; });
  if (!it) return;
  if (dir === 1 && it.Sisa_Stok <= 0) { showToast('Sisa stok 0, tidak bisa dipakai.', 'warn'); return; }
  if (dir === -1 && it.Sedang_Dipakai <= 0) { showToast('Tidak ada stok sedang dipinjam.', 'warn'); return; }

  document.getElementById('mpId').value = it.ID_Barang;
  document.getElementById('mpDir').value = String(dir);
  document.getElementById('mpTitle').textContent = dir === 1 ? 'Pakai Barang' : 'Kembalikan Barang';
  document.getElementById('mpName').textContent = it.Nama_Barang;
  document.getElementById('mpMeta').textContent = 'Sisa: ' + fmtNum(it.Sisa_Stok) + ' / ' + fmtNum(it.Total_Stok) + ' ' + it.Satuan + ' • Dipinjam: ' + fmtNum(it.Sedang_Dipakai);
  document.getElementById('mpUnit').textContent = it.Satuan || 'pcs';
  var maxVal = dir === 1 ? it.Sisa_Stok : it.Sedang_Dipakai;
  var defQty = preQty ? Math.min(preQty, maxVal) : Math.min(1, maxVal);
  document.getElementById('mpQty').value = fmtNum(defQty);
  document.getElementById('mpQty').setAttribute('max', String(maxVal));
  document.getElementById('mpNama').value = preName || (state.session && state.session.nama ? state.session.nama : '');
  document.getElementById('mpCatatan').value = '';

  var qVals = [0.5, 1, 2, 5];
  var qChips = qVals.filter(function (v) { return v <= maxVal; }).map(function (v) {
    return '<button type="button" class="chip" onclick="document.getElementById(\'mpQty\').value=\'' + v + '\'">' + v + '</button>';
  });
  if (dir === -1 || maxVal > 0) {
    qChips.push('<button type="button" class="chip active" onclick="document.getElementById(\'mpQty\').value=\'' + fmtNum(maxVal) + '\'">Semua (' + fmtNum(maxVal) + ')</button>');
  }
  document.getElementById('mpQuickQty').innerHTML = qChips.join('');

  // Merge recent names + active personil
  var seen = {}, names = [];
  getRecentNames().forEach(function (n) { var k = n.toLowerCase(); if (!seen[k]) { seen[k] = 1; names.push(n); } });
  state.personil.forEach(function (p) {
    if (p.Status_Aktif !== 'AKTIF') return;
    var n = p.Nama_Panggilan || p.Nama_Lengkap;
    var k = n.toLowerCase();
    if (!seen[k] && names.length < 12) { seen[k] = 1; names.push(n); }
  });
  document.getElementById('mpNameChips').innerHTML = names.map(function (n) {
    return '<button type="button" class="chip" onclick="document.getElementById(\'mpNama\').value=\'' + escJs(n) + '\'">' + esc(n) + '</button>';
  }).join('');

  var btn = document.getElementById('mpSubmit');
  btn.className = 'btn btn-lg ' + (dir === 1 ? 'btn-danger-solid' : 'btn-ok-solid');
  btn.textContent = dir === 1 ? 'Konfirmasi Pakai' : 'Konfirmasi Kembali';
  openModal('modalPinjam');
}

function stepPinjamQty(delta) {
  var inp = document.getElementById('mpQty');
  var maxVal = parseFloat(inp.getAttribute('max')) || 9999;
  var cur = parseFloat(inp.value) || 0;
  var next = Math.max(0.25, Math.min(maxVal, round2(cur + delta)));
  if (delta > 0 && cur < 1 && maxVal >= 1) next = 1;
  inp.value = fmtNum(next);
}

function submitPinjam(ev) {
  ev.preventDefault();
  var id = document.getElementById('mpId').value;
  var dir = Number(document.getElementById('mpDir').value);
  var qty = round2(parseFloat(document.getElementById('mpQty').value));
  var nama = document.getElementById('mpNama').value.trim();
  var cat = document.getElementById('mpCatatan').value.trim();
  var it = state.inventaris.find(function (x) { return x.ID_Barang === id; });
  if (!it || isNaN(qty) || qty <= 0 || !nama) { showToast('Jumlah dan nama kru wajib diisi.', 'err'); return; }
  if (dir === 1 && qty > it.Sisa_Stok) { showToast('Melebihi sisa stok (' + fmtNum(it.Sisa_Stok) + ').', 'err'); return; }
  if (dir === -1 && qty > it.Sedang_Dipakai) { showToast('Melebihi jumlah dipinjam (' + fmtNum(it.Sedang_Dipakai) + ').', 'err'); return; }

  pushRecentName(nama);
  closeModal('modalPinjam', true);

  // Optimistic UI update
  var clone = Object.assign({}, it);
  clone.Sedang_Dipakai = round2(it.Sedang_Dipakai + dir * qty);
  clone.Sisa_Stok = round2(it.Total_Stok - clone.Sedang_Dipakai);
  var logs = it.Dipinjam_Oleh ? it.Dipinjam_Oleh.split(';').map(function (s) { return s.trim(); }).filter(Boolean) : [];
  logs.push(nama + (dir === 1 ? ' [Pakai: ' : ' [Kembali: ') + fmtNum(qty) + '] (' + nowHHMM() + ')');
  var maxL = Number(state.konfig.MAX_LOG_KARTU || 6);
  if (logs.length > maxL) logs = logs.slice(-maxL);
  clone.Dipinjam_Oleh = logs.join('; ');
  patchLocalItem(clone);

  var payload = { action: 'adjust_stock', client_tx_id: genTxId(), wilayah_id: state.activeWilayah, id: id, change: dir * qty, nama: nama, catatan: cat };
  enqueueTx(state.activeWilayah, payload);
  showToast(navigator.onLine === false ? 'Tersimpan di antrean offline.' : 'Stok diperbarui, menyinkronkan...');
  if (navigator.onLine !== false) flushQueue(false);
}

function clearItemHistory(id) {
  var it = state.inventaris.find(function (x) { return x.ID_Barang === id; });
  if (!it) return;
  if (!confirm('Bersihkan histori kartu "' + it.Nama_Barang + '" dan reset dipinjam ke 0?\n(Riwayat penuh tetap aman di Log_Aktivitas.)')) return;
  apiCall({ action: 'clear_history', wilayah_id: state.activeWilayah, id: id }).then(function (res) {
    if (res.data && res.data.item) patchLocalItem(res.data.item);
    showToast('Histori kartu dibersihkan.');
  }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); });
}

/* ---------- ITEM CRUD & TRANSFER BOX ---------- */
function openItemModal(id) {
  var form = document.getElementById('formItem');
  form.reset();
  var scopeWrap = document.getElementById('miScopeWrap');
  var scopeSel = document.getElementById('miScope');
  var shared = state.stockPool && state.stockPool !== state.activeWilayah;
  scopeWrap.classList.toggle('hidden', !shared);
  if (shared) {
    scopeSel.innerHTML = '<option value="POOL">Pool bersama (' + esc(state.stockPool) + ')</option><option value="WILAYAH">Khusus ' + esc(state.activeWilayah) + '</option>';
  }

  if (id) {
    var it = state.inventaris.find(function (x) { return x.ID_Barang === id; });
    if (!it) return;
    document.getElementById('miTitle').textContent = 'Edit Barang (' + it.ID_Barang + ')';
    document.getElementById('miId').value = it.ID_Barang;
    document.getElementById('miNama').value = it.Nama_Barang;
    document.getElementById('miKat').value = it.Kategori;
    document.getElementById('miBawa').value = it.Dibawa_Ke_Gedung;
    document.getElementById('miTotal').value = it.Total_Stok;
    document.getElementById('miSatuan').value = it.Satuan;
    document.getElementById('miGudang').value = it.Lokasi_Simpan;
    document.getElementById('miBox').value = it.Lokasi_Box;
    document.getElementById('miZona').value = it.Zona_Penempatan;
    document.getElementById('miKet').value = it.Keterangan;
    if (shared) scopeSel.value = (it.ID_Wilayah === state.activeWilayah) ? 'WILAYAH' : 'POOL';
    document.getElementById('miSubmit').textContent = 'Update Data';
    document.getElementById('miExtraRow').classList.remove('hidden');
  } else {
    document.getElementById('miTitle').textContent = 'Barang Baru';
    document.getElementById('miId').value = '';
    document.getElementById('miSubmit').textContent = 'Simpan Barang';
    document.getElementById('miExtraRow').classList.add('hidden');
  }
  openModal('modalItem');
}

function submitItem(ev) {
  ev.preventDefault();
  var id = document.getElementById('miId').value;
  var total = Number(document.getElementById('miTotal').value);
  if (id) {
    var old = state.inventaris.find(function (x) { return x.ID_Barang === id; });
    if (old && total < old.Sedang_Dipakai) {
      showToast('Total stok tidak boleh < sedang dipakai (' + fmtNum(old.Sedang_Dipakai) + ').', 'err');
      return;
    }
  }
  var item = {
    Nama_Barang: document.getElementById('miNama').value.trim(),
    Kategori: document.getElementById('miKat').value,
    Dibawa_Ke_Gedung: document.getElementById('miBawa').value,
    Total_Stok: total,
    Satuan: document.getElementById('miSatuan').value.trim(),
    Lokasi_Simpan: document.getElementById('miGudang').value.trim(),
    Lokasi_Box: document.getElementById('miBox').value.trim(),
    Zona_Penempatan: document.getElementById('miZona').value.trim(),
    Keterangan: document.getElementById('miKet').value.trim(),
    scope: document.getElementById('miScopeWrap').classList.contains('hidden') ? 'POOL' : document.getElementById('miScope').value
  };
  var btn = document.getElementById('miSubmit');
  var prevTxt = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  apiCall({ action: id ? 'edit_item' : 'create_item', wilayah_id: state.activeWilayah, id: id, item: item }).then(function (res) {
    closeModal('modalItem', true);
    if (res.data && res.data.item) patchLocalItem(res.data.item);
    showToast(id ? 'Perubahan barang disimpan.' : 'Barang baru ditambahkan.');
  }).catch(function (e) {
    showToast(e.message || 'Gagal menyimpan barang.', 'err');
  }).then(function () {
    btn.disabled = false;
    btn.textContent = prevTxt;
  });
}

function openTransferFromEdit() {
  var id = document.getElementById('miId').value;
  var it = state.inventaris.find(function (x) { return x.ID_Barang === id; });
  if (!it) return;
  if (it.Sisa_Stok <= 0) { showToast('Sisa stok 0, tidak ada yang bisa dipindah.', 'warn'); return; }
  closeModal('modalItem', true);
  document.getElementById('formTransfer').reset();
  document.getElementById('mtId').value = it.ID_Barang;
  document.getElementById('mtName').textContent = it.Nama_Barang;
  document.getElementById('mtFrom').textContent = 'Dari: ' + (it.Lokasi_Simpan || 'Tanpa Gudang') + ' • ' + (it.Lokasi_Box || 'Tanpa Box');
  document.getElementById('mtQty').value = fmtNum(it.Sisa_Stok);
  document.getElementById('mtQty').setAttribute('max', String(it.Sisa_Stok));
  document.getElementById('mtMaxHint').textContent = 'Maksimal dipindah: ' + fmtNum(it.Sisa_Stok) + ' ' + it.Satuan;
  document.getElementById('mtGudang').value = it.Lokasi_Simpan || '';
  document.getElementById('mtBox').value = '';
  openModal('modalTransfer');
}

function submitTransfer(ev) {
  ev.preventDefault();
  var btn = document.getElementById('mtSubmit');
  btn.disabled = true;
  btn.textContent = 'Memindahkan...';
  apiCall({
    action: 'transfer_stock',
    wilayah_id: state.activeWilayah,
    id: document.getElementById('mtId').value,
    qty: Number(document.getElementById('mtQty').value),
    target_box: document.getElementById('mtBox').value.trim(),
    target_gudang: document.getElementById('mtGudang').value.trim()
  }).then(function (res) {
    closeModal('modalTransfer', true);
    showToast(res.message || 'Stok dipindahkan.');
    loadBundle(true, false);
  }).catch(function (e) {
    showToast(e.message || 'Gagal memindahkan.', 'err');
  }).then(function () {
    btn.disabled = false;
    btn.textContent = 'Pindahkan Stok';
  });
}

function deleteItemFromEdit() {
  var id = document.getElementById('miId').value;
  var it = state.inventaris.find(function (x) { return x.ID_Barang === id; });
  if (!it || !confirm('Yakin hapus permanen "' + it.Nama_Barang + '" (' + id + ')?')) return;
  closeModal('modalItem', true);
  apiCall({ action: 'delete_item', wilayah_id: state.activeWilayah, id: id }).then(function () {
    state.inventaris = state.inventaris.filter(function (x) { return x.ID_Barang !== id; });
    saveCurrentBundleCache();
    populateInvDropdowns();
    renderGudang();
    showToast('Barang dihapus.');
  }).catch(function (e) { showToast(e.message || 'Gagal menghapus.', 'err'); });
}

/* ============================================================================
 * PAGE 3: TUGAS & CHECKLIST (0/25/50/75/100% + STATUS + OFFLINE QUEUE)
 * ============================================================================ */
function setTgsStatus(s) { state.tgsStatus = s; renderTugas(); }
function onTgsFilter() {
  state.tgsZona = document.getElementById('tgsZonaSel').value;
  state.tgsShift = document.getElementById('tgsShiftSel').value;
  renderTugas();
}
function onTgsSearch(val) {
  if (state.tgsSearchTimer) clearTimeout(state.tgsSearchTimer);
  state.tgsSearchTimer = setTimeout(function () {
    state.tgsQuery = String(val || '').trim().toLowerCase();
    renderTugas();
  }, 150);
}

function renderTugas() {
  var el = document.getElementById('pageTugas');
  var canManage = hasRole('PENGAWAS');
  var zonas = getZonas();
  var q = state.tgsQuery;
  var list = state.tugas.filter(function (t) {
    if (state.tgsStatus !== 'SEMUA' && t.Status !== state.tgsStatus) return false;
    if (state.tgsZona !== 'SEMUA' && (t.Zona_Area || 'Tanpa Zona') !== state.tgsZona) return false;
    if (state.tgsShift !== 'SEMUA' && t.Shift_Waktu !== state.tgsShift) return false;
    if (q && (t.Area_Tugas + ' ' + t.Nama_Kru + ' ' + t.Alat_Bawaan + ' ' + t.Zona_Area + ' ' + t.Catatan_Lapangan).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });

  var out = [];
  out.push('<div class="sec-head"><div><h2 class="sec-title">Tugas &amp; Checklist</h2><div class="sec-sub">' + esc(state.activeWilayah) + ' &bull; ' + list.length + ' tugas tampil</div></div>');
  out.push('<div class="btn-row">');
  if (canManage) {
    if (isFeatureOn('laporan')) out.push('<button type="button" class="btn btn-secondary btn-sm" onclick="copyWhatsAppRecap()">' + ico('copy', 'ico-sm') + ' WA</button>');
    out.push('<button type="button" class="btn btn-primary btn-sm" onclick="openTugasModal()">' + ico('plus', 'ico-sm') + ' Tugas</button>');
  }
  out.push('</div></div>');

  out.push('<div class="toolbar"><div class="search-row"><div class="search-box"><svg class="ico ico-sm" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>');
  out.push('<input type="search" class="input search-input" placeholder="Cari tugas, kru, alat..." value="' + esc(state.tgsQuery) + '" oninput="onTgsSearch(this.value)"></div></div>');

  out.push('<div class="chips">');
  ['SEMUA', 'BELUM', 'BERJALAN', 'KENDALA', 'SELESAI'].forEach(function (st) {
    out.push('<button type="button" class="chip' + (state.tgsStatus === st ? ' active' : '') + '" onclick="setTgsStatus(\'' + st + '\')">' + (st === 'SEMUA' ? 'Semua' : st) + '</button>');
  });
  out.push('</div><div class="filter-select-row"><select id="tgsZonaSel" class="select select-sm" onchange="onTgsFilter()"><option value="SEMUA">Semua Zona</option>');
  zonas.forEach(function (z) { out.push('<option value="' + esc(z) + '"' + (state.tgsZona === z ? ' selected' : '') + '>' + esc(z) + '</option>'); });
  out.push('</select><select id="tgsShiftSel" class="select select-sm" onchange="onTgsFilter()"><option value="SEMUA">Semua Shift</option>');
  getShifts().forEach(function (sh) { out.push('<option value="' + esc(sh) + '"' + (state.tgsShift === sh ? ' selected' : '') + '>' + esc(sh) + '</option>'); });
  out.push('</select></div></div>');

  if (!list.length) {
    out.push('<div class="state-box"><h4>Belum ada tugas</h4><p>' + (canManage ? 'Tambahkan daftar tugas kru sebelum hari H agar tinggal update progres.' : 'Belum ada tugas yang cocok dengan filter ini.') + '</p></div>');
  } else {
    out.push('<div class="stack">');
    var prioCls = { Tinggi: 'b-danger', Sedang: 'b-warn', Rendah: 'b-info' };
    var stCls = { SELESAI: 'b-ok', BERJALAN: 'b-info', KENDALA: 'b-danger', BELUM: 'b-muted' };
    list.forEach(function (t) {
      out.push('<div class="task-card st-' + esc(t.Status) + '">');
      out.push('<div class="row-between"><div class="inv-tags"><span class="badge ' + (stCls[t.Status] || 'b-muted') + '">' + esc(t.Status) + ' ' + t.Progress_Persen + '%</span><span class="badge ' + (prioCls[t.Prioritas] || 'b-muted') + '">' + esc(t.Prioritas) + '</span><span class="badge b-muted">' + esc(t.Shift_Waktu) + '</span>' + (t.Zona_Area ? '<span class="badge b-purple">' + esc(t.Zona_Area) + '</span>' : '') + '</div>');
      if (canManage) out.push('<button type="button" class="icon-btn" style="width:28px;height:28px;border-radius:7px;" onclick="openTugasModal(\'' + esc(t.ID_Tugas) + '\')" title="Edit Tugas">' + ico('edit', 'ico-sm') + '</button>');
      out.push('</div>');
      out.push('<div class="task-title">' + esc(t.Area_Tugas) + '</div>');
      out.push('<div class="text-muted"><strong>PJ:</strong> ' + esc(t.Nama_Kru) + (t.Alat_Bawaan ? ' &bull; <strong>Alat:</strong> ' + esc(t.Alat_Bawaan) : '') + '</div>');
      if (t.Catatan_Lapangan) out.push('<div class="mt-1" style="font-size:12px;color:' + (t.Status === 'KENDALA' ? 'var(--danger)' : 'var(--text-2)') + ';"><strong>Catatan:</strong> ' + esc(t.Catatan_Lapangan) + '</div>');
      out.push('<div class="pct-row">');
      [0, 25, 50, 75, 100].forEach(function (p) {
        var ac = t.Progress_Persen === p ? (p === 100 ? ' active-ok' : ' active') : '';
        out.push('<button type="button" class="pct-btn' + ac + '" onclick="quickTugasPct(\'' + esc(t.ID_Tugas) + '\',' + p + ')">' + p + '%</button>');
      });
      out.push('<button type="button" class="btn btn-sm ' + (t.Status === 'KENDALA' ? 'btn-danger-solid' : 'btn-danger') + '" onclick="openTugasNoteModal(\'' + esc(t.ID_Tugas) + '\',\'KENDALA\')">Kendala</button>');
      out.push('</div>');
      if (t.Waktu_Update) out.push('<div class="text-muted mt-1" style="font-size:10.5px;">Update: ' + esc(t.Waktu_Update) + (t.Diperbarui_Oleh ? ' oleh ' + esc(t.Diperbarui_Oleh) : '') + '</div>');
      out.push('</div>');
    });
    out.push('</div>');
  }
  el.innerHTML = out.join('');
}

function quickTugasPct(id, pct) {
  var t = state.tugas.find(function (x) { return x.ID_Tugas === id; });
  if (!t) return;
  var st = pct >= 100 ? 'SELESAI' : (pct > 0 ? 'BERJALAN' : 'BELUM');
  var clone = Object.assign({}, t, { Status: st, Progress_Persen: pct, Waktu_Update: nowHHMM(), Diperbarui_Oleh: getUserDisplayName() });
  patchLocalTugas(clone);
  enqueueTx(state.activeWilayah, { action: 'update_tugas_progress', client_tx_id: genTxId(), id: id, status: st, progress: pct });
  showToast(navigator.onLine === false ? 'Update disimpan offline.' : 'Progress -> ' + pct + '%');
  if (navigator.onLine !== false) flushQueue(false);
}

function openTugasModal(id) {
  document.getElementById('formTugas').reset();
  var sel = document.getElementById('mtgPrsSel');
  var opts = ['<option value="">-- Ketik manual --</option>'];
  state.personil.filter(function (p) { return p.Status_Aktif === 'AKTIF'; }).forEach(function (p) {
    opts.push('<option value="' + esc(p.ID_Personil) + '">' + esc(p.Nama_Lengkap + ' (' + p.Shift + ')') + '</option>');
  });
  sel.innerHTML = opts.join('');

  if (id) {
    var t = state.tugas.find(function (x) { return x.ID_Tugas === id; });
    if (!t) return;
    document.getElementById('mtgTitle').textContent = 'Edit Tugas';
    document.getElementById('mtgId').value = t.ID_Tugas;
    document.getElementById('mtgArea').value = t.Area_Tugas;
    document.getElementById('mtgZona').value = t.Zona_Area;
    fillShiftSelect('mtgShift', t.Shift_Waktu);
    sel.value = t.ID_Personil || '';
    document.getElementById('mtgNama').value = t.Nama_Kru;
    document.getElementById('mtgPrio').value = t.Prioritas;
    document.getElementById('mtgStatus').value = t.Status;
    document.getElementById('mtgAlat').value = t.Alat_Bawaan;
    document.getElementById('mtgCat').value = t.Catatan_Lapangan;
    document.getElementById('mtgSubmit').textContent = 'Update Tugas';
    document.getElementById('mtgDeleteBtn').classList.remove('hidden');
  } else {
    fillShiftSelect('mtgShift', '');
    document.getElementById('mtgTitle').textContent = 'Tugas Baru';
    document.getElementById('mtgId').value = '';
    document.getElementById('mtgSubmit').textContent = 'Simpan Tugas';
    document.getElementById('mtgDeleteBtn').classList.add('hidden');
  }
  openModal('modalTugas');
}

function onTugasPrsSelect() {
  var pid = document.getElementById('mtgPrsSel').value;
  var p = state.personil.find(function (x) { return x.ID_Personil === pid; });
  if (p) {
    document.getElementById('mtgNama').value = p.Nama_Panggilan || p.Nama_Lengkap;
    if (p.Zona_Default && !document.getElementById('mtgZona').value) document.getElementById('mtgZona').value = p.Zona_Default;
  }
}

function submitTugas(ev) {
  ev.preventDefault();
  var id = document.getElementById('mtgId').value;
  var st = document.getElementById('mtgStatus').value;
  var item = {
    Area_Tugas: document.getElementById('mtgArea').value.trim(),
    Zona_Area: document.getElementById('mtgZona').value.trim(),
    Shift_Waktu: document.getElementById('mtgShift').value,
    ID_Personil: document.getElementById('mtgPrsSel').value,
    Nama_Kru: document.getElementById('mtgNama').value.trim(),
    Prioritas: document.getElementById('mtgPrio').value,
    Status: st,
    Alat_Bawaan: document.getElementById('mtgAlat').value.trim(),
    Catatan_Lapangan: document.getElementById('mtgCat').value.trim()
  };
  var btn = document.getElementById('mtgSubmit');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';
  apiCall({ action: id ? 'edit_tugas' : 'create_tugas', wilayah_id: state.activeWilayah, id: id, item: item }).then(function (res) {
    closeModal('modalTugas', true);
    if (res.data && res.data.tugas) patchLocalTugas(res.data.tugas);
    showToast(id ? 'Tugas diperbarui.' : 'Tugas ditambahkan.');
  }).catch(function (e) {
    showToast(e.message || 'Gagal menyimpan tugas.', 'err');
  }).then(function () {
    btn.disabled = false;
    btn.textContent = id ? 'Update Tugas' : 'Simpan Tugas';
  });
}

function deleteTugasFromModal() {
  var id = document.getElementById('mtgId').value;
  if (!id || !confirm('Yakin hapus tugas ini?')) return;
  closeModal('modalTugas', true);
  apiCall({ action: 'delete_tugas', id: id }).then(function () {
    state.tugas = state.tugas.filter(function (x) { return x.ID_Tugas !== id; });
    saveCurrentBundleCache();
    renderActivePage();
    showToast('Tugas dihapus.');
  }).catch(function (e) { showToast(e.message || 'Gagal menghapus.', 'err'); });
}

function openTugasNoteModal(id, forceStatus) {
  var t = state.tugas.find(function (x) { return x.ID_Tugas === id; });
  if (!t) return;
  document.getElementById('mtnId').value = t.ID_Tugas;
  document.getElementById('mtnTitle').textContent = t.Area_Tugas + ' (' + t.Nama_Kru + ')';
  document.getElementById('mtnStatus').value = forceStatus || t.Status;
  document.getElementById('mtnPct').value = String(t.Progress_Persen);
  document.getElementById('mtnCat').value = t.Catatan_Lapangan || '';
  document.getElementById('mtnPelaku').value = getUserDisplayName();
  openModal('modalTugasNote');
}

function submitTugasNote(ev) {
  ev.preventDefault();
  var id = document.getElementById('mtnId').value;
  var st = document.getElementById('mtnStatus').value;
  var pct = st === 'SELESAI' ? 100 : (st === 'BELUM' ? 0 : Number(document.getElementById('mtnPct').value));
  var cat = document.getElementById('mtnCat').value.trim();
  var pelaku = document.getElementById('mtnPelaku').value.trim() || getUserDisplayName();
  closeModal('modalTugasNote', true);

  var t = state.tugas.find(function (x) { return x.ID_Tugas === id; });
  if (t) patchLocalTugas(Object.assign({}, t, { Status: st, Progress_Persen: pct, Catatan_Lapangan: cat, Waktu_Update: nowHHMM(), Diperbarui_Oleh: pelaku }));
  enqueueTx(state.activeWilayah, { action: 'update_tugas_progress', client_tx_id: genTxId(), id: id, status: st, progress: pct, catatan: cat, pelaku: pelaku });
  showToast('Update tugas dikirim.');
  if (navigator.onLine !== false) flushQueue(false);
}

/* ============================================================================
 * PAGE 4: PERSONIL (DIPAKAI STANDALONE & DI DALAM PANEL PENGAWAS)
 * ============================================================================ */
function onPrsSearch(v) {
  if (state.prsSearchTimer) clearTimeout(state.prsSearchTimer);
  state.prsSearchTimer = setTimeout(function () {
    state.prsQuery = String(v || '').trim().toLowerCase();
    renderActivePage();
  }, 150);
}
function onPrsFilter(zona, shift) {
  if (zona !== null) state.prsZona = zona;
  if (shift !== null) state.prsShift = shift;
  renderActivePage();
}

function buildPersonilHTML(embedded) {
  var canAdmin = hasRole('DEVELOPER');
  var canPgw = hasRole('PENGAWAS');
  var q = state.prsQuery;
  var list = state.personil.filter(function (p) {
    if (state.prsZona !== 'SEMUA' && (p.Zona_Default || '') !== state.prsZona) return false;
    if (state.prsShift !== 'SEMUA' && p.Shift !== state.prsShift) return false;
    if (q && (p.Nama_Lengkap + ' ' + p.Nama_Panggilan + ' ' + p.Zona_Default + ' ' + p.Peran).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });

  var out = [];
  if (!embedded) {
    out.push('<div class="sec-head"><div><h2 class="sec-title">Daftar Personil</h2><div class="sec-sub">' + esc(state.activeWilayah) + ' &bull; ' + list.length + ' orang</div></div>');
    if (canAdmin) out.push('<button type="button" class="btn btn-primary btn-sm" onclick="openPersonilModal()">' + ico('plus', 'ico-sm') + ' Personil</button>');
    out.push('</div>');
  } else if (canAdmin) {
    out.push('<div class="row-between mb-2"><span class="text-muted">' + list.length + ' personil di ' + esc(state.activeWilayah) + '</span><button type="button" class="btn btn-primary btn-sm" onclick="openPersonilModal()">' + ico('plus', 'ico-sm') + ' Personil</button></div>');
  }

  out.push('<div class="toolbar"><div class="search-row" style="margin-bottom:6px;"><div class="search-box"><svg class="ico ico-sm" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>');
  out.push('<input type="search" class="input search-input" placeholder="Cari nama, zona, peran..." value="' + esc(state.prsQuery) + '" oninput="onPrsSearch(this.value)"></div></div>');
  out.push('<div class="filter-select-row"><select class="select select-sm" onchange="onPrsFilter(this.value,null)"><option value="SEMUA">Semua Zona</option>');
  getZonas().forEach(function (z) { out.push('<option value="' + esc(z) + '"' + (state.prsZona === z ? ' selected' : '') + '>' + esc(z) + '</option>'); });
  out.push('</select><select class="select select-sm" onchange="onPrsFilter(null,this.value)"><option value="SEMUA">Semua Shift</option>');
  getShifts().forEach(function (sh) { out.push('<option value="' + esc(sh) + '"' + (state.prsShift === sh ? ' selected' : '') + '>' + esc(sh) + '</option>'); });
  out.push('</select></div></div>');

  if (!list.length) {
    out.push('<div class="state-box"><h4>Belum ada data personil</h4><p>' + (canAdmin ? 'Tambahkan kru & pengawas agar otomatis muncul sebagai pilihan cepat saat peminjaman.' : 'Belum ada personil terdaftar.') + '</p></div>');
  } else {
    out.push('<div class="stack">');
    list.forEach(function (p) {
      var taskCnt = state.tugas.filter(function (t) {
        return t.ID_Personil === p.ID_Personil || t.Nama_Kru.toLowerCase() === p.Nama_Panggilan.toLowerCase();
      }).length;
      out.push('<div class="card" style="padding:12px;">');
      out.push('<div class="row-between"><div><div class="inv-tags"><span class="badge ' + roleBadgeClass(p.Peran) + '">' + esc(roleLabel(p.Peran)) + '</span><span class="badge b-muted">' + esc(p.Shift) + '</span>' + (p.Status_Aktif !== 'AKTIF' ? '<span class="badge b-danger">NONAKTIF</span>' : '') + '</div>');
      out.push('<div style="font-weight:800;font-size:14.5px;margin-top:4px;">' + esc(p.Nama_Lengkap) + (p.Nama_Panggilan && p.Nama_Panggilan !== p.Nama_Lengkap ? ' <span class="text-muted">(' + esc(p.Nama_Panggilan) + ')</span>' : '') + '</div>');
      out.push('<div class="text-muted">' + esc(p.Zona_Default || 'Semua Zona') + ' &bull; ' + taskCnt + ' tugas' + (p.Catatan ? ' &bull; ' + esc(p.Catatan) : '') + '</div></div>');
      out.push('<div class="btn-row">');
      if (p.No_WA) out.push('<a class="btn btn-sm btn-ok" href="https://wa.me/' + esc(p.No_WA) + '" target="_blank" rel="noopener">' + ico('phone', 'ico-sm') + ' WA</a>');
      if (canAdmin) out.push('<button type="button" class="icon-btn" style="width:32px;height:32px;" onclick="openPersonilModal(\'' + esc(p.ID_Personil) + '\')">' + ico('edit', 'ico-sm') + '</button>');
      else if (canPgw) out.push('<button type="button" class="btn btn-sm btn-secondary" onclick="quickShiftPersonil(\'' + esc(p.ID_Personil) + '\')">Shift</button>');
      out.push('</div></div></div>');
    });
    out.push('</div>');
  }
  return out.join('');
}

function renderPersonil(targetId) {
  document.getElementById(targetId).innerHTML = buildPersonilHTML(false);
}

function openPersonilModal(id) {
  document.getElementById('formPersonil').reset();
  if (id) {
    var p = state.personil.find(function (x) { return x.ID_Personil === id; });
    if (!p) return;
    document.getElementById('mprTitle').textContent = 'Edit Personil';
    document.getElementById('mprId').value = p.ID_Personil;
    document.getElementById('mprNama').value = p.Nama_Lengkap;
    document.getElementById('mprPanggil').value = p.Nama_Panggilan;
    document.getElementById('mprPeran').value = (p.Peran === 'PENGAWAS' || p.Peran === 'ADMIN_WILAYAH' || p.Peran === 'DEVELOPER') ? 'PENGAWAS' : 'KRU';
    fillShiftSelect('mprShift', p.Shift);
    document.getElementById('mprWa').value = p.No_WA;
    document.getElementById('mprZona').value = p.Zona_Default;
    document.getElementById('mprStatus').value = p.Status_Aktif;
    document.getElementById('mprCat').value = p.Catatan;
    document.getElementById('mprDeleteBtn').classList.remove('hidden');
  } else {
    fillShiftSelect('mprShift', '');
    document.getElementById('mprTitle').textContent = 'Tambah Personil (' + state.activeWilayah + ')';
    document.getElementById('mprId').value = '';
    document.getElementById('mprDeleteBtn').classList.add('hidden');
  }
  openModal('modalPersonil');
}

function submitPersonil(ev) {
  ev.preventDefault();
  var id = document.getElementById('mprId').value;
  var item = {
    Nama_Lengkap: document.getElementById('mprNama').value.trim(),
    Nama_Panggilan: document.getElementById('mprPanggil').value.trim(),
    Peran: document.getElementById('mprPeran').value,
    Shift: document.getElementById('mprShift').value,
    No_WA: document.getElementById('mprWa').value.trim(),
    Zona_Default: document.getElementById('mprZona').value.trim(),
    Status_Aktif: document.getElementById('mprStatus').value,
    Catatan: document.getElementById('mprCat').value.trim()
  };
  var btn = document.getElementById('mprSubmit');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';
  apiCall({ action: id ? 'edit_personil' : 'create_personil', wilayah_id: state.activeWilayah, id: id, item: item }).then(function (res) {
    closeModal('modalPersonil', true);
    if (res.data && res.data.personil) patchLocalPersonil(res.data.personil);
    showToast(id ? 'Personil diperbarui.' : 'Personil ditambahkan.');
  }).catch(function (e) {
    showToast(e.message || 'Gagal.', 'err');
  }).then(function () {
    btn.disabled = false;
    btn.textContent = 'Simpan Personil';
  });
}

function quickShiftPersonil(id) {
  var p = state.personil.find(function (x) { return x.ID_Personil === id; });
  if (!p) return;
  var next = prompt('Ubah shift untuk ' + p.Nama_Lengkap + ' (' + getShifts().join(' / ') + '):', p.Shift);
  if (!next) return;
  apiCall({ action: 'update_personil_shift', id: id, Shift: next.trim() }).then(function (res) {
    if (res.data && res.data.personil) patchLocalPersonil(res.data.personil);
    showToast('Shift diperbarui.');
  }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); });
}

function deletePersonilFromModal() {
  var id = document.getElementById('mprId').value;
  if (!id || !confirm('Yakin hapus personil ini?')) return;
  closeModal('modalPersonil', true);
  apiCall({ action: 'delete_personil', id: id }).then(function () {
    state.personil = state.personil.filter(function (x) { return x.ID_Personil !== id; });
    saveCurrentBundleCache();
    renderActivePage();
    showToast('Personil dihapus.');
  }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); });
}

/* ============================================================================
 * PAGE 5: PANEL PENGAWAS
 * ============================================================================ */
function setPgwTab(t) {
  state.pgwTab = t;
  renderPengawas();
  if (t === 'log') loadLogs(0);
}

function loadLogs(offset, aksi) {
  if (aksi !== undefined) state.logsData.aksi = aksi;
  apiCall({ action: 'get_logs', wilayah_id: state.activeWilayah, aksi: state.logsData.aksi, limit: state.logsData.limit, offset: offset }).then(function (res) {
    state.logsData.total = res.data.total;
    state.logsData.offset = res.data.offset;
    state.logsData.logs = res.data.logs;
    state.logsData.loaded = true;
    if (state.activePage === 'pengawas' && state.pgwTab === 'log') renderPengawas();
  }).catch(function (e) { showToast(e.message || 'Gagal memuat log.', 'err'); });
}

function buildScheduleManagerHTML() {
  var shifts = getShifts();
  var zonas = getZonas();
  var out = [];

  out.push('<div class="card mb-2"><h3 style="font-size:14.5px;font-weight:800;">Pengaturan Shift (' + esc(state.activeWilayah) + ')</h3>');
  out.push('<p class="text-muted mb-2">Pilihan ini otomatis dipakai di filter Dashboard, form Tugas, dan data Personil wilayah ini.</p>');
  shifts.forEach(function (sh, i) {
    var cT = state.tugas.filter(function (t) { return t.Shift_Waktu.toLowerCase() === sh.toLowerCase(); }).length;
    var cP = state.personil.filter(function (p) { return p.Shift.toLowerCase() === sh.toLowerCase(); }).length;
    out.push('<div class="sched-row"><div class="sched-info"><div class="sched-name">' + esc(sh) + '</div><div class="text-muted" style="font-size:11px;">' + cT + ' tugas &bull; ' + cP + ' personil</div></div>');
    out.push('<div class="btn-row" style="gap:4px;">');
    out.push('<button type="button" class="icon-btn icon-btn-xs" ' + (i === 0 ? 'disabled' : '') + ' onclick="moveSchedItem(\'shift\',' + i + ',-1)" title="Naik">&uarr;</button>');
    out.push('<button type="button" class="icon-btn icon-btn-xs" ' + (i === shifts.length - 1 ? 'disabled' : '') + ' onclick="moveSchedItem(\'shift\',' + i + ',1)" title="Turun">&darr;</button>');
    out.push('<button type="button" class="btn btn-sm btn-secondary" onclick="renameSchedItem(\'shift\',' + i + ')">Ubah</button>');
    out.push('<button type="button" class="btn btn-sm btn-danger" ' + (shifts.length <= 1 ? 'disabled' : '') + ' onclick="deleteSchedItem(\'shift\',' + i + ')">Hapus</button>');
    out.push('</div></div>');
  });
  out.push('<form class="sched-add" onsubmit="addSchedItem(event,\'shift\')"><input type="text" id="newShiftInp" class="input" placeholder="Tambah shift baru (mis. Malam / Sesi 1)" required><button type="submit" class="btn btn-primary">Tambah</button></form></div>');

  out.push('<div class="card"><h3 style="font-size:14.5px;font-weight:800;">Pengaturan Zona / Area (' + esc(state.activeWilayah) + ')</h3>');
  out.push('<p class="text-muted mb-2">Sektor pekerjaan yang tampil pada grafik progres zona &amp; pilihan lokasi tugas.</p>');
  zonas.forEach(function (zn, i) {
    var cT = state.tugas.filter(function (t) { return (t.Zona_Area || '').toLowerCase() === zn.toLowerCase(); }).length;
    var cP = state.personil.filter(function (p) { return (p.Zona_Default || '').toLowerCase() === zn.toLowerCase(); }).length;
    out.push('<div class="sched-row"><div class="sched-info"><div class="sched-name">' + esc(zn) + '</div><div class="text-muted" style="font-size:11px;">' + cT + ' tugas &bull; ' + cP + ' personil</div></div>');
    out.push('<div class="btn-row" style="gap:4px;">');
    out.push('<button type="button" class="icon-btn icon-btn-xs" ' + (i === 0 ? 'disabled' : '') + ' onclick="moveSchedItem(\'zona\',' + i + ',-1)" title="Naik">&uarr;</button>');
    out.push('<button type="button" class="icon-btn icon-btn-xs" ' + (i === zonas.length - 1 ? 'disabled' : '') + ' onclick="moveSchedItem(\'zona\',' + i + ',1)" title="Turun">&darr;</button>');
    out.push('<button type="button" class="btn btn-sm btn-secondary" onclick="renameSchedItem(\'zona\',' + i + ')">Ubah</button>');
    out.push('<button type="button" class="btn btn-sm btn-danger" ' + (zonas.length <= 1 ? 'disabled' : '') + ' onclick="deleteSchedItem(\'zona\',' + i + ')">Hapus</button>');
    out.push('</div></div>');
  });
  out.push('<form class="sched-add" onsubmit="addSchedItem(event,\'zona\')"><input type="text" id="newZonaInp" class="input" placeholder="Tambah zona baru (mis. Zona Parkir)" required><button type="submit" class="btn btn-primary">Tambah</button></form></div>');

  return out.join('');
}

function saveScheduleUpdate(kind, nextArr, renameObj) {
  var payload = { action: 'save_wilayah_schedule', wilayah_id: state.activeWilayah };
  if (kind === 'shift') {
    payload.shifts = nextArr;
    if (renameObj) payload.rename_shift = renameObj;
  } else {
    payload.zonas = nextArr;
    if (renameObj) payload.rename_zona = renameObj;
  }
  apiCall(payload).then(function (res) {
    if (res.data && res.data.wilayah) {
      state.wilayahObj = res.data.wilayah;
      var wi = state.wilayahList.findIndex(function (w) { return w.ID_Wilayah === res.data.wilayah.ID_Wilayah; });
      if (wi > -1) state.wilayahList[wi] = res.data.wilayah;
      saveCurrentBundleCache();
      renderHeaderMeta();
    }
    showToast(res.message || 'Tersimpan.');
    if (res.data && res.data.reload) loadBundle(true, false);
    else renderPengawas();
  }).catch(function (e) { showToast(e.message || 'Gagal menyimpan.', 'err'); });
}

function addSchedItem(ev, kind) {
  ev.preventDefault();
  var inp = document.getElementById(kind === 'shift' ? 'newShiftInp' : 'newZonaInp');
  var val = String(inp.value || '').replace(/,/g, ' ').trim();
  if (!val) return;
  var cur = kind === 'shift' ? getShifts().slice() : getZonas().slice();
  if (cur.some(function (x) { return x.toLowerCase() === val.toLowerCase(); })) {
    showToast('"' + val + '" sudah ada di daftar.', 'warn');
    return;
  }
  cur.push(val);
  saveScheduleUpdate(kind, cur, null);
}

function moveSchedItem(kind, idx, delta) {
  var cur = kind === 'shift' ? getShifts().slice() : getZonas().slice();
  var nextIdx = idx + delta;
  if (nextIdx < 0 || nextIdx >= cur.length) return;
  var tmp = cur[idx]; cur[idx] = cur[nextIdx]; cur[nextIdx] = tmp;
  saveScheduleUpdate(kind, cur, null);
}

function renameSchedItem(kind, idx) {
  var cur = kind === 'shift' ? getShifts().slice() : getZonas().slice();
  var oldVal = cur[idx];
  var label = kind === 'shift' ? 'shift' : 'zona';
  var raw = prompt('Ubah nama ' + label + ':', oldVal);
  if (raw === null) return;
  var newVal = raw.replace(/,/g, ' ').trim();
  if (!newVal || newVal === oldVal) return;
  if (cur.some(function (x, i) { return i !== idx && x.toLowerCase() === newVal.toLowerCase(); })) {
    showToast('"' + newVal + '" sudah ada di daftar.', 'warn');
    return;
  }
  var cT = state.tugas.filter(function (t) { return ((kind === 'shift' ? t.Shift_Waktu : t.Zona_Area) || '').toLowerCase() === oldVal.toLowerCase(); }).length;
  var cP = state.personil.filter(function (p) { return ((kind === 'shift' ? p.Shift : p.Zona_Default) || '').toLowerCase() === oldVal.toLowerCase(); }).length;
  var renameObj = null;
  if (cT + cP > 0) {
    if (confirm('"' + oldVal + '" sedang dipakai oleh ' + cT + ' tugas dan ' + cP + ' personil.\n\nOK = Perbarui semua data tersebut ke "' + newVal + '"\nCancel = Hanya ubah di daftar pilihan')) {
      renameObj = { from: oldVal, to: newVal };
    }
  }
  cur[idx] = newVal;
  saveScheduleUpdate(kind, cur, renameObj);
}

function deleteSchedItem(kind, idx) {
  var cur = kind === 'shift' ? getShifts().slice() : getZonas().slice();
  if (cur.length <= 1) { showToast('Minimal harus tersisa 1 item.', 'warn'); return; }
  var oldVal = cur[idx];
  var cT = state.tugas.filter(function (t) { return ((kind === 'shift' ? t.Shift_Waktu : t.Zona_Area) || '').toLowerCase() === oldVal.toLowerCase(); }).length;
  var cP = state.personil.filter(function (p) { return ((kind === 'shift' ? p.Shift : p.Zona_Default) || '').toLowerCase() === oldVal.toLowerCase(); }).length;
  var msg = (cT + cP > 0)
    ? '"' + oldVal + '" masih dipakai oleh ' + cT + ' tugas dan ' + cP + ' personil.\nData lama tidak ikut dihapus, hanya dihilangkan dari daftar pilihan. Tetap hapus?'
    : 'Hapus "' + oldVal + '" dari daftar pilihan?';
  if (!confirm(msg)) return;
  cur.splice(idx, 1);
  saveScheduleUpdate(kind, cur, null);
}

function renderPengawas() {
  var el = document.getElementById('pagePengawas');
  var tabs = getPengawasTabs();
  if (!tabs.length) {
    el.innerHTML = '<div class="state-box"><h4>Tidak ada modul aktif</h4><p>Hubungi Developer untuk menyalakan modul wilayah ini.</p></div>';
    return;
  }
  var validIds = tabs.map(function (p) { return p[0]; });
  if (validIds.indexOf(state.pgwTab) === -1) state.pgwTab = validIds[0];

  var kendala = state.tugas.filter(function (t) { return t.Status === 'KENDALA'; });
  var pinjam = state.inventaris.filter(function (i) { return i.Sedang_Dipakai > 0; });

  var out = ['<div class="sec-head"><div><h2 class="sec-title">Panel Pengawas</h2><div class="sec-sub">' + esc(state.activeWilayah) + ' &bull; Monitoring &amp; Laporan</div></div></div>'];
  out.push('<div class="seg seg-scroll">');
  tabs.forEach(function (pair) {
    out.push('<button type="button" class="seg-btn' + (state.pgwTab === pair[0] ? ' active' : '') + '" onclick="setPgwTab(\'' + pair[0] + '\')">' + pair[1] + '</button>');
  });
  out.push('</div>');

  if (state.pgwTab === 'kendala') {
    if (!kendala.length) {
      out.push('<div class="state-box"><h4>Tidak ada tugas terkendala</h4><p>Semua area kerja dalam kondisi aman.</p></div>');
    } else {
      out.push('<div class="stack">');
      kendala.forEach(function (t) {
        var prs = state.personil.find(function (p) { return p.ID_Personil === t.ID_Personil || p.Nama_Panggilan.toLowerCase() === t.Nama_Kru.toLowerCase(); });
        out.push('<div class="task-card st-KENDALA"><div class="inv-tags"><span class="badge b-danger">KENDALA ' + t.Progress_Persen + '%</span>' + (t.Zona_Area ? '<span class="badge b-purple">' + esc(t.Zona_Area) + '</span>' : '') + '<span class="badge b-muted">' + esc(t.Shift_Waktu) + '</span></div>');
        out.push('<div class="task-title">' + esc(t.Area_Tugas) + '</div>');
        out.push('<div class="text-muted"><strong>PJ:</strong> ' + esc(t.Nama_Kru) + '</div>');
        out.push('<div class="mt-1" style="font-size:12.5px;color:var(--danger);">' + esc(t.Catatan_Lapangan || 'Belum ada keterangan.') + '</div>');
        out.push('<div class="btn-row mt-2"><button type="button" class="btn btn-sm btn-ok" onclick="quickTugasPct(\'' + esc(t.ID_Tugas) + '\',100)">Tandai Selesai</button><button type="button" class="btn btn-sm btn-secondary" onclick="openTugasModal(\'' + esc(t.ID_Tugas) + '\')">Alihkan / Edit</button>');
        if (prs && prs.No_WA) out.push('<a class="btn btn-sm btn-info" href="https://wa.me/' + esc(prs.No_WA) + '" target="_blank" rel="noopener">Chat WA</a>');
        out.push('</div></div>');
      });
      out.push('</div>');
    }
  } else if (state.pgwTab === 'pinjam') {
    if (!pinjam.length) {
      out.push('<div class="state-box"><h4>Semua alat sudah kembali</h4><p>Tidak ada barang dengan status sedang dipinjam.</p></div>');
    } else {
      out.push('<div class="stack">');
      pinjam.forEach(function (it) {
        out.push('<div class="card" style="padding:12px;"><div class="row-between"><div><div style="font-weight:800;font-size:14px;">' + esc(it.Nama_Barang) + '</div><div class="text-muted">Dipinjam: <strong class="c-warn">' + fmtNum(it.Sedang_Dipakai) + ' ' + esc(it.Satuan) + '</strong> &bull; ' + esc(it.Lokasi_Box || 'Tanpa Box') + '</div></div>');
        out.push('<div class="btn-row"><button type="button" class="btn btn-sm btn-ok" onclick="openPinjamModal(\'' + esc(it.ID_Barang) + '\',-1)">Kembali</button><button type="button" class="btn btn-sm btn-danger" onclick="clearItemHistory(\'' + esc(it.ID_Barang) + '\')">Reset</button></div></div>');
        if (it.Dipinjam_Oleh) out.push('<div class="text-muted mt-1" style="font-size:11.5px;">' + esc(it.Dipinjam_Oleh) + '</div>');
        out.push('</div>');
      });
      out.push('</div>');
    }
  } else if (state.pgwTab === 'personil') {
    out.push(buildPersonilHTML(true));
  } else if (state.pgwTab === 'shift') {
    out.push(buildScheduleManagerHTML());
  } else if (state.pgwTab === 'log') {
    var ld = state.logsData;
    out.push('<div class="row-between mb-2"><select class="select select-sm" style="max-width:190px;" onchange="loadLogs(0,this.value)">');
    ['SEMUA', 'PAKAI', 'KEMBALI', 'PINDAH_BOX', 'TAMBAH', 'EDIT', 'HAPUS', 'RESET_HISTORI', 'RESET_ACARA'].forEach(function (a) {
      out.push('<option value="' + a + '"' + (ld.aksi === a ? ' selected' : '') + '>Aksi: ' + a + '</option>');
    });
    out.push('</select><button type="button" class="btn btn-sm btn-secondary" onclick="loadLogs(0)">Muat Ulang</button></div>');
    if (!ld.loaded) {
      out.push('<div class="state-box"><div class="spinner-ring"></div><p>Mengambil Log_Aktivitas...</p></div>');
    } else if (!ld.logs.length) {
      out.push('<div class="state-box"><h4>Log masih kosong</h4><p>Setiap transaksi barang otomatis tercatat permanen di sini.</p></div>');
    } else {
      out.push('<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Aksi</th><th>Barang</th><th>Jml</th><th>Kru</th><th>Box</th></tr></thead><tbody>');
      ld.logs.forEach(function (r) {
        var bx = (r.Dari_Box || r.Ke_Box) ? esc(r.Dari_Box || '-') + ' &rarr; ' + esc(r.Ke_Box || '-') : '-';
        out.push('<tr><td class="mono">' + esc(r.Waktu) + '</td><td><span class="badge b-muted">' + esc(r.Aksi) + '</span></td><td><strong>' + esc(r.Nama_Barang) + '</strong>' + (r.Keterangan ? '<div class="text-muted" style="font-size:10.5px;">' + esc(r.Keterangan) + '</div>' : '') + '</td><td>' + esc(r.Jumlah) + ' ' + esc(r.Satuan) + '</td><td>' + esc(r.Nama_Kru) + '</td><td>' + bx + '</td></tr>');
      });
      out.push('</tbody></table></div>');
      out.push('<div class="row-between mt-2"><span class="text-muted">' + (ld.offset + 1) + '–' + Math.min(ld.total, ld.offset + ld.logs.length) + ' dari ' + ld.total + '</span><div class="btn-row">');
      if (ld.offset > 0) out.push('<button type="button" class="btn btn-sm btn-secondary" onclick="loadLogs(' + Math.max(0, ld.offset - ld.limit) + ')">Sebelumnya</button>');
      if (ld.offset + ld.limit < ld.total) out.push('<button type="button" class="btn btn-sm btn-secondary" onclick="loadLogs(' + (ld.offset + ld.limit) + ')">Berikutnya</button>');
      out.push('</div></div>');
    }
  } else if (state.pgwTab === 'laporan') {
    out.push('<div class="stack">');
    out.push('<div class="card"><h3 style="font-size:14.5px;font-weight:800;margin-bottom:4px;">Rekap Cepat WhatsApp</h3><p class="text-muted mb-2">Salin ringkasan sesuai modul aktif wilayah ini untuk dikirim ke grup koordinator.</p><button type="button" class="btn btn-ok-solid btn-block" onclick="copyWhatsAppRecap()">' + ico('copy', 'ico-sm') + ' Salin Rekap WhatsApp (' + esc(state.activeWilayah) + ')</button></div>');
    out.push('<div class="card"><h3 style="font-size:14.5px;font-weight:800;margin-bottom:4px;">Cetak Laporan PDF (Lazy-Load)</h3><p class="text-muted mb-2">Library PDF hanya diunduh saat tombol di bawah ditekan agar aplikasi tetap cepat di lapangan.</p><div class="stack">');
    if (isFeatureOn('gudang')) {
      out.push('<button type="button" class="btn btn-secondary btn-block" style="justify-content:flex-start;" onclick="generatePDF(\'stok\')">' + ico('file', 'ico-sm') + ' Laporan Stok Akhir (Akan Dibawa / Master)</button>');
      out.push('<button type="button" class="btn btn-secondary btn-block" style="justify-content:flex-start;" onclick="generatePDF(\'penggunaan\')">' + ico('file', 'ico-sm') + ' Laporan Riwayat Penggunaan (Log Penuh)</button>');
    }
    if (isFeatureOn('tugas')) {
      out.push('<button type="button" class="btn btn-secondary btn-block" style="justify-content:flex-start;" onclick="generatePDF(\'tugas\')">' + ico('file', 'ico-sm') + ' Laporan Progress Tugas Lapangan</button>');
    }
    out.push('</div></div></div>');
  }
  el.innerHTML = out.join('');
}

/* ============================================================================
 * PAGE 6: PANEL DEVELOPER
 * ============================================================================ */
function setDevTab(t) {
  state.devTab = t;
  renderDev();
  loadDevTabData(t);
}

function loadDevTabData(t) {
  if (t === 'pins') {
    apiCall({ action: 'dev_list_pins' }).then(function (r) { state.devPins = r.data.pins || []; if (state.activePage === 'dev') renderDev(); }).catch(function () {});
  } else if (t === 'bugs') {
    apiCall({ action: 'get_bugs', wilayah_id: 'ALL', status: state.devBugFilter }).then(function (r) { state.devBugs = r.data.bugs || []; renderBottomNav(); if (state.activePage === 'dev') renderDev(); }).catch(function () {});
  } else if (t === 'konfig' || t === 'diag') {
    apiCall({ action: 'dev_get_health' }).then(function (r) { state.devHealth = r.data; if (state.activePage === 'dev') renderDev(); }).catch(function () {});
  }
}

function renderDev() {
  var el = document.getElementById('pageDev');
  var out = ['<div class="sec-head"><div><h2 class="sec-title">Panel Developer</h2><div class="sec-sub">Kontrol penuh lintas wilayah &bull; v' + esc(APP_CONFIG.VERSION) + '</div></div></div>'];
  out.push('<div class="seg seg-scroll">');
  [['wilayah', 'Wilayah'], ['pins', 'Akses Personil'], ['konfig', 'Konfig'], ['bugs', 'Inbox Bug'], ['diag', 'Diagnostik']].forEach(function (p) {
    out.push('<button type="button" class="seg-btn' + (state.devTab === p[0] ? ' active' : '') + '" onclick="setDevTab(\'' + p[0] + '\')">' + p[1] + '</button>');
  });
  out.push('</div>');

  if (state.devTab === 'wilayah') {
    out.push('<div class="row-between mb-2"><span class="text-muted">' + state.wilayahList.length + ' wilayah terdaftar</span><button type="button" class="btn btn-primary btn-sm" onclick="openWilayahModal()">' + ico('plus', 'ico-sm') + ' Tambah Wilayah</button></div>');
    out.push('<div class="stack">');
    state.wilayahList.forEach(function (w) {
      var st = String(w.Status_Wilayah || 'AKTIF').toUpperCase();
      var bCls = st === 'AKTIF' ? 'b-ok' : (st === 'MAINTENANCE' ? 'b-warn' : 'b-muted');
      out.push('<div class="card" style="padding:12px;">');
      out.push('<div class="row-between"><div><div class="inv-tags"><span class="badge b-purple mono">' + esc(w.ID_Wilayah) + '</span><span class="badge ' + bCls + '">' + esc(st) + '</span><span class="badge b-info">Pool: ' + esc(w.Stok_Pool || w.ID_Wilayah) + '</span></div>');
      out.push('<div style="font-weight:800;font-size:14.5px;margin-top:4px;">' + esc(w.Nama_Wilayah) + '</div>');
      var fLabels = { gudang: 'Gudang', tugas: 'Tugas', personil: 'Personil', laporan: 'Laporan' };
      var fPills = getActiveFeatures(w).map(function (fk) { return '<span class="badge b-muted" style="font-size:10px;">' + (fLabels[fk] || fk) + '</span>'; }).join('');
      out.push('<div class="text-muted">' + esc(w.Kota_Venue || '-') + ' &bull; ' + esc(w.Nama_Acara || '') + (w.Tanggal_Acara && String(w.Nama_Acara || '').indexOf(w.Tanggal_Acara) === -1 ? ' (' + esc(w.Tanggal_Acara) + ')' : '') + '</div>');
      out.push('<div class="inv-tags mt-1">' + fPills + '</div></div></div>');
      out.push('<div class="btn-row mt-2">');
      out.push('<button type="button" class="btn btn-sm btn-secondary" onclick="openWilayahModal(\'' + esc(w.ID_Wilayah) + '\')">Edit</button>');
      if (st !== 'AKTIF') out.push('<button type="button" class="btn btn-sm btn-ok" onclick="setWilayahStatus(\'' + esc(w.ID_Wilayah) + '\',\'AKTIF\')">Aktifkan</button>');
      if (st !== 'ARSIP') out.push('<button type="button" class="btn btn-sm btn-warn" onclick="setWilayahStatus(\'' + esc(w.ID_Wilayah) + '\',\'ARSIP\')">Arsipkan</button>');
      out.push('<button type="button" class="btn btn-sm btn-danger" onclick="openDeleteWilayahModal(\'' + esc(w.ID_Wilayah) + '\')">Hapus</button>');
      out.push('</div></div>');
    });
    out.push('</div>');
  } else if (state.devTab === 'pins') {
    out.push('<div class="row-between mb-2"><span class="text-muted">Kelola nama, peran, wilayah &amp; PIN (ter-hash SHA-256)</span><div class="btn-row"><button type="button" class="btn btn-danger btn-sm" onclick="revokeAllSessions()">Putus Sesi</button><button type="button" class="btn btn-primary btn-sm" onclick="openPinModal()">' + ico('plus', 'ico-sm') + ' Akses</button></div></div>');
    out.push('<div class="stack">');
    state.devPins.forEach(function (p) {
      var headName = p.nama ? esc(p.nama) + ' <span class="text-muted" style="font-weight:600;font-size:12px;">(' + esc(p.label) + ')</span>' : esc(p.label) + ' <span class="text-muted" style="font-weight:500;font-size:11px;">&bull; PIN bersama</span>';
      var wBadges = String(p.wilayah || '').toUpperCase() === 'ALL'
        ? '<span class="badge b-info mono">SEMUA WILAYAH</span>'
        : String(p.wilayah || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) { return '<span class="badge b-muted mono">' + esc(x) + '</span>'; }).join('');
      var legTag = p.legacy_admin ? '<span class="badge b-warn">Eks Admin &rarr; ubah</span>' : '';
      out.push('<div class="card" style="padding:11px 12px;"><div class="row-between"><div><div class="inv-tags"><span class="badge ' + roleBadgeClass(p.role) + '">' + esc(roleLabel(p.role)) + '</span>' + wBadges + legTag + (!p.active ? '<span class="badge b-danger">NONAKTIF</span>' : '') + '</div><div style="font-weight:700;font-size:13.5px;margin-top:3px;">' + headName + '</div><div class="text-muted" style="font-size:10.5px;">ID: ' + esc(p.id) + (p.updated_at ? ' &bull; Update: ' + esc(p.updated_at) : '') + '</div></div><button type="button" class="btn btn-sm btn-secondary" onclick="openPinModal(\'' + esc(p.id) + '\')">Ganti / Edit</button></div></div>');
    });
    out.push('</div>');
  } else if (state.devTab === 'konfig') {
    var cg = (state.devHealth && state.devHealth.config_global) ? state.devHealth.config_global : state.konfig;
    var cw = (state.devHealth && state.devHealth.config_by_wilayah && state.devHealth.config_by_wilayah[state.activeWilayah]) ? state.devHealth.config_by_wilayah[state.activeWilayah] : {};
    out.push('<form class="card" onsubmit="submitDevConfig(event)">');
    out.push('<div class="grid-2"><div class="field"><label class="label">Maintenance Mode</label><select id="cfgMaint" class="select"><option value="OFF"' + (cg.MAINTENANCE_MODE !== 'ON' ? ' selected' : '') + '>OFF (Normal)</option><option value="ON"' + (cg.MAINTENANCE_MODE === 'ON' ? ' selected' : '') + '>ON (Kunci Non-Dev)</option></select></div>');
    out.push('<div class="field"><label class="label">Sembunyikan WA u/ Kru</label><select id="cfgHideWa" class="select"><option value="ON"' + (cg.HIDE_WA_FOR_KRU === 'ON' ? ' selected' : '') + '>ON (Tersembunyi)</option><option value="OFF"' + (cg.HIDE_WA_FOR_KRU !== 'ON' ? ' selected' : '') + '>OFF (Terlihat)</option></select></div></div>');
    out.push('<div class="field"><label class="label">Banner Pengumuman Global</label><input type="text" id="cfgBannerAll" class="input" value="' + esc(cg.PENGUMUMAN_BANNER || '') + '" placeholder="Kosongkan untuk menonaktifkan"></div>');
    out.push('<div class="field"><label class="label">Banner Khusus ' + esc(state.activeWilayah) + '</label><input type="text" id="cfgBannerW" class="input" value="' + esc(cw.PENGUMUMAN_BANNER || '') + '" placeholder="Opsional khusus wilayah aktif"></div>');
    out.push('<div class="grid-2"><div class="field"><label class="label">Cache TTL (detik)</label><input type="number" id="cfgCache" class="input" min="15" max="180" value="' + esc(cg.CACHE_TTL_DETIK || 45) + '"></div>');
    out.push('<div class="field"><label class="label">Session TTL (jam)</label><input type="number" id="cfgSess" class="input" min="1" max="72" value="' + esc(cg.SESSION_TTL_JAM || 12) + '"></div></div>');
    out.push('<div class="grid-2"><div class="field"><label class="label">Ambang Stok Tipis (0-1)</label><input type="number" id="cfgLow" class="input" step="0.05" min="0" max="1" value="' + esc(cg.LOW_STOCK_RATIO || 0.2) + '"></div>');
    out.push('<div class="field"><label class="label">Maks Log di Kartu</label><input type="number" id="cfgMaxLog" class="input" min="2" max="15" value="' + esc(cg.MAX_LOG_KARTU || 6) + '"></div></div>');
    out.push('<button type="submit" id="cfgSaveBtn" class="btn btn-primary btn-lg">Simpan Konfigurasi</button></form>');
  } else if (state.devTab === 'bugs') {
    out.push('<div class="row-between mb-2"><select class="select select-sm" style="max-width:170px;" onchange="state.devBugFilter=this.value;loadDevTabData(\'bugs\')">');
    ['SEMUA', 'BARU', 'DICEK', 'SELESAI', 'DITUTUP'].forEach(function (s) {
      out.push('<option value="' + s + '"' + (state.devBugFilter === s ? ' selected' : '') + '>' + s + '</option>');
    });
    out.push('</select><button type="button" class="btn btn-sm btn-secondary" onclick="loadDevTabData(\'bugs\')">Refresh</button></div>');
    if (!state.devBugs.length) {
      out.push('<div class="state-box"><h4>Inbox bug kosong</h4><p>Belum ada laporan masuk pada status ini.</p></div>');
    } else {
      out.push('<div class="stack">');
      var bMap = { BARU: 'b-danger', DICEK: 'b-warn', SELESAI: 'b-ok', DITUTUP: 'b-muted' };
      state.devBugs.forEach(function (b) {
        out.push('<div class="card" style="padding:12px;"><div class="inv-tags"><span class="badge ' + (bMap[b.Status] || 'b-muted') + '">' + esc(b.Status) + '</span><span class="badge b-info">' + esc(b.Kategori) + '</span><span class="badge b-muted">' + esc(b.ID_Wilayah) + '</span><span class="badge b-muted">' + esc(b.Prioritas) + '</span></div>');
        out.push('<p style="font-size:13px;font-weight:600;margin:6px 0 3px;">' + esc(b.Deskripsi) + '</p>');
        out.push('<div class="text-muted" style="font-size:11px;">' + esc(b.Pelapor) + ' (' + esc(b.Peran) + ') &bull; ' + esc(b.Waktu) + ' &bull; ' + esc(b.Info_Perangkat) + '</div>');
        if (b.Catatan_Developer) out.push('<div class="text-muted mt-1" style="font-size:11.5px;"><strong>Dev:</strong> ' + esc(b.Catatan_Developer) + '</div>');
        out.push('<div class="btn-row mt-2"><button type="button" class="btn btn-sm btn-warn" onclick="updateBugStatus(\'' + esc(b.ID_Laporan) + '\',\'DICEK\')">Dicek</button><button type="button" class="btn btn-sm btn-ok" onclick="updateBugStatus(\'' + esc(b.ID_Laporan) + '\',\'SELESAI\')">Selesai</button><button type="button" class="btn btn-sm btn-secondary" onclick="updateBugStatus(\'' + esc(b.ID_Laporan) + '\',\'DITUTUP\')">Tutup</button></div></div>');
      });
      out.push('</div>');
    }
  } else if (state.devTab === 'diag') {
    var h = state.devHealth;
    out.push('<div class="card mb-2"><h3 style="font-size:14px;font-weight:800;margin-bottom:8px;">Kesehatan Server &amp; Cache</h3>');
    out.push('<div class="btn-row mb-2"><button type="button" class="btn btn-sm btn-info" onclick="runPingTest()">Tes Ping API</button><button type="button" class="btn btn-sm btn-warn" onclick="clearServerCache()">Clear Server Cache</button><button type="button" class="btn btn-sm btn-secondary" onclick="clearBrowserCache()">Reset Cache HP</button><button type="button" class="btn btn-sm btn-ok" onclick="downloadBackupJSON()">' + ico('download', 'ico-sm') + ' Backup JSON</button></div>');
    out.push('<div id="pingOut" class="text-muted mb-2"></div>');
    if (h) {
      out.push('<div class="prog-top"><span>Pemakaian Sel: ' + esc(h.spreadsheet_name) + '</span><span class="prog-meta">' + h.total_cells.toLocaleString('id-ID') + ' / 10.000.000 (' + h.cell_pct + '%)</span></div><div class="prog-track mb-2"><div class="prog-fill" style="width:' + Math.min(100, Math.max(1, h.cell_pct)) + '%"></div></div>');
      out.push('<div class="tbl-wrap"><table class="tbl" style="min-width:300px;"><thead><tr><th>Sheet</th><th>Baris Data</th><th>Max Baris</th><th>Kolom</th></tr></thead><tbody>');
      h.sheets.forEach(function (s) { out.push('<tr><td><strong>' + esc(s.name) + '</strong></td><td>' + s.data_rows + '</td><td>' + s.max_rows + '</td><td>' + s.max_cols + '</td></tr>'); });
      out.push('</tbody></table></div>');
    } else {
      out.push('<p class="text-muted">Memuat diagnostik...</p>');
    }
    out.push('</div>');

    // Reset Akhir Acara
    out.push('<form class="card" style="border-color:var(--danger);" onsubmit="submitResetEvent(event)"><h3 class="c-danger" style="font-size:14px;font-weight:800;margin-bottom:4px;">Reset Akhir Acara (' + esc(state.activeWilayah) + ')</h3><p class="text-muted mb-2">Gunakan setelah acara selesai &amp; PDF/backup sudah diunduh. Semua tercatat ke Log_Aktivitas.</p>');
    out.push('<label class="check-row"><input type="checkbox" id="rstPinj"> Reset semua <em>Sedang_Dipakai</em> &amp; histori kartu ke 0 (pool ' + esc(state.stockPool) + ')</label>');
    out.push('<label class="check-row"><input type="checkbox" id="rstTgs"> Reset status semua tugas ' + esc(state.activeWilayah) + ' kembali ke BELUM (0%)</label>');
    out.push('<label class="check-row"><input type="checkbox" id="rstDelTgs"> Hapus permanen semua baris tugas ' + esc(state.activeWilayah) + '</label>');
    out.push('<div class="field mt-2"><label class="label">Ketik ulang <span class="mono">' + esc(state.activeWilayah) + '</span> untuk konfirmasi</label><input type="text" id="rstConfirm" class="input" style="text-transform:uppercase;" required></div>');
    out.push('<button type="submit" id="rstBtn" class="btn btn-danger-solid btn-lg">Jalankan Reset Acara</button></form>');
  }
  el.innerHTML = out.join('');
}

/* ---------- DEVELOPER ACTIONS ---------- */
function openWilayahModal(id) {
  document.getElementById('formWilayah').reset();
  var idInp = document.getElementById('mwId');
  var fList = ['gudang', 'tugas', 'personil', 'laporan'];
  if (id) {
    var w = state.wilayahList.find(function (x) { return x.ID_Wilayah === id; });
    if (!w) return;
    document.getElementById('mwTitle').textContent = 'Edit Wilayah: ' + w.ID_Wilayah;
    document.getElementById('mwIsEdit').value = '1';
    idInp.value = w.ID_Wilayah;
    idInp.readOnly = true;
    document.getElementById('mwStatus').value = w.Status_Wilayah || 'AKTIF';
    document.getElementById('mwNama').value = w.Nama_Wilayah || '';
    document.getElementById('mwKota').value = w.Kota_Venue || '';
    document.getElementById('mwPool').value = w.Stok_Pool || w.ID_Wilayah;
    document.getElementById('mwAcara').value = w.Nama_Acara || '';
    document.getElementById('mwTanggal').value = w.Tanggal_Acara || '';
    document.getElementById('mwKoord').value = w.Koordinator || '';
    document.getElementById('mwWa').value = w.No_WA_Koordinator || '';
    document.getElementById('mwZona').value = w.Zona_Tersedia || '';
    document.getElementById('mwShift').value = w.Shift_Tersedia || 'Pagi, Siang, Sore, Full Day';
    document.getElementById('mwCat').value = w.Catatan || '';
    fList = getActiveFeatures(w);
    document.getElementById('mwAutoPinWrap').classList.add('hidden');
  } else {
    document.getElementById('mwTitle').textContent = 'Tambah Wilayah Baru';
    document.getElementById('mwIsEdit').value = '0';
    idInp.value = '';
    idInp.readOnly = false;
    document.getElementById('mwAutoPinWrap').classList.remove('hidden');
    document.getElementById('mwAutoPin').checked = true;
  }
  document.getElementById('mwFitGudang').checked = fList.indexOf('gudang') !== -1;
  document.getElementById('mwFitTugas').checked = fList.indexOf('tugas') !== -1;
  document.getElementById('mwFitPersonil').checked = fList.indexOf('personil') !== -1;
  document.getElementById('mwFitLaporan').checked = fList.indexOf('laporan') !== -1;
  openModal('modalWilayah');
}

function submitWilayah(ev) {
  ev.preventDefault();
  var pickedFitur = [];
  if (document.getElementById('mwFitGudang').checked) pickedFitur.push('gudang');
  if (document.getElementById('mwFitTugas').checked) pickedFitur.push('tugas');
  if (document.getElementById('mwFitPersonil').checked) pickedFitur.push('personil');
  if (document.getElementById('mwFitLaporan').checked) pickedFitur.push('laporan');
  if (!pickedFitur.length) {
    showToast('Pilih minimal 1 menu aktif untuk wilayah ini.', 'err');
    return;
  }
  var isEdit = document.getElementById('mwIsEdit').value === '1';
  var item = {
    ID_Wilayah: document.getElementById('mwId').value.trim().toUpperCase(),
    Status_Wilayah: document.getElementById('mwStatus').value,
    Nama_Wilayah: document.getElementById('mwNama').value.trim(),
    Kota_Venue: document.getElementById('mwKota').value.trim(),
    Stok_Pool: document.getElementById('mwPool').value.trim().toUpperCase(),
    Nama_Acara: document.getElementById('mwAcara').value.trim(),
    Tanggal_Acara: document.getElementById('mwTanggal').value.trim(),
    Koordinator: document.getElementById('mwKoord').value.trim(),
    No_WA_Koordinator: document.getElementById('mwWa').value.trim(),
    Zona_Tersedia: document.getElementById('mwZona').value.trim(),
    Shift_Tersedia: document.getElementById('mwShift').value.trim(),
    Fitur_Aktif: pickedFitur.join(','),
    Catatan: document.getElementById('mwCat').value.trim()
  };
  var btn = document.getElementById('mwSubmit');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';
  apiCall({ action: 'dev_save_wilayah', item: item, auto_pins: !isEdit && document.getElementById('mwAutoPin').checked }).then(function (res) {
    closeModal('modalWilayah', true);
    showToast(res.message || 'Wilayah disimpan.');
    if (res.data && res.data.created_pins && res.data.created_pins.length) {
      var lines = res.data.created_pins.map(function (p) { return p.label + ' (' + roleLabel(p.role) + '): ' + p.pin; });
      document.getElementById('minfTitle').textContent = 'Catat PIN Baru (' + item.ID_Wilayah + ')';
      document.getElementById('minfBody').innerHTML = '<p class="text-muted mb-2">PIN ini hanya ditampilkan <strong>satu kali</strong> karena disimpan dalam bentuk hash terenkripsi:</p><div class="code-box mono" style="white-space:pre-line;">' + esc(lines.join('\n')) + '</div><button type="button" class="btn btn-secondary btn-block mt-2" onclick="copyText(\'' + escJs(lines.join(' | ')) + '\')">Salin Semua PIN</button>';
      openModal('modalInfo');
    }
    loadBundle(true, false);
    loadDashboardAll();
  }).catch(function (e) {
    showToast(e.message || 'Gagal.', 'err');
  }).then(function () {
    btn.disabled = false;
    btn.textContent = 'Simpan Wilayah';
  });
}

function setWilayahStatus(id, st) {
  apiCall({ action: 'dev_set_wilayah_status', id_wilayah: id, status: st }).then(function (r) {
    showToast(r.message);
    loadBundle(true, false);
    loadDashboardAll();
  }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); });
}

function openDeleteWilayahModal(id) {
  document.getElementById('formDeleteWilayah').reset();
  document.getElementById('mdwId').value = id;
  document.getElementById('mdwCodeHint').textContent = id;
  document.getElementById('mdwSummary').textContent = 'Memeriksa data terkait ' + id + '...';
  document.getElementById('mdwMoveWrap').classList.add('hidden');
  var others = state.wilayahList.filter(function (w) { return w.ID_Wilayah !== id; });
  document.getElementById('mdwMoveTo').innerHTML = others.map(function (w) { return '<option value="' + esc(w.ID_Wilayah) + '">' + esc(w.ID_Wilayah + ' — ' + w.Nama_Wilayah) + '</option>'; }).join('');
  openModal('modalDeleteWilayah');
  apiCall({ action: 'dev_delete_wilayah', id_wilayah: id, mode: 'check' }).then(function (r) {
    var c = r.data.counts;
    document.getElementById('mdwSummary').innerHTML = '<strong>Data terikat ke ' + esc(id) + ':</strong><br>&bull; Inventaris eksklusif: ' + c.inventaris_eksklusif + '<br>&bull; Personil: ' + c.personil + '<br>&bull; Tugas: ' + c.tugas + '<br><span style="font-size:11px;">(Stok pool bersama seperti SMG tidak ikut terhapus.)</span>';
  }).catch(function (e) { document.getElementById('mdwSummary').textContent = e.message; });
}

function onDeleteWilayahMode() {
  document.getElementById('mdwMoveWrap').classList.toggle('hidden', document.getElementById('mdwMode').value !== 'move');
}

function submitDeleteWilayah(ev) {
  ev.preventDefault();
  var id = document.getElementById('mdwId').value;
  var btn = document.getElementById('mdwSubmit');
  btn.disabled = true;
  btn.textContent = 'Menghapus...';
  apiCall({
    action: 'dev_delete_wilayah',
    id_wilayah: id,
    mode: document.getElementById('mdwMode').value,
    move_to: document.getElementById('mdwMoveTo').value,
    confirm_id: document.getElementById('mdwConfirm').value.trim().toUpperCase()
  }).then(function (r) {
    closeModal('modalDeleteWilayah', true);
    showToast(r.message);
    if (state.activeWilayah === id) {
      var other = state.wilayahList.find(function (w) { return w.ID_Wilayah !== id; });
      state.activeWilayah = other ? other.ID_Wilayah : '';
    }
    loadBundle(true, false);
    loadDashboardAll();
  }).catch(function (e) {
    showToast(e.message || 'Gagal menghapus.', 'err');
  }).then(function () {
    btn.disabled = false;
    btn.textContent = 'Hapus Permanen';
  });
}

function renderWilayahCheckboxes(selectedStr) {
  var box = document.getElementById('mpnWilayahChecks');
  if (!box) return;
  var raw = String(selectedStr || '').trim().toUpperCase();
  var isAll = raw === 'ALL';
  var selSet = {};
  var extraIds = [];
  if (!isAll && raw) {
    raw.split(',').forEach(function (x) {
      var k = x.trim();
      if (k) selSet[k] = true;
    });
  }
  var knownSet = {};
  var html = ['<label class="check-opt all-opt"><span class="check-opt-l"><input type="checkbox" id="mpnWilAll"' + (isAll ? ' checked' : '') + ' onchange="toggleAllWilayahChecks(this.checked)"><span>Semua Wilayah (ALL)</span></span></label>'];
  state.wilayahList.forEach(function (w) {
    var wid = String(w.ID_Wilayah).toUpperCase();
    knownSet[wid] = true;
    var chk = isAll || !!selSet[wid];
    var st = String(w.Status_Wilayah || 'AKTIF').toUpperCase();
    var stBadge = st !== 'AKTIF' ? '<span class="badge b-muted" style="font-size:9.5px;">' + esc(st) + '</span>' : '';
    html.push('<label class="check-opt' + (isAll ? ' disabled' : '') + '"><span class="check-opt-l"><input type="checkbox" name="mpnWilItem" value="' + esc(wid) + '"' + (chk ? ' checked' : '') + (isAll ? ' disabled' : '') + ' onchange="onSingleWilayahCheck()"><span><strong class="mono">' + esc(wid) + '</strong> &mdash; ' + esc(w.Nama_Wilayah) + '</span></span>' + stBadge + '</label>');
  });
  Object.keys(selSet).forEach(function (k) {
    if (!knownSet[k]) extraIds.push(k);
  });
  extraIds.forEach(function (wid) {
    html.push('<label class="check-opt"><span class="check-opt-l"><input type="checkbox" name="mpnWilItem" value="' + esc(wid) + '" checked onchange="onSingleWilayahCheck()"><span class="mono">' + esc(wid) + '</span></span><span class="badge b-warn" style="font-size:9.5px;">Lainnya</span></label>');
  });
  box.innerHTML = html.join('');
}

function toggleAllWilayahChecks(checked) {
  var items = document.querySelectorAll('#mpnWilayahChecks input[name="mpnWilItem"]');
  for (var i = 0; i < items.length; i++) {
    items[i].checked = checked;
    items[i].disabled = checked;
    if (items[i].closest) {
      var lbl = items[i].closest('.check-opt');
      if (lbl) lbl.classList.toggle('disabled', checked);
    }
  }
}

function onSingleWilayahCheck() {
  var allBox = document.getElementById('mpnWilAll');
  if (allBox && allBox.checked) allBox.checked = false;
}

function getSelectedWilayahAccess() {
  if (document.getElementById('mpnRole').value === 'DEVELOPER') return 'ALL';
  var allBox = document.getElementById('mpnWilAll');
  if (allBox && allBox.checked) return 'ALL';
  var items = document.querySelectorAll('#mpnWilayahChecks input[name="mpnWilItem"]:checked');
  var out = [];
  for (var i = 0; i < items.length; i++) out.push(items[i].value);
  return out.join(',');
}

function openPinModal(id) {
  document.getElementById('formPin').reset();
  var pdl = document.getElementById('personilPinDatalist');
  if (pdl) {
    pdl.innerHTML = state.personil.map(function (pr) {
      return '<option value="' + esc(pr.Nama_Lengkap) + '">';
    }).join('');
  }
  var selWil = state.activeWilayah || '';
  if (id) {
    var p = state.devPins.find(function (x) { return x.id === id; });
    if (!p) return;
    document.getElementById('mpnTitle').textContent = 'Edit Akses Personil';
    document.getElementById('mpnId').value = p.id;
    document.getElementById('mpnNama').value = p.nama || '';
    document.getElementById('mpnLabel').value = p.label;
    document.getElementById('mpnRole').value = (p.role === 'DEVELOPER' || p.role === 'PENGAWAS') ? p.role : 'KRU';
    document.getElementById('mpnActive').value = p.active ? '1' : '0';
    selWil = p.wilayah || '';
    document.getElementById('mpnPinLabel').textContent = 'PIN Baru (kosongkan jika tidak ganti)';
    document.getElementById('mpnDeleteBtn').classList.remove('hidden');
  } else {
    document.getElementById('mpnTitle').textContent = 'Tambah Akses Personil';
    document.getElementById('mpnId').value = '';
    document.getElementById('mpnRole').value = 'KRU';
    document.getElementById('mpnPinLabel').textContent = 'Kata Sandi / PIN Baru (min. 4 karakter)';
    document.getElementById('mpnDeleteBtn').classList.add('hidden');
  }
  renderWilayahCheckboxes(selWil);
  onPinRoleChange();
  openModal('modalPin');
}

function onPinRoleChange() {
  var isDev = document.getElementById('mpnRole').value === 'DEVELOPER';
  document.getElementById('mpnWilayahWrap').classList.toggle('hidden', isDev);
  document.getElementById('mpnDevAllNote').classList.toggle('hidden', !isDev);
}

function submitPin(ev) {
  ev.preventDefault();
  var wilVal = getSelectedWilayahAccess();
  if (!wilVal) {
    showToast('Centang minimal 1 wilayah yang diizinkan.', 'err');
    return;
  }
  var btn = document.getElementById('mpnSubmit');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';
  var editId = document.getElementById('mpnId').value;
  var editNama = document.getElementById('mpnNama').value.trim();
  var editLabel = document.getElementById('mpnLabel').value.trim();
  var editRole = document.getElementById('mpnRole').value;
  var prevPin = editId ? state.devPins.find(function (x) { return x.id === editId; }) : null;
  apiCall({
    action: 'dev_save_pin',
    item: {
      id: editId,
      nama: editNama,
      label: editLabel,
      role: editRole,
      active: document.getElementById('mpnActive').value === '1',
      wilayah: wilVal,
      new_pin: document.getElementById('mpnNewPin').value.trim()
    }
  }).then(function (r) {
    if (state.session && editId && (state.session.pid === editId || (!state.session.pid && prevPin && prevPin.label === state.session.label && prevPin.role === state.session.role))) {
      state.session.nama = editNama;
      state.session.label = editLabel;
      safeSetJSON('app_session_v4', state.session);
      renderHeaderMeta();
    }
    closeModal('modalPin', true);
    showToast(r.message);
    loadDevTabData('pins');
  }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); })
    .then(function () { btn.disabled = false; btn.textContent = 'Simpan Akses'; });
}

function deletePinFromModal() {
  var id = document.getElementById('mpnId').value;
  if (!id || !confirm('Hapus akses PIN ini?')) return;
  closeModal('modalPin', true);
  apiCall({ action: 'dev_delete_pin', id: id }).then(function (r) { showToast(r.message); loadDevTabData('pins'); }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); });
}

function revokeAllSessions() {
  if (!confirm('Putus semua sesi login aktif di semua HP (termasuk Anda)?')) return;
  apiCall({ action: 'dev_revoke_sessions' }).then(function (r) { forceLogout(r.message); }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); });
}

function submitDevConfig(ev) {
  ev.preventDefault();
  var btn = document.getElementById('cfgSaveBtn');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';
  var updates = [
    { key: 'MAINTENANCE_MODE', wilayah: 'ALL', value: document.getElementById('cfgMaint').value },
    { key: 'HIDE_WA_FOR_KRU', wilayah: 'ALL', value: document.getElementById('cfgHideWa').value },
    { key: 'PENGUMUMAN_BANNER', wilayah: 'ALL', value: document.getElementById('cfgBannerAll').value },
    { key: 'PENGUMUMAN_BANNER', wilayah: state.activeWilayah, value: document.getElementById('cfgBannerW').value },
    { key: 'CACHE_TTL_DETIK', wilayah: 'ALL', value: document.getElementById('cfgCache').value },
    { key: 'SESSION_TTL_JAM', wilayah: 'ALL', value: document.getElementById('cfgSess').value },
    { key: 'LOW_STOCK_RATIO', wilayah: 'ALL', value: document.getElementById('cfgLow').value },
    { key: 'MAX_LOG_KARTU', wilayah: 'ALL', value: document.getElementById('cfgMaxLog').value }
  ];
  apiCall({ action: 'dev_set_config', updates: updates }).then(function (r) {
    showToast(r.message);
    loadBundle(true, false);
    loadDevTabData('konfig');
  }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); })
    .then(function () { btn.disabled = false; btn.textContent = 'Simpan Konfigurasi'; });
}

function updateBugStatus(id, st) {
  var note = prompt('Catatan developer (opsional):', '');
  if (note === null) return;
  apiCall({ action: 'dev_update_bug', id: id, Status: st, Catatan_Developer: note }).then(function (r) {
    showToast(r.message);
    loadDevTabData('bugs');
  }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); });
}

function runPingTest() {
  var t0 = Date.now();
  var out = document.getElementById('pingOut');
  if (out) out.textContent = 'Mengukur latensi...';
  apiCall({ action: 'ping' }).then(function (r) {
    if (out) out.textContent = 'Respon OK: ' + (Date.now() - t0) + ' ms • Waktu server: ' + r.data.server_time;
  }).catch(function (e) { if (out) out.textContent = 'Gagal: ' + e.message; });
}

function clearServerCache() {
  apiCall({ action: 'dev_clear_cache' }).then(function (r) { showToast(r.message); loadDevTabData('diag'); }).catch(function (e) { showToast(e.message || 'Gagal.', 'err'); });
}

function clearBrowserCache() {
  if (!confirm('Hapus cache lokal di browser ini? (Antrean offline & sesi login tetap dipertahankan.)')) return;
  Object.keys(localStorage).forEach(function (k) { if (k.indexOf('cache_bundle_') === 0) localStorage.removeItem(k); });
  if ('caches' in window) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); });
  showToast('Cache browser dibersihkan.');
  loadBundle(true, false);
}

function downloadBackupJSON() {
  showToast('Menyiapkan backup penuh...');
  apiCall({ action: 'dev_export_backup' }).then(function (r) {
    var blob = new Blob([JSON.stringify(r.data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Backup_DeptKebersihan_' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    showToast('Backup JSON diunduh.');
  }).catch(function (e) { showToast(e.message || 'Gagal backup.', 'err'); });
}

function submitResetEvent(ev) {
  ev.preventDefault();
  var btn = document.getElementById('rstBtn');
  btn.disabled = true;
  btn.textContent = 'Memproses...';
  apiCall({
    action: 'dev_reset_event',
    id_wilayah: state.activeWilayah,
    reset_pinjaman: document.getElementById('rstPinj').checked,
    reset_tugas: document.getElementById('rstTgs').checked,
    hapus_tugas: document.getElementById('rstDelTgs').checked,
    confirm_id: document.getElementById('rstConfirm').value.trim().toUpperCase()
  }).then(function (r) {
    showToast(r.message);
    loadBundle(true, false);
    loadDashboardAll();
  }).catch(function (e) { showToast(e.message || 'Gagal reset.', 'err'); })
    .then(function () { btn.disabled = false; btn.textContent = 'Jalankan Reset Acara'; });
}

/* ---------- REPORT BUG IN-APP ---------- */
function openBugModal() {
  document.getElementById('formBug').reset();
  document.getElementById('mbPelapor').value = getUserDisplayName();
  openModal('modalBug');
}

function submitBug(ev) {
  ev.preventDefault();
  var btn = document.getElementById('mbSubmit');
  btn.disabled = true;
  btn.textContent = 'Mengirim...';
  var devInfo = (navigator.onLine === false ? 'Offline' : 'Online') + ' | ' + window.innerWidth + 'x' + window.innerHeight + ' | ' + (navigator.userAgent || '').slice(0, 90);
  apiCall({
    action: 'report_bug',
    wilayah_id: state.activeWilayah,
    kategori: document.getElementById('mbKat').value,
    prioritas: document.getElementById('mbPrio').value,
    pelapor: document.getElementById('mbPelapor').value.trim(),
    deskripsi: document.getElementById('mbDesc').value.trim(),
    device_info: devInfo,
    versi: APP_CONFIG.VERSION
  }).then(function (r) {
    closeModal('modalBug', true);
    showToast(r.message);
  }).catch(function (e) { showToast(e.message || 'Gagal mengirim laporan.', 'err'); })
    .then(function () { btn.disabled = false; btn.textContent = 'Kirim Laporan'; });
}

/* ---------- WHATSAPP RECAP & LAZY-LOAD PDF ---------- */
function copyText(txt) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(function () { showToast('Berhasil disalin!'); }).catch(function () { fallbackCopy(txt); });
  } else fallbackCopy(txt);
}
function fallbackCopy(txt) {
  var ta = document.createElement('textarea');
  ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); showToast('Berhasil disalin!'); } catch (e) { showToast('Gagal menyalin otomatis.', 'warn'); }
  document.body.removeChild(ta);
}

function copyWhatsAppRecap() {
  var lines = [
    '*REKAP DEPT. KEBERSIHAN — ' + state.activeWilayah + '*',
    (state.wilayahObj ? state.wilayahObj.Nama_Wilayah + ' | ' : '') + new Date().toLocaleString('id-ID')
  ];
  if (isFeatureOn('tugas')) {
    var tAll = state.tugas.length;
    var tDone = state.tugas.filter(function (t) { return t.Status === 'SELESAI'; }).length;
    var avg = tAll ? Math.round(state.tugas.reduce(function (s, t) { return s + t.Progress_Persen; }, 0) / tAll) : 0;
    var kendala = state.tugas.filter(function (t) { return t.Status === 'KENDALA'; });
    lines.push('');
    lines.push('*Progress Tugas:* ' + avg + '% (' + tDone + '/' + tAll + ' selesai)');
    lines.push(kendala.length ? '*Kendala (' + kendala.length + '):*\n' + kendala.map(function (t) { return '- ' + t.Area_Tugas + ' (' + t.Nama_Kru + '): ' + (t.Catatan_Lapangan || '-'); }).join('\n') : '*Kendala:* Nihil');
  }
  if (isFeatureOn('gudang')) {
    var pinjam = state.inventaris.filter(function (i) { return i.Sedang_Dipakai > 0; });
    var low = state.inventaris.filter(isLowStock);
    lines.push('');
    lines.push(pinjam.length ? '*Alat Belum Kembali (' + pinjam.length + '):*\n' + pinjam.map(function (i) { return '- ' + i.Nama_Barang + ': ' + fmtNum(i.Sedang_Dipakai) + ' ' + i.Satuan + ' (' + (i.Lokasi_Box || 'Tanpa Box') + ')'; }).join('\n') : '*Alat Belum Kembali:* Nihil');
    lines.push('');
    lines.push(low.length ? '*Stok Habis / Menipis (' + low.length + '):*\n' + low.slice(0, 15).map(function (i) { return '- ' + i.Nama_Barang + ': sisa ' + fmtNum(i.Sisa_Stok) + ' ' + i.Satuan; }).join('\n') : '*Stok Menipis:* Aman');
  }
  copyText(lines.join('\n'));
}

function loadScript(src) {
  return new Promise(function (resolve, reject) {
    var s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = function () { reject(new Error('Gagal memuat modul PDF. Pastikan online.')); };
    document.head.appendChild(s);
  });
}

function ensurePDF() {
  if (state.pdfLoaded && window.jspdf) return Promise.resolve();
  showToast('Memuat modul PDF...');
  return loadScript(APP_CONFIG.JSPDF_URL).then(function () { return loadScript(APP_CONFIG.AUTOTABLE_URL); }).then(function () { state.pdfLoaded = true; });
}

function generatePDF(type) {
  ensurePDF().then(function () {
    var doc = new window.jspdf.jsPDF();
    var wTitle = state.activeWilayah + (state.wilayahObj ? ' — ' + state.wilayahObj.Nama_Wilayah : '');
    var acara = state.wilayahObj ? (state.wilayahObj.Nama_Acara + ' ' + state.wilayahObj.Tanggal_Acara) : '';
    var tgl = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    function drawHeader(subTitle) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(15);
      doc.text('DEPARTEMEN KEBERSIHAN (' + state.activeWilayah + ')', 105, 16, { align: 'center' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
      doc.text(wTitle + (acara ? '  |  ' + acara : ''), 105, 22, { align: 'center' });
      doc.line(14, 26, 196, 26);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text(subTitle, 14, 34);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text('Tanggal cetak: ' + tgl, 14, 39);
    }

    if (type === 'stok') {
      var onlyBawa = confirm('Cetak HANYA barang "Akan Dibawa" (OK) atau SELURUH Master Inventaris (Cancel)?');
      var rows = state.inventaris.filter(function (i) { return !onlyBawa || i.Dibawa_Ke_Gedung === 'YA'; });
      drawHeader('LAPORAN STOK AKHIR — ' + (onlyBawa ? 'AKAN DIBAWA' : 'MASTER INVENTARIS'));
      var head = [['ID', 'Nama Barang', 'Lokasi / Box', 'Keterangan', 'Total', 'Dipakai', 'SISA']];
      var mapRow = function (i) { return [i.ID_Barang, i.Nama_Barang, (i.Lokasi_Simpan || '-') + (i.Lokasi_Box ? ' / ' + i.Lokasi_Box : ''), i.Keterangan || '-', fmtNum(i.Total_Stok) + ' ' + i.Satuan, fmtNum(i.Sedang_Dipakai), fmtNum(i.Sisa_Stok) + ' ' + i.Satuan]; };
      var alat = rows.filter(function (i) { return i.Kategori === 'Alat / Sabun'; }).map(mapRow);
      var habis = rows.filter(function (i) { return i.Kategori !== 'Alat / Sabun'; }).map(mapRow);
      var y = 44;
      if (alat.length) {
        doc.autoTable({ startY: y, head: head, body: alat, theme: 'grid', headStyles: { fillColor: [15, 118, 110] }, styles: { fontSize: 7.5, cellPadding: 1.8 }, columnStyles: { 6: { fontStyle: 'bold' } } });
        y = doc.lastAutoTable.finalY + 8;
      }
      if (habis.length) {
        doc.autoTable({ startY: y, head: head, body: habis, theme: 'grid', headStyles: { fillColor: [3, 105, 161] }, styles: { fontSize: 7.5, cellPadding: 1.8 }, columnStyles: { 6: { fontStyle: 'bold' } } });
      }
      doc.save('Laporan_Stok_' + state.activeWilayah + '.pdf');
      showToast('PDF Stok diunduh.');
    } else if (type === 'penggunaan') {
      return apiCall({ action: 'get_logs', wilayah_id: state.activeWilayah, aksi: 'SEMUA', limit: 200, offset: 0 }).then(function (r) {
        drawHeader('LAPORAN RIWAYAT AKTIVITAS (LOG PENUH)');
        var body = (r.data.logs || []).map(function (x) { return [x.Waktu, x.Aksi, x.Nama_Barang, x.Jumlah + ' ' + x.Satuan, x.Nama_Kru, (x.Dari_Box || '-') + ' -> ' + (x.Ke_Box || '-'), x.Keterangan || '-']; });
        doc.autoTable({ startY: 44, head: [['Waktu', 'Aksi', 'Barang', 'Jumlah', 'Kru', 'Box', 'Keterangan']], body: body.length ? body : [['-', '-', 'Belum ada transaksi', '-', '-', '-', '-']], theme: 'grid', headStyles: { fillColor: [15, 118, 110] }, styles: { fontSize: 7.5, cellPadding: 1.8 } });
        doc.save('Laporan_Log_' + state.activeWilayah + '.pdf');
        showToast('PDF Riwayat diunduh.');
      });
    } else if (type === 'tugas') {
      drawHeader('LAPORAN PROGRESS TUGAS LAPANGAN');
      var bodyT = state.tugas.map(function (t) { return [t.Zona_Area || '-', t.Area_Tugas, t.Nama_Kru, t.Shift_Waktu, t.Status, t.Progress_Persen + '%', t.Catatan_Lapangan || '-']; });
      doc.autoTable({ startY: 44, head: [['Zona', 'Area / Tugas', 'PJ', 'Shift', 'Status', '%', 'Catatan']], body: bodyT.length ? bodyT : [['-', 'Belum ada tugas', '-', '-', '-', '-', '-']], theme: 'grid', headStyles: { fillColor: [15, 76, 92] }, styles: { fontSize: 7.5, cellPadding: 1.8 } });
      doc.save('Laporan_Progress_Tugas_' + state.activeWilayah + '.pdf');
      showToast('PDF Progress Tugas diunduh.');
    }
  }).catch(function (e) { showToast(e.message || 'Gagal cetak PDF.', 'err'); });
}

/* ---------- MODALS (WITH UNSAVED-CHANGE GUARD) & PULL-TO-REFRESH ---------- */
function setupModalDirtyTracking() {
  document.querySelectorAll('.modal form').forEach(function (f) {
    f.addEventListener('input', function () { f.setAttribute('data-dirty', '1'); });
    f.addEventListener('change', function () { f.setAttribute('data-dirty', '1'); });
  });
}

function openModal(id) {
  var el = document.getElementById(id);
  if (!el) return;
  var f = el.querySelector('form');
  if (f) f.removeAttribute('data-dirty');
  el.classList.remove('hidden');
}

function closeModal(id, force) {
  var el = document.getElementById(id);
  if (!el) return;
  var f = el.querySelector('form');
  if (!force && f && f.getAttribute('data-dirty') === '1') {
    if (!confirm('Ada perubahan yang belum disimpan. Tutup form?')) return;
  }
  if (f) f.removeAttribute('data-dirty');
  el.classList.add('hidden');
}

function closeAllModals(force) {
  document.querySelectorAll('.modal-backdrop:not(.solid)').forEach(function (m) {
    if (!m.classList.contains('hidden')) closeModal(m.id, force);
  });
}

function backdropClose(ev, id) {
  if (ev.target && ev.target.id === id) closeModal(id, false);
}

function isAnyModalOpen() {
  var list = document.querySelectorAll('.modal-backdrop');
  for (var i = 0; i < list.length; i++) if (!list[i].classList.contains('hidden')) return true;
  return false;
}

function setupPullToRefresh() {
  var startY = 0;
  var ptr = document.getElementById('ptrIndicator');
  document.addEventListener('touchstart', function (e) {
    if (window.scrollY === 0 && !isAnyModalOpen() && e.touches.length === 1) startY = e.touches[0].clientY;
    else startY = 0;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (startY > 0 && window.scrollY === 0 && !isAnyModalOpen()) {
      ptr.classList.toggle('show', e.touches[0].clientY - startY > 72);
    }
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (startY > 0) {
      var dist = e.changedTouches[0].clientY - startY;
      ptr.classList.remove('show');
      startY = 0;
      if (dist > 82 && window.scrollY === 0 && !isAnyModalOpen()) refreshCurrentData(true);
    }
  }, { passive: true });
}
