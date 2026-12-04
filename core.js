/* =========================================================
   Imam Connect — Core: storage, auth, helpers, layout
   Data is kept in the browser's localStorage (demo backend).
   ========================================================= */
(function () {
  'use strict';
  const DB_KEY = 'imamconnect.db.v1';
  const SES_KEY = 'imamconnect.session.v1';

  /* ---------- Safe storage (falls back to memory) ---------- */
  const mem = {};
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] ?? null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { mem[k] = v; return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };

  let db;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try { db = JSON.parse(store.get(DB_KEY)); } catch (e) { db = null; }
    if (!db || !db.users || db.version !== window.IC_SEED.version) { db = clone(window.IC_SEED); save(); }
  }
  function save() {
    const ok = store.set(DB_KEY, JSON.stringify(db));
    if (!ok) { try { localStorage.setItem('__t', '1'); } catch (e) { toast('Storage is full — try smaller files (photos/documents).', 'error'); } }
  }
  function resetDemo() { db = clone(window.IC_SEED); save(); store.del(SES_KEY); }
  load();

  /* ---------- Constants ---------- */
  const CATEGORIES = [
    { name: 'Imam', icon: 'mosque', desc: 'Lead salah & guide the community' },
    { name: 'Hafiz & Qur\'an Teacher', icon: 'quran', desc: 'Hifz, tajweed & Taraweeh' },
    { name: 'Madrasah Teacher', icon: 'book', desc: 'Afternoon & full-time madaris' },
    { name: 'Islamic Studies Lecturer', icon: 'grad', desc: 'Schools, institutes & colleges' },
    { name: 'Muadhin', icon: 'adhan', desc: 'Call to prayer' },
    { name: 'Khateeb & Speaker', icon: 'mic', desc: 'Jumu\'ah & community talks' },
    { name: 'Arabic Teacher', icon: 'script', desc: 'Classical & modern Arabic' },
    { name: 'Youth & Community', icon: 'users', desc: 'Youth work, dawah & welfare' },
    { name: 'Administration', icon: 'briefcase', desc: 'Principals, secretaries & admin' }
  ];
  const PROVINCES = ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape'];
  const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Seasonal', 'Volunteer'];
  const INST_TYPES = ['Masjid', 'Madrasah', 'Islamic School', 'Hifz Academy', 'Darul Uloom', 'Islamic Institute', 'Community Organisation', 'Other'];
  const APP_STATUSES = ['submitted', 'shortlisted', 'interview', 'accepted', 'rejected'];

  /* ---------- Icons ---------- */
  const P = {
    mosque: '<path d="M12 2.5v1.5"/><path d="M12 4c-3.2 1.9-5 4-5 6.5h10C17 8 15.2 5.9 12 4z"/><path d="M6 21V10.5h12V21"/><path d="M10 21v-3.5a2 2 0 014 0V21"/><path d="M3 21V8M3 8l-.8 1.5M3 8l.8 1.5M21 21V8M21 8l-.8 1.5M21 8l.8 1.5"/><path d="M1.5 21h21"/>',
    quran: '<path d="M2 6c3-1.5 6.5-1.5 10 .8 3.5-2.3 7-2.3 10-.8v13c-3-1.5-6.5-1.5-10 .8-3.5-2.3-7-2.3-10-.8z"/><path d="M12 6.8v13"/><path d="M4 19l3-4M20 19l-3-4"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5z"/><path d="M4 19.5A2.5 2.5 0 006.5 22H20v-5"/><path d="M9 7h7M9 11h5"/>',
    grad: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.2 9 2.2 12 0v-5"/><path d="M22 10v6"/>',
    adhan: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0014 0M12 17v5M8 22h8"/>',
    script: '<path d="M4 7c2-2 5-2 6 0s1 5-2 6"/><path d="M14 4v9c0 2 1 3 3 3h3"/><circle cx="7" cy="18" r="1"/><circle cx="10" cy="18" r="1"/><path d="M3 21h18"/>',
    users: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 014-4h6a4 4 0 014 4v2"/><path d="M16 3.1a4 4 0 010 7.8M22 21v-2a4 4 0 00-3-3.9"/>',
    user: '<circle cx="12" cy="8" r="4.5"/><path d="M3.5 21a8.5 8.5 0 0117 0"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2M2 13h20"/>',
    building: '<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6M9 11h.01M15 11h.01"/>',
    pin: '<path d="M12 22s7-7.5 7-13a7 7 0 10-14 0c0 5.5 7 13 7 13z"/><circle cx="12" cy="9" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    search: '<circle cx="11" cy="11" r="7.5"/><path d="M21 21l-4.5-4.5"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9.5"/><path d="M8 12l3 3 5-6"/>',
    shield: '<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    msg: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
    file: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
    upload: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 010 19M12 2.5a14.5 14.5 0 000 19"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
    star: '<path d="M12 2l2.4 4.2L19 4.9l-1.3 4.7L22 12l-4.3 2.4L19 19.1l-4.6-1.3L12 22l-2.4-4.2L5 19.1l1.3-4.7L2 12l4.3-2.4L5 4.9l4.6 1.3z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 000-7.8z"/>',
    alert: '<path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0zM12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4M12 8h.01"/>',
    filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    lock: '<rect x="4" y="11" width="16" height="11" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.5-6.9A2 2 0 0016.7 4H7.3a2 2 0 00-1.8 1.1z"/>'
  };
  function icon(name, cls) { return `<svg class="icon ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`; }
  const LOGO = `<svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="#c9a14a" stroke-width="1.6"><rect x="10" y="10" width="28" height="28" rx="1.5"/><rect x="10" y="10" width="28" height="28" rx="1.5" transform="rotate(45 24 24)"/></g><circle cx="24" cy="24" r="10.5" fill="#0f4a39" stroke="#e6cf8f" stroke-width="1.2"/><path d="M24 15.5c-3 1.8-4.8 3.8-4.8 6.3h9.6c0-2.5-1.8-4.5-4.8-6.3z" fill="#e6cf8f"/><rect x="19.2" y="22.3" width="9.6" height="6.2" fill="#e6cf8f"/><path d="M22.6 28.5v-2.2a1.4 1.4 0 012.8 0v2.2" fill="#0f4a39"/><path d="M24 13.2v2" stroke="#e6cf8f" stroke-width="1.2"/></svg>`;
  const STAR8 = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l2.6 4.7L19.8 4.2l-1.5 5.2L23 12l-4.7 2.6 1.5 5.2-5.2-1.5L12 23l-2.6-4.7-5.2 1.5 1.5-5.2L1 12l4.7-2.6-1.5-5.2 5.2 1.5z"/></svg>';

  /* ---------- Helpers ---------- */
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = (p) => (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const param = (n) => new URLSearchParams(location.search).get(n);
  function fmtDate(d) { if (!d) return '—'; const x = new Date(d); return isNaN(x) ? '—' : x.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function timeAgo(d) {
    const s = (Date.now() - new Date(d).getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + 'm ago';
    if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    if (s < 86400 * 30) return Math.floor(s / 86400) + 'd ago';
    return fmtDate(d);
  }
  function daysLeft(dateStr) { const d = Math.ceil((new Date(dateStr + 'T23:59:59') - Date.now()) / 864e5); return d; }
  function initials(name) { return String(name || '?').replace(/^(Moulana|Hafiz|Ustadha|Ustadh|Dr\.|Qari|Sr\.|Br\.|Masjid|Imam|Shaykh|Sheikh)\s+/i, '').split(/\s+/).filter(Boolean).map((w) => w.replace(/^(a[lnsrtdz]|ad|ar|at|an|as)[-']/i, '').replace(/^[^A-Za-z]+/, '')).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase(); }
  function fileSize(b) { return b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB'; }
  function readFile(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }); }
  function resizeImage(file, max) {
    return new Promise((res) => {
      const img = new Image(); const r = new FileReader();
      r.onload = () => { img.src = r.result; };
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => res('');
      r.readAsDataURL(file);
    });
  }

  /* ---------- Data access ---------- */
  const getUser = (id) => db.users.find((u) => u.id === id);
  const getVac = (id) => db.vacancies.find((v) => v.id === id);
  const instOf = (v) => getUser(v.instId);
  const isOpen = (v) => v.status === 'open' && daysLeft(v.closing) >= 0;
  function visibleVacancies() { return db.vacancies.filter((v) => { const i = instOf(v); return v.status !== 'removed' && i && i.status === 'active'; }); }
  function appsForVac(vid) { return db.applications.filter((a) => a.vacId === vid); }
  function unreadCount(uid) { return db.messages.filter((m) => m.to === uid && !m.read).length; }
  function sendMessage(from, to, body, system) {
    const m = { id: uid('m'), from, to, body, createdAt: new Date().toISOString(), read: false };
    if (system) m.system = true;
    db.messages.push(m); save(); return m;
  }

  /* ---------- Auth ---------- */
  function currentUser() {
    const id = store.get(SES_KEY); if (!id) return null;
    const u = getUser(id); if (!u || u.status !== 'active') { store.del(SES_KEY); return null; }
    return u;
  }
  function login(email, password) {
    const u = db.users.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!u || u.password !== password) return { error: 'Incorrect email or password.' };
    if (u.status === 'suspended') return { error: 'This account has been suspended. Please contact support@imamconnect.co.za.' };
    store.set(SES_KEY, u.id); return { user: u };
  }
  function logout() { store.del(SES_KEY); location.href = 'index.html'; }
  function requireAuth(roles) {
    const u = currentUser();
    if (!u) { location.replace('login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search)); return null; }
    if (roles && !roles.includes(u.role)) { location.replace(u.role === 'admin' ? 'admin.html' : 'dashboard.html'); return null; }
    return u;
  }
  function dashUrl(u) { return u.role === 'admin' ? 'admin.html' : 'dashboard.html'; }

  /* ---------- UI: toast & modal ---------- */
  function toast(msg, type) {
    let wrap = $('.toasts'); if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toasts'; document.body.appendChild(wrap); }
    const t = document.createElement('div'); t.className = 'toast ' + (type || '');
    t.innerHTML = icon(type === 'error' ? 'alert' : 'checkCircle') + '<span>' + esc(msg) + '</span>';
    wrap.appendChild(t); setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 3400);
  }
  function modal({ title, body, foot, size, onOpen }) {
    const ov = document.createElement('div'); ov.className = 'modal-overlay';
    ov.innerHTML = `<div class="modal ${size || ''}" role="dialog" aria-modal="true"><div class="modal-head"><h3>${esc(title)}</h3><button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div><div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div>`;
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    ov.addEventListener('mousedown', (e) => { if (e.target === ov) close(); });
    ov.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    const api = { el: ov, close };
    if (onOpen) onOpen(api);
    const f = $('input,textarea,select', ov); if (f) setTimeout(() => f.focus(), 50);
    return api;
  }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise((res) => {
      let done = false;
      const m = modal({ title, body: `<p>${text}</p>`, foot: `<button class="btn btn-light" data-close>Cancel</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="cb-ok">${esc(okLabel || 'Confirm')}</button>` });
      $('#cb-ok', m.el).onclick = () => { done = true; m.close(); res(true); };
      const obs = new MutationObserver(() => { if (!document.body.contains(m.el)) { obs.disconnect(); if (!done) res(false); } });
      obs.observe(document.body, { childList: true });
    });
  }

  /* ---------- UI components ---------- */
  function avatar(u, size) {
    size = size || 44;
    const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px`;
    if (!u) return `<span class="avatar" style="${st}">?</span>`;
    if (u.role === 'institution') return instLogo(u, size);
    if (u.role === 'admin') return `<span class="avatar" style="${st};background:linear-gradient(145deg,#c9a14a,#a7822f)">${icon('shield')}</span>`;
    return u.photo ? `<span class="avatar" style="${st}"><img src="${u.photo}" alt=""></span>` : `<span class="avatar" style="${st}">${esc(initials(u.name))}</span>`;
  }
  function instLogo(u, size) {
    size = size || 52;
    const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.36)}px;border-radius:${Math.round(size * 0.22)}px`;
    return `<span class="inst-logo" style="${st}">${u.logo ? `<img src="${u.logo}" alt="">` : `<span style="position:relative;z-index:1">${esc(initials(u.name))}</span>`}</span>`;
  }
  const verifiedBadge = (u) => (u && u.verified ? `<span class="verified" title="Verified by Imam Connect">${icon('shield')}Verified</span>` : '');
  const pill = (s, label) => `<span class="pill pill-${esc(s)}">${esc(label || s)}</span>`;
  const catIcon = (c) => (CATEGORIES.find((x) => x.name === c) || {}).icon || 'briefcase';

  function vacancyCard(v, opts) {
    opts = opts || {};
    const i = instOf(v); const me = currentUser();
    const saved = me && me.role === 'individual' && (me.saved || []).includes(v.id);
    const dl = daysLeft(v.closing); const open = isOpen(v);
    const closeTxt = !open ? 'Closed' : dl === 0 ? 'Closes today' : `Closes in ${dl} day${dl === 1 ? '' : 's'}`;
    return `<article class="card card-hover vac-card ${open ? '' : 'closed'}">
      ${me && me.role === 'individual' ? `<button class="icon-btn save-btn ${saved ? 'active' : ''}" data-save="${v.id}" title="${saved ? 'Remove from saved' : 'Save opportunity'}" aria-label="Save">${icon('bookmark')}</button>` : ''}
      <div class="vac-top">${instLogo(i, 52)}
        <div style="min-width:0;padding-right:2.6rem">
          <h3><a href="opportunity.html?id=${v.id}">${esc(v.title)}</a></h3>
          <div class="inst-name"><a href="institution.html?id=${i.id}" class="muted">${esc(i.name)}</a>${verifiedBadge(i)}</div>
        </div>
      </div>
      <div class="meta"><span>${icon('pin')}${esc(v.city)}, ${esc(v.province)}</span><span>${icon('briefcase')}${esc(v.type)}</span>${v.salary ? `<span>${icon('star')}${esc(v.salary)}</span>` : ''}</div>
      ${opts.excerpt !== false ? `<p class="small muted" style="margin:0">${esc(v.description.slice(0, 140))}${v.description.length > 140 ? '…' : ''}</p>` : ''}
      <div class="vac-foot"><span class="tag">${icon(catIcon(v.category))}${esc(v.category)}</span><span class="xs ${open && dl <= 7 ? '' : 'muted'}" style="${open && dl <= 7 ? 'color:var(--danger);font-weight:600' : ''}">${icon('clock')} ${closeTxt}</span></div>
    </article>`;
  }
  function bindSaveButtons(root, after) {
    (root || document).addEventListener('click', (e) => {
      const b = e.target.closest('[data-save]'); if (!b) return;
      e.preventDefault();
      const me = currentUser(); if (!me || me.role !== 'individual') return;
      me.saved = me.saved || [];
      const id = b.dataset.save; const k = me.saved.indexOf(id);
      if (k >= 0) { me.saved.splice(k, 1); toast('Removed from saved opportunities'); } else { me.saved.push(id); toast('Saved to your dashboard'); }
      save(); b.classList.toggle('active', k < 0);
      if (after) after();
    });
  }
  function emptyState(ic, title, text, action) { return `<div class="empty">${icon(ic)}<h4>${esc(title)}</h4><p>${text}</p>${action ? `<div class="mt-2">${action}</div>` : ''}</div>`; }

  function reportDialog(targetType, targetId, label) {
    const me = currentUser();
    if (!me) { location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search); return; }
    const m = modal({ title: 'Report ' + label, body: `<p class="small muted mb-2">Reports are reviewed confidentially by the Imam Connect team.</p>
      <div class="field"><label>Reason <span class="req">*</span></label><select id="rp-reason"><option value="">Select a reason…</option><option>Incomplete or misleading information</option><option>Suspected fraud or scam</option><option>Unverified credentials</option><option>Inappropriate content</option><option>Other</option></select></div>
      <div class="field"><label>Details</label><textarea id="rp-details" placeholder="Please describe the issue…"></textarea></div>`,
      foot: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-danger" id="rp-send">Submit report</button>' });
    $('#rp-send', m.el).onclick = () => {
      const reason = $('#rp-reason', m.el).value;
      if (!reason) { toast('Please choose a reason.', 'error'); return; }
      db.reports.push({ id: uid('r'), targetType, targetId, reason, details: $('#rp-details', m.el).value.trim(), by: me.id, status: 'open', createdAt: new Date().toISOString() });
      if (targetType === 'vacancy') { const v = getVac(targetId); if (v) v.flagged = true; }
      save(); m.close(); toast('Thank you. Our team will review this report.');
    };
  }

  /* ---------- Layout: header & footer ---------- */
  function renderHeader() {
    const h = $('#site-header'); if (!h) return;
    const page = document.body.dataset.page;
    const me = currentUser();
    const links = [['index.html', 'Home', 'home'], ['opportunities.html', 'Opportunities', 'opportunities'], ['institutions.html', 'Institutions', 'institutions'], ['candidates.html', 'Candidates', 'candidates'], ['about.html', 'About', 'about'], ['contact.html', 'Contact', 'contact']];
    const unread = me ? unreadCount(me.id) : 0;
    h.className = 'site-header';
    h.innerHTML = `<div class="container header-inner">
      <a href="index.html" class="brand" aria-label="Imam Connect home">${LOGO}<span class="brand-text"><span class="brand-name">Imam <span>Connect</span></span><span class="brand-tag">Serving the Ummah together</span></span></a>
      <nav class="nav" id="main-nav">${links.map(([href, label, key]) => `<a href="${href}" class="${page === key ? 'active' : ''}">${label}</a>`).join('')}</nav>
      <div class="header-actions">
        ${me ? `
          ${me.role !== 'admin' ? `<a href="dashboard.html?tab=messages" class="msg-link" title="Messages" aria-label="Messages">${icon('msg')}${unread ? `<span class="notif-dot">${unread}</span>` : ''}</a>` : ''}
          <div class="user-menu"><button class="user-btn" id="user-btn" aria-haspopup="true">${avatar(me, 32)}<span class="uname">${esc(me.name.split(' ').slice(0, 2).join(' '))}</span></button>
            <div class="dropdown" id="user-dd">
              <div class="dd-head"><strong>${esc(me.name)}</strong><span class="xs muted">${me.role === 'individual' ? 'Individual account' : me.role === 'institution' ? 'Institution account' : 'Administrator'}</span></div>
              ${me.role === 'admin' ? `<a href="admin.html">${icon('dashboard')}Admin dashboard</a>` : `
              <a href="dashboard.html">${icon('dashboard')}Dashboard</a>
              <a href="dashboard.html?tab=profile">${icon(me.role === 'institution' ? 'building' : 'user')}${me.role === 'institution' ? 'Organisation profile' : 'My profile'}</a>
              ${me.role === 'institution' ? `<a href="dashboard.html?tab=vacancies">${icon('briefcase')}My vacancies</a><a href="dashboard.html?tab=applications">${icon('inbox')}Applications</a>` : `<a href="dashboard.html?tab=applications">${icon('file')}My applications</a><a href="dashboard.html?tab=saved">${icon('bookmark')}Saved</a>`}
              <a href="dashboard.html?tab=messages">${icon('msg')}Messages${unread ? `<span class="notif-dot">${unread}</span>` : ''}</a>
              <a href="${me.role === 'institution' ? 'institution' : 'candidate'}.html?id=${me.id}">${icon('eye')}View public profile</a>`}
              <a href="${me.role === 'admin' ? 'admin.html?tab=settings' : 'dashboard.html?tab=settings'}">${icon('settings')}Settings</a>
              <button id="logout-btn">${icon('logout')}Sign out</button>
            </div></div>` : `
          <a href="login.html" class="btn btn-outline-light btn-sm">Sign in</a>
          <a href="register.html" class="btn btn-gold btn-sm">Join free</a>`}
        <button class="nav-toggle" id="nav-toggle" aria-label="Menu">${icon('menu')}</button>
      </div></div>`;
    $('#nav-toggle').onclick = () => $('#main-nav').classList.toggle('open');
    const ub = $('#user-btn');
    if (ub) {
      ub.onclick = (e) => { e.stopPropagation(); $('#user-dd').classList.toggle('open'); };
      document.addEventListener('click', (e) => { if (!e.target.closest('.user-menu')) { const d = $('#user-dd'); if (d) d.classList.remove('open'); } });
      $('#logout-btn').onclick = logout;
    }
  }
  function renderFooter() {
    const f = $('#site-footer'); if (!f) return;
    f.className = 'site-footer';
    f.innerHTML = `<div class="container"><div class="footer-grid">
      <div><a href="index.html" class="brand">${LOGO}<span class="brand-text"><span class="brand-name">Imam <span>Connect</span></span><span class="brand-tag">Serving the Ummah together</span></span></a>
        <p class="mt-2 small">A trusted digital platform bringing Islamic institutions and the people who serve them closer together — starting in South Africa, growing for the global Ummah.</p>
        <div class="footer-dua">رَبِّ زِدْنِي عِلْمًا</div><p class="xs" style="opacity:.7">“My Lord, increase me in knowledge.” — Qur’an 20:114</p></div>
      <div><h5>For Individuals</h5><ul><li><a href="opportunities.html">Browse opportunities</a></li><li><a href="register.html?role=individual">Create a profile</a></li><li><a href="dashboard.html?tab=applications">Track applications</a></li><li><a href="dashboard.html?tab=verification">Get verified</a></li></ul></div>
      <div><h5>For Institutions</h5><ul><li><a href="register.html?role=institution">Register your institution</a></li><li><a href="dashboard.html?tab=vacancies&new=1">Post a vacancy</a></li><li><a href="candidates.html">Find candidates</a></li><li><a href="institutions.html">Institution directory</a></li></ul></div>
      <div><h5>Imam Connect</h5><ul><li><a href="about.html">About &amp; vision</a></li><li><a href="about.html#faq">FAQs</a></li><li><a href="contact.html">Contact us</a></li><li><a href="contact.html#report">Report a concern</a></li></ul></div>
    </div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} Imam Connect · South Africa</span><span>Demo platform — all institutions &amp; profiles shown are fictional. <a href="#" id="reset-demo" style="color:var(--gold-light)">Reset demo data</a></span></div></div>`;
    $('#reset-demo').onclick = async (e) => { e.preventDefault(); if (await confirmBox('Reset demo data?', 'This restores all sample data and signs you out. Any accounts or changes you made will be lost.', 'Reset', true)) { resetDemo(); location.href = 'index.html'; } };
  }

  /* ---------- Expose ---------- */
  window.IC = {
    get db() { return db; }, save, resetDemo, load,
    CATEGORIES, PROVINCES, JOB_TYPES, INST_TYPES, APP_STATUSES, ICONS: P, LOGO, STAR8,
    $, $$, esc, uid, param, fmtDate, timeAgo, daysLeft, initials, fileSize, readFile, resizeImage,
    getUser, getVac, instOf, isOpen, visibleVacancies, appsForVac, unreadCount, sendMessage,
    currentUser, login, logout, requireAuth, dashUrl, setSession: (id) => store.set(SES_KEY, id),
    toast, modal, confirmBox, icon, avatar, instLogo, verifiedBadge, pill, catIcon, vacancyCard, bindSaveButtons, emptyState, reportDialog,
    renderHeader, renderFooter
  };
  document.addEventListener('DOMContentLoaded', () => { renderHeader(); renderFooter(); });
})();
