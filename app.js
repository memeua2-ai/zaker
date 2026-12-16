'use strict';
/* ذاكِر — منطق التطبيق كله */

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const api = window.zaker || {
  openExternal: (u) => { window.open(u, '_blank'); return Promise.resolve(true); },
  pickFile: () => Promise.resolve(null), notify: () => {}, toggleMini: () => {}, sendTimer: () => {},
  miniCommand: () => {}, snap: () => {}, onTimer: () => {}, onMiniCommand: () => {}, onMiniClosed: () => {}
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arNum = (n) => Number(n).toLocaleString('ar-EG');
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const fmtClock = (secs) => {
  secs = Math.max(0, Math.round(secs));
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
};
const fmtDur = (secs) => {
  const m = Math.round(secs / 60);
  if (m < 60) return `${arNum(m)} د`;
  return `${arNum(Math.floor(m / 60))} س ${m % 60 ? arNum(m % 60) + ' د' : ''}`.trim();
};

/* ================= البيانات ================= */
const STORE = 'zaker.v1';
const PROFILE = window.ZAKER_PROFILE || { who: 'him', name: '', partner: '' };
const IS_HER = PROFILE.who === 'her';
const IS_WEB = !window.zaker;
document.body.classList.toggle('her', IS_HER);
document.body.classList.toggle('web', IS_WEB);
const DEFAULT_SUBJECTS = IS_HER ? [{ id: 'gen', name: 'عام', color: '#F472B6' }] : [
  { id: 'anat', name: 'Anatomy', color: '#F87171' },
  { id: 'phys', name: 'Physiology', color: '#60A5FA' },
  { id: 'bioc', name: 'Biochemistry', color: '#A78BFA' },
  { id: 'hist', name: 'Histology', color: '#4ADE80' },
  { id: 'other', name: 'تانية', color: '#FBBF24' }
];
const THEMES = [
  { id: 'mint', name: 'نعناعي', color: '#5EEAD4', level: 1 },
  { id: 'gold', name: 'دهبي', color: '#FBBF24', level: 3 },
  { id: 'violet', name: 'بنفسجي', color: '#A78BFA', level: 5 },
  { id: 'pink', name: 'وردي', color: '#F472B6', level: IS_HER ? 1 : 8 },
  { id: 'sky', name: 'سماوي', color: '#60A5FA', level: 12 }
];

function defaults() {
  return {
    v: 1, name: PROFILE.name || '', focusMin: 50, breakMin: 10,
    subjects: DEFAULT_SUBJECTS.map((s) => ({ ...s })), tasks: [], sessions: [],
    xp: 0, theme: IS_HER ? 'pink' : 'mint',
    charMode: 'auto', charShow: true, sound: true,
    lastOpen: 0, flags: {}, split: { layout: '50', ratio: 0.5, urls: ['', ''] }
  };
}
let S;
window.__zakerBoot = (async () => {
  try {
    if (!localStorage.getItem(STORE) && window.zaker && window.zaker.oldData) {
      const old = await window.zaker.oldData();
      if (old) { window.__noSave = true; localStorage.setItem(STORE, old); location.reload(); }
    }
  } catch { /* مفيش بيانات قديمة */ }
})();
try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(STORE) || '{}')); } catch { S = defaults(); }
['tokens', 'tracks', 'playlist'].forEach((k) => delete S[k]); // أغاني المكافأة اتشالت
if (!S.subjects.length) S.subjects = DEFAULT_SUBJECTS.map((s) => ({ ...s }));
let saveT = null;
function save() { if (window.__noSave) return; if (window.Sync) Sync.dirty(); clearTimeout(saveT); saveT = setTimeout(() => { if (!window.__noSave) localStorage.setItem(STORE, JSON.stringify(S)); }, 150); }
function saveNow() { if (window.__noSave) return; clearTimeout(saveT); localStorage.setItem(STORE, JSON.stringify(S)); }

const subj = (id) => S.subjects.find((s) => s.id === id) || { id, name: 'تانية', color: '#9AA4BD' };
const isAnatomy = (id) => /anat|اناتومي|أناتومي|تشريح/i.test(subj(id).name + id);

