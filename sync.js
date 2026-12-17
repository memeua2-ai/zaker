'use strict';
/* ذاكِر — الربط بين نسختين
   - كل حاجة بتتسجّل على الجهاز الأول، وبتتبعت لما النت يبقى موجود (طابور محفوظ).
   - الرسايل متشفّرة بـ AES-GCM من كود الربط، والسيرفر (ntfy) مش بيشوف غير كلام مشفّر.
   - كل جهاز بيبعت «لقطة» من حالته، وجواها آخر الأحداث (قلوب، رسايل، تحديات)،
     فلو جهاز فضل مقفول أيام، أول ما الاتنين يفتحوا كل حاجة بتوصل. */

const Sync = (() => {
  const ME = PROFILE.who, OTHER = ME === 'him' ? 'her' : 'him';
  const DEF = { code: '', server: (window.ZAKER_RELAY || 'https://ntfy.sh').replace(/\/+$/, ''), lastId: '', outbox: [], events: [], seen: {}, hide: false, lastSnapAt: 0 };
  S.link = Object.assign({}, DEF, S.link || {});
  // سيرفر الربط: Firebase لو متظبط، وإلا ntfy
  const RELAY = (window.ZAKER_RELAY || '').replace(/\/+$/, '');
  if (RELAY && S.link.server !== RELAY && !S.link.kind) { S.link.server = RELAY; S.link.lastId = ''; }
  if (!S.link.mine) S.link.mine = [];
  const isFb = () => (S.link.kind ? S.link.kind === 'fb' : /firebaseio\.com|firebasedatabase\.app/.test(S.link.server));
  S.partner = S.partner || null;
  S.partnerNotes = S.partnerNotes || null;
  S.notes = S.notes || null;
  S.challenges = S.challenges || {};
  S.bet = S.bet || { text: '', t: 0 };
  S.raceGoal = S.raceGoal || { hours: 25, t: 0 };

  let key = null, topic = null, es = null, state = 'off', flushing = false, backoff = 0, dirtyT = null, hbT = null, retryT = null;
  const listeners = [];
  const emit = () => listeners.forEach((f) => { try { f(state); } catch (e) { console.error(e); } });
  const setState = (s) => { if (state !== s) { state = s; emit(); } };
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = (u8) => { let s = ''; u8.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const norm = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  function newCode() {
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(12));
    const s = [...r].map((x) => A[x % A.length]).join('');
    return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
  }
  async function derive(code) {
    const base = await crypto.subtle.importKey('raw', enc.encode(norm(code)), 'PBKDF2', false, ['deriveKey', 'deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode('zaker-topic-v1'), iterations: 60000, hash: 'SHA-256' }, base, 128));
    topic = 'zk' + [...bits].map((b) => b.toString(16).padStart(2, '0')).join('');
    key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('zaker-key-v1'), iterations: 60000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function seal(obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
    return 'z1.' + b64(iv) + '.' + b64(ct);
  }
  async function open(txt) {
    const [v, iv, ct] = String(txt).split('.');
    if (v !== 'z1') return null;
    try { return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, key, unb64(ct)))); } catch { return null; }
  }

  /* ---------- اللقطة (حالتي) ---------- */
  function todayCounts() {
    const k = dayKey(); let done = 0, total = 0;
    (S.tasks || []).forEach((t) => { if (!t.done || (t.doneAt && dayKey(new Date(t.doneAt)) === k)) { total++; if (t.done) done++; } });
    (S.exams || []).forEach((e) => {
      if (e.date < k) return;
      const ids = (S.dayPlan[k] || {})[e.id] || [];
      ids.forEach((id) => { total++; if (e.done[id]) done++; });
    });
    return { done, total };
  }
  function weekSecs() {
    const keys = new Set(); for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() - i); keys.add(dayKey(d)); }
    return S.sessions.filter((x) => keys.has(x.d)).reduce((a, x) => a + x.secs, 0) + (T.phase === 'focus' ? elapsed() : 0);
  }
  function snapshot(withNotes) {
    const c = todayCounts();
    const studying = T.running && T.phase === 'focus' && !S.link.hide ? { subject: subj(T.subject).name, since: Date.now() - Math.round(elapsed() * 1000) } : null;
    const snap = {
      name: S.name || PROFILE.name, studying, onBreak: T.running && T.phase === 'break',
      today: Math.round(todaySecs()), week: Math.round(weekSecs()), done: c.done, total: c.total, streak: streak(), level: levelOf(S.xp),
      exams: (S.exams || []).filter((e) => e.date >= dayKey()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4).map((e) => ({ n: e.name, d: e.date })),
      bet: S.bet, goal: S.raceGoal,
      ev: S.link.events.slice(-14)
    };
    if (withNotes && S.notes) snap.notes = S.notes;
    return snap;
  }

  /* ---------- الطابور ---------- */
  function queue(msg, replaceType) {
    if (replaceType) S.link.outbox = S.link.outbox.filter((m) => m.type !== replaceType);
    S.link.outbox.push(msg);
    if (S.link.outbox.length > 60) S.link.outbox = S.link.outbox.slice(-60);
    save(); flush();
  }
  async function flush() {
    if (flushing || !key || !S.link.outbox.length) return;
    if (!navigator.onLine) { setState('offline'); return; }
    flushing = true;
    try {
      while (S.link.outbox.length) {
        const m = S.link.outbox[0];
        let body = await seal({ v: 1, from: ME, id: m.id, t: m.t, type: m.type, data: m.data });
        if (body.length > 3900 && m.type === 'snap') { // اللقطة كبيرة.. نخففها
          m.data = { ...m.data, ev: m.data.ev.slice(-5) }; delete m.data.notes;
          body = await seal({ v: 1, from: ME, id: m.id, t: m.t, type: m.type, data: m.data });
        }
        const res = isFb()
          ? await fetch(`${S.link.server}/zaker/${topic}.json`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } })
          : await fetch(`${S.link.server}/${topic}`, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' } });
        if (res.status === 429) { backoff = Math.min(300000, (backoff || 15000) * 2); S.link.err = 'السيرفر رافض الإرسال دلوقتي (زحمة 429)'; throw new Error('rate'); }
        if (!res.ok) { S.link.err = `السيرفر رافض الإرسال (كود ${res.status})`; throw new Error('http ' + res.status); }
        if (isFb()) { try { const j = await res.json(); if (j && j.name) S.link.mine.push({ k: j.name, t: Date.now() }); } catch {} }
        backoff = 0; if (S.link.err) { S.link.err = ''; emit(); }
        S.link.outbox.shift(); save();
      }
    } catch (e) {
      if (!S.link.err && navigator.onLine) S.link.err = 'مش قادر يوصل للسيرفر.. هيحاول تاني';
      emit();
      clearTimeout(retryT);
      retryT = setTimeout(flush, backoff || 20000);
    } finally { flushing = false; }
  }

  /* ---------- الاستقبال ---------- */
  async function incoming(id, text) {
    if (id) S.link.lastId = id;
    const msg = await open(text);
    if (!msg || msg.from === ME) { save(); return; }
    handle(msg);
  }
  function connect() {
    if (!key) return;
    if (es) { es.close(); es = null; }
    if (!navigator.onLine) { setState('offline'); return; }
    setState('connecting');
    if (isFb()) {
      const q = S.link.lastId ? `orderBy=${encodeURIComponent('"$key"')}&startAt=${encodeURIComponent(JSON.stringify(S.link.lastId))}` : `orderBy=${encodeURIComponent('"$key"')}&limitToLast=200`;
      try { es = new EventSource(`${S.link.server}/zaker/${topic}.json?${q}`); } catch { setState('offline'); return; }
      es.onopen = () => { setState('online'); flush(); };
      const onData = async (ev) => {
        let m; try { m = JSON.parse(ev.data); } catch { return; }
        if (!m) return;
        if (m.path === '/') {
          const all = m.data && typeof m.data === 'object' ? m.data : {};
          for (const k of Object.keys(all).sort()) { if (k !== S.link.lastId && typeof all[k] === 'string') await incoming(k, all[k]); }
        } else {
          const k = m.path.replace(/^\//, '').split('/')[0];
          if (k && k !== S.link.lastId && typeof m.data === 'string') await incoming(k, m.data);
        }
      };
      es.addEventListener('put', onData);
      es.addEventListener('patch', onData);
      es.addEventListener('cancel', () => { S.link.err = 'قاعدة البيانات رافضة القراية.. اتأكد من الـ Rules'; emit(); });
    } else {
      const since = S.link.lastId || '12h';
      try { es = new EventSource(`${S.link.server}/${topic}/sse?since=${encodeURIComponent(since)}`); } catch { setState('offline'); return; }
      es.onopen = () => { setState('online'); flush(); };
      es.onmessage = async (ev) => {
        let m; try { m = JSON.parse(ev.data); } catch { return; }
        if (m.event && m.event !== 'message') return;
        await incoming(m.id, m.message);
      };
    }
    es.onerror = () => {
      setState(navigator.onLine ? 'connecting' : 'offline');
      if (es && es.readyState === 2) { es = null; clearTimeout(retryT); retryT = setTimeout(connect, 15000); }
    };
  }
  // نمسح رسايلي القديمة من Firebase (أكتر من ١٠ أيام)
  async function prune() {
    if (!isFb() || !key || !navigator.onLine) return;
    const cut = Date.now() - 10 * 86400000;
    const old = S.link.mine.filter((m) => m.t < cut);
    for (const m of old.slice(0, 40)) {
      try { const r = await fetch(`${S.link.server}/zaker/${topic}/${m.k}.json`, { method: 'DELETE' }); if (r.ok) S.link.mine = S.link.mine.filter((x) => x !== m); } catch { break; }
    }
    if (S.link.mine.length > 3000) S.link.mine = S.link.mine.slice(-3000);
    save();
  }
  function handle(msg) {
    if (msg.type === 'snap') {
      const prev = S.partner;
      if (prev && prev.at > msg.t) { (msg.data.ev || []).forEach((e) => onEvent(e, true)); save(); return; }
      S.partner = { ...msg.data, at: msg.t };
      if (msg.data.notes) S.partnerNotes = msg.data.notes;
      if (msg.data.bet && msg.data.bet.t > (S.bet.t || 0)) S.bet = msg.data.bet;
      if (msg.data.goal && msg.data.goal.t > (S.raceGoal.t || 0)) S.raceGoal = msg.data.goal;
      (msg.data.ev || []).forEach((e) => onEvent(e, true));
      if (!prev) Together.toastPartner(`اتربطتوا! ${msg.data.name || PROFILE.partner || ''} ظاهر عندك دلوقتي`);
    }
    if (msg.type === 'ev') onEvent(msg.data, false);
    if (msg.type === 'notes') S.partnerNotes = msg.data;
    save(); Together.render();
  }
  function onEvent(e, fromSnap) {
    if (!e || !e.id || S.link.seen[e.id]) return;
    S.link.seen[e.id] = e.t || Date.now();
    const old = Date.now() - (e.t || 0) > 6 * 3600000; // أحداث قديمة: نسجلها من غير ما نزعج
    Together.onPartnerEvent(e, old || fromSnap && Date.now() - (e.t || 0) > 20 * 60000);
  }

  /* ---------- الواجهة ---------- */
  function event(type, data) {
    const e = { id: uid() + uid(), t: Date.now(), type, data };
    S.link.events.push(e);
    const cut = Date.now() - 5 * 86400000;
    S.link.events = S.link.events.filter((x) => x.t > cut).slice(-30);
    if (key) queue({ id: e.id, t: e.t, type: 'ev', data: e });
    return e;
  }
  function sendSnapshot(withNotes) {
    if (!key) return;
    S.link.lastSnapAt = Date.now();
    queue({ id: uid(), t: Date.now(), type: 'snap', data: snapshot(withNotes) }, 'snap');
  }
  function dirty() {
    if (!key || dirtyT) return;
    const wait = Math.max(5000, 60000 - (Date.now() - S.link.lastSnapAt));
    dirtyT = setTimeout(() => { dirtyT = null; sendSnapshot(false); }, wait);
  }
  function notesChanged() { if (key) queue({ id: uid(), t: Date.now(), type: 'notes', data: S.notes }, 'notes'); }
  async function start() {
    clearInterval(hbT);
    if (!S.link.code) { key = null; setState('off'); return; }
    await derive(S.link.code);
    connect();
    sendSnapshot(true);
    setTimeout(prune, 30000);
    hbT = setInterval(() => { if (Date.now() - S.link.lastSnapAt > 8 * 60000) sendSnapshot(false); }, 60000);
    // مرة في اليوم نبعت الرسايل كاملة تاني للاحتياط
    if ((S.link.notesDay || '') !== dayKey()) { S.link.notesDay = dayKey(); notesChanged(); }
  }
  async function setup(code) {
    S.link.code = code; S.link.lastId = ''; S.link.outbox = []; S.partner = null;
    save(); await start();
  }
  function unlink() {
    if (es) es.close(); es = null; key = null; clearInterval(hbT);
    S.link = Object.assign({}, DEF); S.partner = null; S.partnerNotes = null; save(); setState('off');
  }
  window.addEventListener('online', () => { if (key) { connect(); flush(); } });
  window.addEventListener('offline', () => { if (key) setState('offline'); });
  // لما التايمر يشتغل أو يقف نبلّغ بسرعة
  let lastRun = null;
  setInterval(() => { if (key && T.running !== lastRun) { lastRun = T.running; sendSnapshot(false); } }, 3000);

  return { get err() { return S.link.err || ''; }, start, setup, unlink, newCode, event, dirty, notesChanged, sendSnapshot, on: (f) => listeners.push(f), get state() { return state; }, get pending() { return S.link.outbox.length; }, ME, OTHER, norm };
})();
window.Sync = Sync;