/* ================= الكراكتر ================= */
let currentChar = null, bubbleT = null, lastLine = '';
function setChar(key, animate = true) {
  const btn = $('#mascotBtn');
  if (key !== currentChar) {
    btn.innerHTML = CHAR_SVGS[key];
    currentChar = key;
    if (animate) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
  }
}
const FEM = [[/يا بطل(?!ة)/g, 'يا بطلة'], [/يا دكتور(?!ة)/g, 'يا دكتورة'], [/يا د\. دكتور(?!ة)/g, 'يا د. دكتورة'], [/(^|\s)انت(?=[\s.!،]|$)/g, '$1انتي'], [/خلصت(?=[\s«!.]|$)/g, 'خلصتي'], [/خلّصت(?=[\s«!.]|$)/g, 'خلّصتي'],
  [/ذاكرت(?=[\s.!]|$)/g, 'ذاكرتي'], [/كمّل(?=[\s.!]|$)/g, 'كمّلي'], [/(^|\s)قوم(?=\s)/g, '$1قومي'], [/(^|\s)خد(?=\s)/g, '$1خدي'], [/روح نام/g, 'روحي نامي'], [/(^|\s)اشرب(?=[\s.]|$)/g, '$1اشربي'],
  [/(^|\s)ابدأ(?=\s)/g, '$1ابدأي'], [/(^|\s)اقفل(?=\s)/g, '$1اقفلي'], [/(^|\s)افتكر(?=\s)/g, '$1افتكري'], [/متسهرش/g, 'متسهريش'], [/(^|\s)ركّز(?=[\s.]|$)/g, '$1ركّزي'], [/(^|\s)حط(?=\s)/g, '$1حطي'],
  [/(^|\s)ارسم(?=\s)/g, '$1ارسمي'], [/(^|\s)حل(?=\s)/g, '$1حلي'], [/(^|\s)غيّر(?=\s)/g, '$1غيّري'], [/(^|\s)علّم(?=\s)/g, '$1علّمي'], [/(^|\s)اقعد(?=\s)/g, '$1اقعدي'], [/(^|\s)خلّص(?=\s)/g, '$1خلّصي'],
  [/عليك(?=[\s.]|$)/g, 'عليكي'], [/(^|\s)بيك(?=[\s!.]|$)/g, '$1بيكي'], [/معاك(?=[\s.!]|$)/g, 'معاكي'], [/فخور بيك(?!ي)/g, 'فخورة بيكي'], [/مستنيك(?!ي)/g, 'مستنياكي'], [/وحشتني/g, 'وحشتيني'],
  [/تستاهل(?=[\s.!]|$)/g, 'تستاهلي'], [/انتي بطل(?!ة)/g, 'انتي بطلة'], [/بدأت(?=[\s.!]|$)/g, 'بدأتي'], [/وحطه /g, 'وحطيه '], [/ارتاح(?=[,،\s]|$)/g, 'ارتاحي'], [/يلا نبدأ/g, 'يلا نبدأ']];
function fem(t) { if (!IS_HER) return t; let s = String(t); FEM.forEach(([a, b]) => { s = s.replace(a, b); }); return s; }
window.fem = fem;
function fill(line, vars = {}) {
  const all = { name: S.name || PROFILE.name || 'دكتور', partner: PROFILE.partner, ...vars };
  return fem(line).replace(/\{(\w+)\}/g, (_, k) => (all[k] ?? ''));
}
function say(event, vars = {}, opts = {}) {
  if (!S.charShow) return;
  const ev = EVENT_LINES[event];
  if (!ev) return;
  let who = S.charMode === 'auto' ? pick(ev.who) : S.charMode;
  who = (window.CHAR_MAP || {})[who] || who;
  let lines = ev.lines.filter((l) => l !== lastLine);
  if (S.charMode !== 'auto' && opts.allowClickFallback !== false && Math.random() < 0.3) lines = lines.concat(CLICK_LINES[who]);
  const line = fill(pick(lines.length ? lines : ev.lines), vars);
  speak(who, line, opts.bounce);
}
function speak(who, line, bounce) {
  lastLine = line;
  setChar(who);
  const c = CHARACTERS[who];
  $('#bubbleWho').textContent = c.name;
  $('#bubbleWho').style.color = c.color;
  $('#bubbleSay').textContent = line;
  $('#bubble').classList.remove('gone');
  if (bounce) { const b = $('#mascotBtn'); b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce'); }
  clearTimeout(bubbleT);
  bubbleT = setTimeout(() => $('#bubble').classList.add('gone'), 15000);
}
$('#mascotBtn').addEventListener('click', () => {
  const who = currentChar || 'nabd';
  const lines = (CLICK_LINES[who] || CLICK_LINES.nabd).filter((l) => l !== lastLine);
  speak(who, fem(pick(lines)));
});
function applyCharVisibility() { $('#mascot').classList.toggle('hidden', !S.charShow); }

/* ================= التنقل ================= */
let page = 'study';
function go(p) {
  page = p;
  $$('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.page === p));
  $$('.page').forEach((s) => s.classList.toggle('active', s.id === 'page-' + p));
  if (p === 'stats') renderStats();
  if (p === 'exams') renderExams();
  if (p === 'library') renderLibrary();
  if (p === 'together' && window.Together) Together.render();
  if (p === 'study') renderExamSummary();
  if (p === 'rewards') renderRewards();
  if (p === 'settings') renderSettings();
  if (p === 'split') ensureSplit();
  if (p === 'break') { renderBreak(); if (!S.flags.breakGameSaid || Date.now() - S.flags.breakGameSaid > 600000) { S.flags.breakGameSaid = Date.now(); say('breakGame'); } }
  $('#main').scrollTop = 0;
}
$$('.nav-btn').forEach((b) => b.addEventListener('click', () => go(b.dataset.page)));

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add('hidden'), 3200);
}
function applyTheme() {
  const th = THEMES.find((t) => t.id === S.theme) || THEMES[0];
  document.documentElement.style.setProperty('--accent', th.color);
}

/* ================= الصوت ================= */
let audioCtx = null;
function chime() {
  if (!S.sound) return;
  try {
    audioCtx = audioCtx || new AudioContext();
    [660, 880, 990].forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + i * 0.18 + 0.5);
      o.connect(g).connect(audioCtx.destination);
      o.start(audioCtx.currentTime + i * 0.18); o.stop(audioCtx.currentTime + i * 0.18 + 0.55);
    });
  } catch { /* مفيش صوت */ }
}

/* ================= التايمر ================= */
const T = { mode: 'stop', phase: 'focus', running: false, accum: 0, runStart: 0, subject: S.subjects[0].id, focusStart: 0, longSaid: 0, chatAt: 0 };
const elapsed = () => T.accum + (T.running ? (Date.now() - T.runStart) / 1000 : 0);
const target = () => (T.phase === 'focus' ? S.focusMin : S.breakMin) * 60;
const shown = () => (T.mode === 'pomo' ? target() - elapsed() : elapsed());

function logSession(secs) {
  if (secs < 60) return;
  S.sessions.push({ d: dayKey(), subject: T.subject, secs: Math.round(secs), end: Date.now() });
  S.xp += Math.floor(secs / 60);
  save();
}
function startTimer() {
  if (T.running) return;
  T.running = true; T.runStart = Date.now();
  if (T.phase === 'focus') {
    if (!T.focusStart) T.focusStart = Date.now();
    T.chatAt = Date.now();
    if (isAnatomy(T.subject) && S.charMode === 'auto') say('timerStartAnatomy');
    else say('timerStart');
  }
  renderTimer();
}
function pauseTimer() {
  if (!T.running) return;
  T.accum = elapsed(); T.running = false;
  renderTimer();
}
function endTimer(early = true) {
  const e = elapsed();
  const wasFocus = T.phase === 'focus';
  if (wasFocus) logSession(e);
  if (early && wasFocus && T.mode === 'pomo' && e > 30 && e < target() - 30) say('stoppedEarly');
  T.running = false; T.accum = 0; T.focusStart = 0; T.longSaid = 0;
  if (T.mode === 'pomo') T.phase = 'focus';
  renderTimer(); renderHeader();
}
function setMode(m) {
  if (T.running || T.accum > 0) endTimer(false);
  T.mode = m; T.phase = 'focus';
  $('#modeStop').classList.toggle('on', m === 'stop');
  $('#modePomo').classList.toggle('on', m === 'pomo');
  $('#modePomo').textContent = `بومودورو ${arNum(S.focusMin)} / ${arNum(S.breakMin)}`;
  renderTimer();
}
function phaseDone() {
  const e = elapsed();
  T.running = false; T.accum = 0;
  if (T.phase === 'focus') {
    logSession(e);
    T.focusStart = 0;
    T.phase = 'break';
    chime();
    api.notify('خلصت جلسة!', `خد بريك ${S.breakMin} دقيقة`);
    say('focusDone', {}, { bounce: true });
    startTimer(); // البريك يبدأ لوحده
  } else {
    T.phase = 'focus';
    chime();
    api.notify('البريك خلص', 'يلا نرجع نذاكر');
    say('breakOver', {}, { bounce: true });
  }
  renderTimer(); renderHeader();
}
function tick() {
  if (T.running && T.mode === 'pomo' && shown() <= 0) phaseDone();
  // جلسة طويلة من غير بريك
  if (T.running && T.phase === 'focus' && T.mode === 'stop') {
    const mins = Math.floor((Date.now() - T.focusStart) / 60000);
    if (mins >= 90 && mins - T.longSaid >= 90) { T.longSaid = mins; say('longSession', { mins: arNum(mins) }, { bounce: true }); }
  }
  // كلمة تشجيع كل ٢٠ دقيقة مذاكرة
  if (T.running && T.phase === 'focus' && Date.now() - T.chatAt > 20 * 60000) {
    T.chatAt = Date.now();
    say(isAnatomy(T.subject) && S.charMode === 'auto' ? 'timerStartAnatomy' : 'timerStart');
  }
  renderTimer();
}

function renderTimer() {
  const secs = shown();
  $('#ringTime').textContent = fmtClock(secs);
  let frac;
  if (T.mode === 'pomo') frac = 1 - secs / target();
  else frac = (secs % 3600) / 3600;
  $('#ring').style.setProperty('--deg', Math.round(360 * Math.max(0, Math.min(1, frac))) + 'deg');
  $('#ring').style.background = `conic-gradient(${T.phase === 'break' ? '#FBBF24' : 'var(--accent)'} ${Math.round(360 * Math.max(0, Math.min(1, frac)))}deg, var(--line) 0deg)`;
  $('#ringSub').textContent = subj(T.subject).name;
  $('#ringPhase').textContent = T.phase === 'break' ? 'بريك' : T.running ? 'شغال' : (T.accum ? 'متوقف' : 'جاهز');
  $('#ringPhase').style.color = T.phase === 'break' ? '#FBBF24' : 'var(--accent)';
  $('#startBtn').textContent = T.running ? 'إيقاف مؤقت' : (T.accum ? 'كمّل' : (T.phase === 'break' ? 'ابدأ البريك' : 'ابدأ'));
  $('#resetBtn').textContent = T.phase === 'break' ? 'اقطع البريك' : 'إنهاء وحفظ';
  $('#subjectSel').disabled = T.running;
  api.sendTimer({ time: fmtClock(secs), label: T.phase === 'break' ? 'بريك' : subj(T.subject).name, running: T.running, phase: T.phase });
  if (page === 'break') renderBreakTime();
  renderTodayChip();
}

$('#startBtn').addEventListener('click', () => (T.running ? pauseTimer() : startTimer()));
$('#resetBtn').addEventListener('click', () => {
  if (T.phase === 'break') { T.running = false; T.accum = 0; T.phase = 'focus'; say('breakOver'); renderTimer(); return; }
  endTimer(true);
});
$('#modeStop').addEventListener('click', () => setMode('stop'));
$('#modePomo').addEventListener('click', () => setMode('pomo'));
$('#subjectSel').addEventListener('change', (e) => { T.subject = e.target.value; renderTimer(); });
$('#miniBtn').addEventListener('click', () => api.toggleMini());
api.onMiniCommand((c) => {
  if (c === 'toggle') T.running ? pauseTimer() : startTimer();
  if (c === 'end') endTimer(true);
  if (c === 'ready') renderTimer();
});
window.addEventListener('beforeunload', () => { if (T.phase === 'focus') logSession(elapsed()); saveNow(); });

/* ================= المهام ================= */
function todaysTasks() {
  const today = dayKey();
  return S.tasks.filter((t) => !t.done || (t.doneAt && dayKey(new Date(t.doneAt)) === today));
}
function renderTasks() {
  const list = todaysTasks();
  const done = list.filter((t) => t.done).length;
  $('#taskCount').textContent = list.length ? `${arNum(done)} من ${arNum(list.length)} • كل مهمة = نقط` : 'كل مهمة بتخلصها = نقط';
  $('#taskBar').style.width = list.length ? (100 * done / list.length) + '%' : '0';
  if (!list.length) { $('#taskList').innerHTML = '<div class="empty">مفيش مهام لسه.. اكتب أول مهمة تحت</div>'; return; }
  const sorted = list.slice().sort((a, b) => (a.done - b.done) || (a.created - b.created));
  $('#taskList').innerHTML = sorted.map((t) => {
    const s = subj(t.subject);
    return `<div class="task ${t.done ? 'done' : ''}" data-id="${t.id}">
      <button class="check" data-act="toggle" aria-label="${t.done ? 'رجّعها' : 'خلصتها'}"><svg viewBox="0 0 24 24" fill="none" stroke="#0E1424" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></button>
      <span class="task-title">${esc(t.title)}</span>
      <span class="size">${t.size === 'big' ? 'كبيرة' : ''}</span>
      <span class="tag ltr" style="background:${esc(s.color)}26;color:${esc(s.color)}">${esc(s.name)}</span>
      <button class="del" data-act="del" aria-label="امسح المهمة">✕</button>
    </div>`;
  }).join('');
}
$('#taskList').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const id = b.closest('.task').dataset.id;
  const t = S.tasks.find((x) => x.id === id); if (!t) return;
  if (b.dataset.act === 'del') { S.tasks = S.tasks.filter((x) => x.id !== id); save(); renderTasks(); return; }
  t.done = !t.done;
  if (t.done) {
    t.doneAt = Date.now();
    if (!t.rewarded) { t.rewarded = true; const pts = t.size === 'big' ? 40 : 20; const before = levelOf(S.xp); S.xp += pts; onTaskDone(t, pts, before); }
  } else t.doneAt = null;
  save(); renderTasks(); renderHeader();
});
$('#taskForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = $('#taskInput').value.trim(); if (!title) return;
  S.tasks.push({ id: uid(), title, subject: $('#taskSubject').value, size: $('#taskSize').value, done: false, created: Date.now() });
  $('#taskInput').value = '';
  save(); renderTasks();
  if (!S.flags.taskAddSaid || Date.now() - S.flags.taskAddSaid > 30 * 60000) { S.flags.taskAddSaid = Date.now(); say('taskAdded'); }
});

function onTaskDone(t, pts, levelBefore) {
  const list = todaysTasks();
  const allDone = list.length > 1 && list.every((x) => x.done) && S.flags.allDoneDay !== dayKey();
  const lvl = levelOf(S.xp);
  if (allDone) {
    S.flags.allDoneDay = dayKey();
    say('allDone', {}, { bounce: true });
    celebrate('خلصت اليوم كله!', `${arNum(list.length)} مهام خلصوا النهارده. ارتاح، انت تستاهل`);
  } else {
    if (isAnatomy(t.subject) && S.charMode === 'auto') say('taskDoneAnatomy', { task: t.title }, { bounce: true });
    else say('taskDone', { task: t.title }, { bounce: true });
  }
  if (lvl > levelBefore) {
    const th = THEMES.find((x) => x.level === lvl);
    if (!allDone) celebrate(`وصلت المستوى ${arNum(lvl)}!`, th ? `فتحت اللون ال${th.name}.. جرّبه من صفحة المستوى` : 'كمّل كده يا دكتور');
  } else toast(`كسبت ${arNum(pts)} نقطة`);
  if (window.Together) Together.onDone(allDone ? 'allDone' : 'taskDone', t.title);
}

function celebrate(title, text) {
  $('#celebrateTitle').textContent = fem(title);
  $('#celebrateText').textContent = fem(text);
  $('#celebrateChar').innerHTML = CHAR_SVGS[currentChar || 'nabd'];
  $('#celebrate').classList.remove('hidden');
}
$('#celebrateOk').addEventListener('click', () => $('#celebrate').classList.add('hidden'));

/* ================= المستوى والألوان ================= */
const levelOf = (xp) => Math.floor(Math.sqrt(xp / 50)) + 1;
const xpFor = (lvl) => 50 * (lvl - 1) * (lvl - 1);
function renderRewards() {
  const lvl = levelOf(S.xp), a = xpFor(lvl), b = xpFor(lvl + 1);
  $('#levelTitle').textContent = `المستوى ${arNum(lvl)}`;
  $('#xpText').textContent = `${arNum(S.xp)} نقطة • فاضل ${arNum(b - S.xp)} للمستوى الجاي`;
  $('#xpBar').style.width = (100 * (S.xp - a) / (b - a)) + '%';
  $('#themeList').innerHTML = THEMES.map((t) => `<button class="theme ${S.theme === t.id ? 'on' : ''}" data-theme="${t.id}" ${lvl < t.level ? 'disabled' : ''}>
      <span class="swatch" style="background:${t.color}"></span><b>${t.name}</b>
      <span class="muted" style="font-size:12px">${lvl < t.level ? 'يفتح في المستوى ' + arNum(t.level) : (S.theme === t.id ? 'شغال' : 'متاح')}</span></button>`).join('');
}
$('#themeList').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-theme]'); if (!b || b.disabled) return;
  S.theme = b.dataset.theme; save(); applyTheme(); renderRewards();
});

/* ================= الهيدر والسايد بار ================= */
function todaySecs() {
  const k = dayKey();
  let s = S.sessions.filter((x) => x.d === k).reduce((a, x) => a + x.secs, 0);
  if (T.phase === 'focus') s += elapsed();
  return s;
}
function streak() {
  const days = new Set(S.sessions.map((s) => s.d));
  let n = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function renderTodayChip() { $('#todayChip').textContent = `النهارده: ${fmtDur(todaySecs())}`; }
function renderHeader() {
  const h = new Date().getHours();
  const hello = h >= 5 && h < 12 ? 'صباح الفل' : h >= 1 && h < 5 ? (IS_HER ? 'لسه صاحية' : 'لسه صاحي') : 'مساء الفل';
  $('#greet').textContent = `${hello} يا د. ${S.name || PROFILE.name || 'دكتور'}`;
  $('#today').textContent = new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  const st = streak();
  $('#streakChip').textContent = st ? `${arNum(st)} ${st === 1 ? 'يوم' : 'أيام'} ورا بعض` : 'ابدأ سلسلة أيام';
  $('#levelChip').textContent = `المستوى ${arNum(levelOf(S.xp))}`;
  renderTodayChip();
  renderExamBox();
}
function renderSubjectSelects() {
  const opts = S.subjects.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
  $('#subjectSel').innerHTML = opts; $('#taskSubject').innerHTML = opts;
  if (!S.subjects.find((s) => s.id === T.subject)) T.subject = S.subjects[0].id;
  $('#subjectSel').value = T.subject;
}

/* ================= تقسيم الشاشة ================= */
const QUICK = [
  { name: 'YouTube', url: 'https://www.youtube.com' },
  { name: 'Drive', url: 'https://drive.google.com' },
  { name: 'Docs', url: 'https://docs.google.com' },
  { name: 'AnkiWeb', url: 'https://ankiweb.net/decks' },
  { name: 'Telegram', url: 'https://web.telegram.org/a/' },
  { name: 'Google', url: 'https://www.google.com' }
];
let splitReady = false;
function ensureSplit() {
  if (splitReady) return;
  splitReady = true;
  [0, 1].forEach(buildPane);
  applyLayout();
}
function buildPane(i) {
  const pane = $('#pane' + i);
  pane.innerHTML = `<div class="pane-bar">
      <button class="icon-btn" data-nav="back" aria-label="رجوع" style="width:34px;height:34px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>
      <button class="icon-btn" data-nav="reload" aria-label="تحديث" style="width:34px;height:34px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v6h6"/></svg></button>
      <input class="field" data-url placeholder="اكتب لينك أو كلمة بحث" aria-label="العنوان">
      <button class="btn small" data-nav="lib" style="height:34px">من ملفاتي</button>
      <button class="btn small" data-nav="file" style="height:34px">فتح ملف</button>
    </div>
    <div class="pane-bar" style="padding-top:0">${QUICK.map((q) => `<button class="quick" data-go="${q.url}">${q.name}</button>`).join('')}</div>
    <div class="pane-body" style="flex:1;display:flex;min-height:0"></div>`;
  pane.querySelector('[data-url]').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    let v = e.target.value.trim(); if (!v) return;
    if (!/^(https?:|file:)/.test(v)) v = /^[\w-]+(\.[\w-]+)+/.test(v) ? 'https://' + v : 'https://www.google.com/search?q=' + encodeURIComponent(v);
    loadPane(i, v);
  });
  pane.addEventListener('click', async (e) => {
    const g = e.target.closest('[data-go]'); if (g) { loadPane(i, g.dataset.go); return; }
    const n = e.target.closest('[data-nav]'); if (!n) return;
    const wv = pane.querySelector('webview');
    if (n.dataset.nav === 'lib') { pickLibraryFile('افتح ملف في الجزء ده', (fid) => loadPane(i, 'lib:' + fid)); return; }
    if (n.dataset.nav === 'file') { const u = await api.pickFile(); if (u) loadPane(i, u); }
    else if (wv && n.dataset.nav === 'back' && wv.canGoBack()) wv.goBack();
    else if (wv && n.dataset.nav === 'reload') wv.reload();
  });
  loadPane(i, S.split.urls[i]);
}
function loadPane(i, url) {
  const pane = $('#pane' + i), body = pane.querySelector('.pane-body');
  S.split.urls[i] = url || ''; save();
  if (url && url.startsWith('lib:')) {
    const fid = url.slice(4), m = S.files && S.files.find((f) => f.id === fid);
    if (!m) { loadPane(i, ''); return; }
    pane.querySelector('[data-url]').value = m.name;
    mountPaneFile(i, fid, body); return;
  }
  unmountPane(i);
  pane.querySelector('[data-url]').value = url && !url.startsWith('file:') ? url : (url ? decodeURIComponent(url.split('/').pop()) : '');
  if (!url) {
    body.innerHTML = `<div class="pane-empty"><div><div style="font-size:18px;font-weight:700;margin-bottom:6px">${i === 0 ? 'الجزء الأول' : 'الجزء التاني'}</div>
      افتح ملف من «ملفاتي» تكتب عليه، أو PDF من جهازك، أو موقع من فوق<br>
      <button class="btn primary small" style="margin-top:12px" data-nav="lib">من ملفاتي</button> <button class="btn small" style="margin-top:12px" data-nav="file">PDF من الجهاز</button></div></div>`;
    return;
  }
  let wv = body.querySelector('webview');
  if (!wv) {
    body.innerHTML = '';
    wv = document.createElement('webview');
    wv.setAttribute('partition', 'persist:split');
    wv.setAttribute('plugins', '');
    wv.setAttribute('allowpopups', '');
    wv.style.flex = '1';
    wv.addEventListener('did-navigate', (e) => { if (!e.url.startsWith('file:')) { pane.querySelector('[data-url]').value = e.url; S.split.urls[i] = e.url; save(); } });
    body.appendChild(wv);
  }
  wv.setAttribute('src', url);
}
function applyLayout() {
  const L = S.split.layout, wrap = $('#splitWrap');
  $$('#layoutSeg button').forEach((b) => b.classList.toggle('on', b.dataset.layout === L));
  wrap.classList.toggle('vertical', L === 'v');
  const one = L === '1';
  $('#pane1').classList.toggle('hidden', one); $('#divider').classList.toggle('hidden', one);
  const r = one ? 1 : S.split.ratio;
  $('#pane0').style.flex = `${r} 1 0`; $('#pane1').style.flex = `${1 - r} 1 0`;
}
$('#layoutSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  S.split.layout = b.dataset.layout;
  S.split.ratio = b.dataset.layout === '65' ? 0.65 : 0.5;
  save(); applyLayout();
});
const PRESETS = {
  lecture: ['https://www.youtube.com', 'https://docs.google.com'],
  atlas: ['', 'https://www.google.com'],
  anki: ['', 'https://ankiweb.net/decks']
};
$('#presetSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const p = PRESETS[b.dataset.preset];
  S.split.layout = b.dataset.preset === 'atlas' ? '65' : '50';
  S.split.ratio = S.split.layout === '65' ? 0.65 : 0.5;
  applyLayout(); loadPane(0, p[0]); loadPane(1, p[1]);
});
$$('[data-snap]').forEach((b) => b.addEventListener('click', () => {
  api.snap(b.dataset.snap);
  if (b.dataset.snap !== 'full') toast('افتح البرنامج التاني وحطه في النص الفاضي');
}));
(function divider() {
  const d = $('#divider'), wrap = $('#splitWrap');
  let drag = false;
  d.addEventListener('mousedown', (e) => { drag = true; wrap.classList.add('dragging'); e.preventDefault(); });
  window.addEventListener('mouseup', () => { if (drag) { drag = false; wrap.classList.remove('dragging'); save(); } });
  window.addEventListener('mousemove', (e) => {
    if (!drag) return;
    const r = wrap.getBoundingClientRect();
    let ratio = S.split.layout === 'v' ? (e.clientY - r.top) / r.height : (r.right - e.clientX) / r.width; // RTL: الجزء الأول على اليمين
    ratio = Math.max(0.2, Math.min(0.8, ratio));
    S.split.ratio = ratio; applyLayout();
  });
})();

/* ================= الاستراحة ================= */
function renderBreakTime() {
  const on = T.phase === 'break';
  $('#breakTime').textContent = on ? fmtClock(shown()) : '--:--';
  $('#breakTitle').textContent = on ? 'وقت الاستراحة' : 'مفيش بريك دلوقتي';
  $('#breakSub').textContent = on ? 'خد نفسك وارجع أقوى' : 'البريك بيبدأ لوحده بعد جلسة البومودورو';
}
function renderBreak() { renderBreakTime(); if (!$('#memory').children.length) newMemory(); }

let breathT = null;
$('#breathBtn').addEventListener('click', () => {
  const el = $('#breath');
  clearTimeout(breathT);
  const end = Date.now() + 60000;
  const step = (i) => {
    if (Date.now() > end) { el.className = 'breath'; el.textContent = 'برافو'; return; }
    const s = [['in', 'شهيق', 4000], ['in', 'اكتم', 4000], ['out', 'زفير', 6000]][i % 3];
    el.className = 'breath ' + s[0]; el.textContent = s[1];
    breathT = setTimeout(() => step(i + 1), s[2]);
  };
  step(0);
});

let mult = null;
function multQuestion() {
  const a = 2 + Math.floor(Math.random() * 11), b = 2 + Math.floor(Math.random() * 11), ans = a * b;
  const opts = new Set([ans]);
  while (opts.size < 4) opts.add(Math.max(2, ans + (Math.floor(Math.random() * 9) - 4) * (Math.random() < 0.5 ? 1 : a)));
  mult.ans = ans;
  $('#multQ').textContent = `${a} × ${b}`;
  $('#multOpts').innerHTML = [...opts].sort(() => Math.random() - 0.5).map((o) => `<button data-v="${o}">${o}</button>`).join('');
}
$('#multBtn').addEventListener('click', () => {
  mult = { score: 0, end: Date.now() + 60000 };
  multQuestion();
  clearInterval(multBtn._t);
  multBtn._t = setInterval(() => {
    const left = Math.ceil((mult.end - Date.now()) / 1000);
    if (left <= 0) {
      clearInterval(multBtn._t);
      $('#multInfo').textContent = `النتيجة: ${arNum(mult.score)}`;
      $('#multOpts').innerHTML = ''; $('#multQ').textContent = `${mult.score} ✓`;
      if (mult.score > (S.flags.multBest || 0)) { S.flags.multBest = mult.score; save(); toast('رقم قياسي جديد!'); }
      mult = null; return;
    }
    $('#multInfo').textContent = `${arNum(left)} ث • ${arNum(mult.score)} صح`;
  }, 250);
});
const multBtn = $('#multBtn');
$('#multOpts').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || !mult) return;
  const ok = +b.dataset.v === mult.ans;
  b.classList.add(ok ? 'ok' : 'bad');
  if (ok) mult.score++;
  setTimeout(() => mult && multQuestion(), 250);
});

const MEM_WORDS = ['Femur', 'Aorta', 'Neuron', 'Atrium', 'Ulna', 'Axon', 'Liver', 'Alveoli'];
let mem = null;
function newMemory() {
  const cards = MEM_WORDS.concat(MEM_WORDS).sort(() => Math.random() - 0.5);
  mem = { cards, open: [], matched: new Set(), moves: 0, lock: false };
  $('#memory').innerHTML = cards.map((w, i) => `<button data-i="${i}" aria-label="كارت ${i + 1}">${w}</button>`).join('');
  $('#memInfo').textContent = '';
}
$('#memBtn').addEventListener('click', newMemory);
$('#memory').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || !mem || mem.lock) return;
  const i = +b.dataset.i;
  if (mem.matched.has(i) || mem.open.includes(i)) return;
  b.classList.add('open'); mem.open.push(i);
  if (mem.open.length === 2) {
    mem.moves++;
    const [x, y] = mem.open;
    if (mem.cards[x] === mem.cards[y]) {
      mem.matched.add(x); mem.matched.add(y);
      $$('#memory button').forEach((el) => { if (mem.matched.has(+el.dataset.i)) el.classList.add('matched'); });
      mem.open = [];
      if (mem.matched.size === mem.cards.length) $('#memInfo').textContent = `خلصت في ${arNum(mem.moves)} محاولة`;
    } else {
      mem.lock = true;
      setTimeout(() => { $$('#memory button').forEach((el) => { if (!mem.matched.has(+el.dataset.i)) el.classList.remove('open'); }); mem.open = []; mem.lock = false; }, 700);
    }
    if (mem.matched.size !== mem.cards.length) $('#memInfo').textContent = `${arNum(mem.moves)} محاولة`;
  }
});

/* ================= الإحصائيات ================= */
function renderStats() {
  const today = todaySecs();
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 6);
  const weekKeys = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); weekKeys.push(dayKey(d)); }
  const week = S.sessions.filter((s) => weekKeys.includes(s.d));
  const weekSecs = week.reduce((a, s) => a + s.secs, 0) + (T.phase === 'focus' ? elapsed() : 0);
  const total = S.sessions.reduce((a, s) => a + s.secs, 0);
  $('#statRow').innerHTML = [
    ['النهارده', fmtDur(today)], ['الأسبوع ده', fmtDur(weekSecs)], ['من الأول', fmtDur(total)],
    ['أيام ورا بعض', arNum(streak())], ['مهام خلصت', arNum(S.tasks.filter((t) => t.done).length)]
  ].map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('');

  const perDay = weekKeys.map((k) => {
    const m = {}; S.sessions.filter((s) => s.d === k).forEach((s) => { m[s.subject] = (m[s.subject] || 0) + s.secs; });
    return m;
  });
  const max = Math.max(3600, ...perDay.map((m) => Object.values(m).reduce((a, b) => a + b, 0)));
  $('#chart').innerHTML = perDay.map((m, i) => {
    const tot = Object.values(m).reduce((a, b) => a + b, 0);
    const d = new Date(weekKeys[i] + 'T12:00:00');
    const segs = Object.entries(m).map(([id, secs]) => `<div style="height:${(100 * secs / tot).toFixed(1)}%;background:${esc(subj(id).color)}" title="${esc(subj(id).name)}: ${fmtDur(secs)}"></div>`).join('');
    return `<div class="col"><div class="val">${tot ? (tot / 3600).toFixed(1) : ''}</div>
      <div class="stack" style="height:${Math.max(2, 100 * tot / max).toFixed(1)}%">${segs}</div>
      <div class="lab">${d.toLocaleDateString('ar-EG', { weekday: 'short' })}</div></div>`;
  }).join('');
  $('#legend').innerHTML = S.subjects.map((s) => `<span class="ltr"><i style="background:${esc(s.color)}"></i>${esc(s.name)}</span>`).join('');
  const bySub = {}; week.forEach((s) => { bySub[s.subject] = (bySub[s.subject] || 0) + s.secs; });
  const subMax = Math.max(1, ...Object.values(bySub));
  const rows = Object.entries(bySub).sort((a, b) => b[1] - a[1]);
  $('#subjBreak').innerHTML = rows.length ? rows.map(([id, secs]) => `<div class="subj-row"><span class="ltr" style="width:110px">${esc(subj(id).name)}</span>
      <div class="bar"><div style="width:${(100 * secs / subMax).toFixed(1)}%;background:${esc(subj(id).color)}"></div></div><span style="width:70px">${fmtDur(secs)}</span></div>`).join('')
    : '<div class="empty">لسه مفيش جلسات الأسبوع ده.. شغّل التايمر وابدأ</div>';
}

/* ================= الإعدادات ================= */
function renderSettings() {
  $('#setName').value = S.name;
  $('#setFocus').value = S.focusMin; $('#setBreak').value = S.breakMin;
  if (IS_HER && !$('#setChar').dataset.her) { $('#setChar').dataset.her = 1; $('#setChar').innerHTML = '<option value="auto">على حسب اللي بيحصل (كلهم)</option><option value="tooth">سِنّة بس</option><option value="wisdom">ضرس العقل بس</option><option value="brush">فُرشة بس</option><option value="her">انتي في المستقبل بس</option>'; }
  $('#setChar').value = S.charMode; $('#setCharShow').checked = S.charShow; $('#setSound').checked = S.sound;
  $('#subjEdit').innerHTML = S.subjects.map((s, i) => `<div class="subj-edit">
      <input type="color" value="${esc(s.color)}" data-i="${i}" data-k="color" aria-label="لون المادة">
      <input class="field ltr" value="${esc(s.name)}" data-i="${i}" data-k="name" maxlength="30" aria-label="اسم المادة">
      <button class="icon-btn" data-del="${i}" aria-label="امسح المادة" ${S.subjects.length < 2 ? 'disabled' : ''}>✕</button></div>`).join('');
}
const bind = (sel, fn) => $(sel).addEventListener('change', (e) => { fn(e.target); save(); renderHeader(); });
bind('#setName', (el) => { S.name = el.value.trim(); });
bind('#setFocus', (el) => { S.focusMin = Math.max(5, Math.min(180, +el.value || 50)); el.value = S.focusMin; if (!T.running) setMode(T.mode); });
bind('#setBreak', (el) => { S.breakMin = Math.max(1, Math.min(60, +el.value || 10)); el.value = S.breakMin; if (!T.running) setMode(T.mode); });
bind('#setChar', (el) => { S.charMode = el.value; say('welcomeBack'); });
bind('#setCharShow', (el) => { S.charShow = el.checked; applyCharVisibility(); });
bind('#setSound', (el) => { S.sound = el.checked; if (S.sound) chime(); });
$('#subjEdit').addEventListener('change', (e) => {
  const el = e.target; if (!el.dataset.k) return;
  const s = S.subjects[+el.dataset.i]; if (!s) return;
  s[el.dataset.k] = el.dataset.k === 'name' ? (el.value.trim() || s.name) : el.value;
  save(); renderSubjectSelects(); renderTasks(); renderTimer();
});
$('#subjEdit').addEventListener('click', (e) => {
  const b = e.target.closest('[data-del]'); if (!b || S.subjects.length < 2) return;
  S.subjects.splice(+b.dataset.del, 1);
  save(); renderSettings(); renderSubjectSelects(); renderTasks();
});
$('#addSubj').addEventListener('click', () => {
  S.subjects.push({ id: uid(), name: 'مادة جديدة', color: pick(['#F472B6', '#FB923C', '#34D399', '#38BDF8', '#E879F9']) });
  save(); renderSettings(); renderSubjectSelects();
});
$('#exportBtn').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
  a.download = `zaker-backup-${dayKey()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});
$('#importBtn').addEventListener('click', () => $('#importFile').click());
$('#importFile').addEventListener('change', async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data || !Array.isArray(data.tasks) || !Array.isArray(data.sessions)) throw new Error('bad');
    S = Object.assign(defaults(), data); saveNow(); location.reload();
  } catch { toast('الملف ده مش نسخة احتياطية من ذاكِر'); }
  e.target.value = '';
});
$('#wipeBtn').addEventListener('click', () => {
  if (!confirm('هتمسح كل المهام والإحصائيات والإعدادات. متأكد؟ (مش هينفع ترجعها)')) return;
  localStorage.removeItem(STORE); location.reload();
});

/* ================= مراقبة المواقف (كل دقيقة) ================= */
function watch() {
  if (page === 'exams') renderExams();
  renderExamSummary();
  const now = new Date(), h = now.getHours(), k = dayKey();
  const undone = todaysTasks().filter((t) => !t.done).length;
  const all = todaysTasks().length;
  // سهر
  if (h >= 1 && h < 5 && S.flags.lateNight !== k) { S.flags.lateNight = k; say('lateNight', {}, { bounce: true }); return; }
  // متأخر عن الجدول
  if (h >= 20 && all && undone > all / 2 && S.flags.behind !== k) {
    S.flags.behind = k; say('behind', { time: now.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }), left: arNum(undone) }, { bounce: true }); return;
  }
  // قاعد ومش بيذاكر
  const lastEnd = S.sessions.length ? S.sessions[S.sessions.length - 1].end : S.lastOpen;
  if (!T.running && undone && h >= 9 && h < 24 && Date.now() - Math.max(lastEnd, openedAt) > 25 * 60000 && Date.now() - (S.flags.idleAt || 0) > 40 * 60000) {
    S.flags.idleAt = Date.now(); say('idle'); return;
  }
}

/* ================= البداية ================= */
const openedAt = Date.now();
function init() {
  if (IS_HER) $('#taskInput').placeholder = 'مهمة جديدة.. مثلاً: Dental anatomy';
  applyTheme(); applyCharVisibility();
  renderSubjectSelects(); renderHeader(); renderTasks(); setMode('stop');
  const away = S.lastOpen && Date.now() - S.lastOpen > 2 * 86400000;
  if (new Date().getHours() >= 1 && new Date().getHours() < 5) say('lateNight');
  else if (examGreeting()) { /* الكراكتر اتكلم عن الامتحانات */ }
  else if (away) say('welcomeBack');
  else say('welcome');
  S.lastOpen = Date.now(); save();
  setInterval(tick, 500);
  setInterval(watch, 60000);
  setInterval(() => { renderHeader(); }, 5 * 60000);
  api.onMiniClosed(() => {});
}
// init() بتتشغل من آخر exams.js
