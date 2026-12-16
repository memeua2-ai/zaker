'use strict';
/* ذاكِر — ملفاتي + عارض PDF تفاعلي (قلم، هايلايت، ممحاة، ملاحظات، علامات) */

/* ---------- التخزين (IndexedDB) ---------- */
const FDB = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('zaker-files', 1);
    r.onupgradeneeded = () => { const db = r.result; db.createObjectStore('files', { keyPath: 'id' }); db.createObjectStore('ann', { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (store, mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(store, mode); const st = t.objectStore(store); const out = fn(st); t.oncomplete = () => res(out instanceof IDBRequest ? out.result : out); t.onerror = () => rej(t.error); }); };
  return {
    put: (store, v) => tx(store, 'readwrite', (st) => st.put(v)),
    get: (store, id) => tx(store, 'readonly', (st) => st.get(id)),
    del: (store, id) => tx(store, 'readwrite', (st) => st.delete(id)),
    all: (store) => tx(store, 'readonly', (st) => st.getAll())
  };
})();
// قايمة الملفات (من غير المحتوى) بتتحفظ في S عشان تبقى سريعة
if (!Array.isArray(S.files)) S.files = [];

async function addFiles(fileList) {
  const added = [];
  for (const f of fileList) {
    if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) { toast(`«${f.name}» مش PDF`); continue; }
    const id = uid() + uid();
    let pages = 0;
    try { const lib = await zakerPdfjs(); const d = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise; pages = d.numPages; d.destroy(); } catch { /* هنحسبها بعدين */ }
    await FDB.put('files', { id, blob: f });
    const meta = { id, name: f.name.replace(/\.pdf$/i, ''), size: f.size, pages, added: Date.now(), lastPage: 1, opened: 0 };
    S.files.unshift(meta); added.push(meta);
  }
  save();
  return added;
}
async function deleteFile(id) {
  await FDB.del('files', id); await FDB.del('ann', id);
  S.files = S.files.filter((f) => f.id !== id);
  (S.exams || []).forEach((e) => e.items.forEach((it) => { if (it.fileId === id) delete it.fileId; }));
  save();
}
const fileMeta = (id) => S.files.find((f) => f.id === id);

/* ---------- العارض ---------- */
const PEN_COLORS = ['#1F2433', '#DC2626', '#2563EB', '#16A34A'];
const HL_COLORS = ['#FDE047', '#86EFAC', '#F9A8D4', '#7DD3FC'];
class PdfViewer {
  constructor(host, fileId, opts = {}) {
    this.host = host; this.id = fileId; this.opts = opts;
    this.tool = 'hand'; this.pen = PEN_COLORS[1]; this.hl = HL_COLORS[0];
    this.zoom = 1; this.pages = []; this.undo = []; this.ann = { id: fileId, pages: {}, bookmarks: [] };
    this.build(); this.load();
  }
  build() {
    const compact = !!this.opts.compact;
    this.host.innerHTML = `<div class="pv">
      <div class="pv-bar">
        ${this.opts.onClose ? '<button class="icon-btn" data-a="close" aria-label="رجوع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>' : ''}
        <b class="pv-title ltr"></b>
        <span class="pv-page"><input class="field" data-a="goto" type="number" min="1" aria-label="رقم الصفحة"> / <span data-n></span></span>
        <span class="pv-sep"></span>
        <button class="icon-btn" data-a="zout" aria-label="صغّر">−</button>
        <button class="icon-btn" data-a="fit" aria-label="على قد العرض" style="width:auto;padding:0 10px;font-size:12px">العرض</button>
        <button class="icon-btn" data-a="zin" aria-label="كبّر">+</button>
        <span class="pv-sep"></span>
        <div class="seg pv-tools">
          <button data-t="hand" class="on" title="تصفح">تصفح</button>
          <button data-t="pen" title="قلم">قلم</button>
          <button data-t="hl" title="هايلايت">هايلايت</button>
          <button data-t="eraser" title="ممحاة">ممحاة</button>
          <button data-t="note" title="ملاحظة">ملاحظة</button>
        </div>
        <span class="pv-colors"></span>
        <button class="icon-btn" data-a="undo" aria-label="تراجع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v6h6"/></svg></button>
        <button class="icon-btn" data-a="mark" aria-label="علامة على الصفحة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>
        <select class="field pv-marks" data-a="marks" aria-label="العلامات"></select>
        ${compact ? '' : '<button class="btn small pv-timer" data-a="timer"></button>'}
      </div>
      <div class="pv-scroll"><div class="pv-pages"></div></div>
    </div>`;
    this.el = this.host.querySelector('.pv');
    this.scroll = this.el.querySelector('.pv-scroll');
    this.pagesEl = this.el.querySelector('.pv-pages');
    this.el.querySelector('.pv-title').textContent = fileMeta(this.id)?.name || '';
    this.el.addEventListener('click', (e) => this.onBar(e));
    this.el.querySelector('[data-a=goto]').addEventListener('change', (e) => this.goTo(+e.target.value));
    this.el.querySelector('[data-a=marks]').addEventListener('change', (e) => { if (e.target.value) this.goTo(+e.target.value); e.target.value = ''; });
    this.scroll.addEventListener('scroll', () => this.onScroll());
    this.renderColors();
    this.ro = new ResizeObserver(() => { if (this.fitMode) { cancelAnimationFrame(this.rf); this.rf = requestAnimationFrame(() => this.fit()); } });
    this.ro.observe(this.scroll);
    this.timerT = setInterval(() => this.renderTimer(), 1000); this.renderTimer();
  }
  async load() {
    const rec = await FDB.get('files', this.id);
    if (!rec) { this.pagesEl.innerHTML = '<div class="empty">الملف ده مش موجود</div>'; return; }
    this.ann = (await FDB.get('ann', this.id)) || this.ann;
    this.ann.pages = this.ann.pages || {}; this.ann.bookmarks = this.ann.bookmarks || [];
    const lib = await zakerPdfjs();
    this.doc = await lib.getDocument({ data: new Uint8Array(await rec.blob.arrayBuffer()), isEvalSupported: false, standardFontDataUrl: new URL('vendor/pdfjs/standard_fonts/', location.href).href, cMapUrl: new URL('vendor/pdfjs/cmaps/', location.href).href, cMapPacked: true }).promise;
    const m = fileMeta(this.id);
    if (m) { m.pages = this.doc.numPages; m.opened = Date.now(); save(); }
    this.el.querySelector('[data-n]').textContent = this.doc.numPages;
    const first = await this.doc.getPage(1);
    this.base = first.getViewport({ scale: 1 });
    for (let i = 1; i <= this.doc.numPages; i++) {
      const wrap = document.createElement('div');
      wrap.className = 'pv-p'; wrap.dataset.n = i;
      wrap.innerHTML = '<canvas class="pv-c"></canvas><canvas class="pv-ink"></canvas><div class="pv-notes"></div><span class="pv-num">' + i + '</span>';
      this.pagesEl.appendChild(wrap);
      this.pages.push({ n: i, wrap, rendered: 0 });
      this.bindInk(this.pages[i - 1]);
    }
    this.io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) this.renderPage(+en.target.dataset.n); }), { root: this.scroll, rootMargin: '600px 0px' });
    this.pages.forEach((p) => this.io.observe(p.wrap));
    this.fitMode = true; this.fit();
    this.renderMarks();
    const last = this.opts.page || m?.lastPage || 1;
    requestAnimationFrame(() => this.goTo(last, true));
  }
  pageSize() { return { w: Math.round(this.base.width * this.zoom), h: Math.round(this.base.height * this.zoom) }; }
  layout() {
    const { w, h } = this.pageSize();
    this.pages.forEach((p) => { p.wrap.style.width = w + 'px'; p.wrap.style.height = h + 'px'; p.rendered = 0; });
    this.pages.forEach((p) => { const r = p.wrap.getBoundingClientRect(), s = this.scroll.getBoundingClientRect(); if (r.bottom > s.top - 600 && r.top < s.bottom + 600) this.renderPage(p.n); });
  }
  fit() { if (!this.base) return; const avail = this.scroll.clientWidth - 32; this.zoom = Math.max(0.3, Math.min(3, avail / this.base.width)); this.layout(); }
  setZoom(z) { const cur = this.current(); this.fitMode = false; this.zoom = Math.max(0.3, Math.min(4, z)); this.layout(); this.goTo(cur, true); }
  async renderPage(n) {
    const p = this.pages[n - 1]; if (!p || p.rendered === this.zoom) return;
    p.rendered = this.zoom;
    const page = await this.doc.getPage(n);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const vp = page.getViewport({ scale: this.zoom * dpr });
    const c = p.wrap.querySelector('.pv-c');
    c.width = vp.width; c.height = vp.height;
    if (p.task) try { p.task.cancel(); } catch {}
    p.task = page.render({ canvasContext: c.getContext('2d'), viewport: vp });
    try { await p.task.promise; } catch { return; }
    const ink = p.wrap.querySelector('.pv-ink');
    ink.width = vp.width; ink.height = vp.height;
    this.drawInk(n); this.renderNotes(n);
  }
  pageAnn(n) { return (this.ann.pages[n] = this.ann.pages[n] || { strokes: [], notes: [] }); }
  drawInk(n, extra) {
    const p = this.pages[n - 1]; const c = p.wrap.querySelector('.pv-ink'); const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    const list = this.pageAnn(n).strokes.concat(extra ? [extra] : []);
    list.forEach((s) => {
      if (!s.pts.length) return;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = s.c; ctx.globalAlpha = s.t === 'hl' ? 0.35 : 1;
      ctx.lineWidth = s.w * c.width;
      ctx.beginPath(); ctx.moveTo(s.pts[0][0] * c.width, s.pts[0][1] * c.height);
      s.pts.forEach(([x, y]) => ctx.lineTo(x * c.width, y * c.height));
      if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] * c.width + 0.1, s.pts[0][1] * c.height);
      ctx.stroke(); ctx.restore();
    });
  }
  bindInk(p) {
    const ink = p.wrap.querySelector('.pv-ink');
    let cur = null;
    const pos = (e) => { const r = ink.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    ink.addEventListener('pointerdown', (e) => {
      if (this.tool === 'hand') return;
      e.preventDefault();
      if (this.tool === 'note') { this.addNote(p.n, pos(e)); return; }
      ink.setPointerCapture(e.pointerId);
      if (this.tool === 'eraser') { cur = { eraser: true }; this.erase(p.n, pos(e)); return; }
      cur = { t: this.tool, c: this.tool === 'hl' ? this.hl : this.pen, w: this.tool === 'hl' ? 0.022 : 0.0035, pts: [pos(e)] };
    });
    ink.addEventListener('pointermove', (e) => {
      if (!cur) return;
      if (cur.eraser) { this.erase(p.n, pos(e)); return; }
      const pt = pos(e);
      if (cur.t === 'hl' && cur.pts.length) pt[1] = cur.pts[0][1] + (pt[1] - cur.pts[0][1]) * 0.15; // الهايلايت بيمشي على السطر
      cur.pts.push(pt); this.drawInk(p.n, cur);
    });
    const end = () => {
      if (!cur) return;
      if (!cur.eraser && cur.pts.length) { this.pageAnn(p.n).strokes.push(cur); this.undo.push({ type: 'stroke', n: p.n }); this.persist(); }
      cur = null; this.drawInk(p.n);
    };
    ink.addEventListener('pointerup', end); ink.addEventListener('pointercancel', end);
  }
  erase(n, [x, y]) {
    const a = this.pageAnn(n), r = 0.018, ratio = this.base.height / this.base.width;
    const before = a.strokes.length;
    const removed = a.strokes.filter((s) => s.pts.some(([px, py]) => Math.hypot(px - x, (py - y) * ratio) < r));
    if (!removed.length) return;
    a.strokes = a.strokes.filter((s) => !removed.includes(s));
    this.undo.push({ type: 'erase', n, strokes: removed });
    if (a.strokes.length !== before) { this.drawInk(n); this.persist(); }
  }
  addNote(n, [x, y]) {
    const note = { id: uid(), x, y, text: '' };
    this.pageAnn(n).notes.push(note); this.undo.push({ type: 'note', n, id: note.id });
    this.renderNotes(n, note.id); this.persist();
  }
  renderNotes(n, focusId) {
    const p = this.pages[n - 1]; const layer = p.wrap.querySelector('.pv-notes');
    layer.innerHTML = '';
    this.pageAnn(n).notes.forEach((nt) => {
      const d = document.createElement('div');
      d.className = 'pv-note'; d.style.left = (nt.x * 100) + '%'; d.style.top = (nt.y * 100) + '%';
      d.innerHTML = '<button class="pv-note-x" aria-label="امسح الملاحظة">✕</button><textarea placeholder="اكتب ملاحظتك…"></textarea>';
      const ta = d.querySelector('textarea'); ta.value = nt.text;
      ta.addEventListener('input', () => { nt.text = ta.value; this.persist(); });
      d.querySelector('.pv-note-x').addEventListener('click', () => { const a = this.pageAnn(n); a.notes = a.notes.filter((z) => z.id !== nt.id); this.renderNotes(n); this.persist(); });
      layer.appendChild(d);
      if (focusId === nt.id) setTimeout(() => ta.focus(), 30);
    });
  }
  doUndo() {
    const u = this.undo.pop(); if (!u) { toast('مفيش حاجة ترجعها'); return; }
    const a = this.pageAnn(u.n);
    if (u.type === 'stroke') a.strokes.pop();
    if (u.type === 'erase') a.strokes.push(...u.strokes);
    if (u.type === 'note') a.notes = a.notes.filter((z) => z.id !== u.id);
    this.drawInk(u.n); this.renderNotes(u.n); this.persist();
  }
  persist() { clearTimeout(this.pt); this.pt = setTimeout(() => FDB.put('ann', this.ann).catch(() => toast('مقدرتش أحفظ الرسم')), 400); }
  current() {
    const s = this.scroll.getBoundingClientRect(); const mid = s.top + s.height * 0.35;
    const p = this.pages.find((pp) => { const r = pp.wrap.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; });
    return p ? p.n : 1;
  }
  goTo(n, instant) {
    n = Math.max(1, Math.min(this.pages.length, n || 1));
    const p = this.pages[n - 1]; if (!p) return;
    this.scroll.scrollTo({ top: p.wrap.offsetTop - 12, behavior: instant ? 'auto' : 'smooth' });
  }
  onScroll() {
    clearTimeout(this.st);
    this.st = setTimeout(() => {
      const n = this.current();
      this.el.querySelector('[data-a=goto]').value = n;
      const m = fileMeta(this.id); if (m && m.lastPage !== n) { m.lastPage = n; save(); }
      this.el.querySelector('[data-a=mark]').classList.toggle('on', this.ann.bookmarks.includes(n));
    }, 120);
  }
  renderMarks() {
    const sel = this.el.querySelector('[data-a=marks]');
    const b = this.ann.bookmarks.slice().sort((a, c) => a - c);
    sel.innerHTML = `<option value="">العلامات (${b.length})</option>` + b.map((n) => `<option value="${n}">صفحة ${n}</option>`).join('');
  }
  renderColors() {
    const box = this.el.querySelector('.pv-colors');
    const list = this.tool === 'hl' ? HL_COLORS : this.tool === 'pen' ? PEN_COLORS : [];
    const cur = this.tool === 'hl' ? this.hl : this.pen;
    box.innerHTML = list.map((c) => `<button class="pv-dot ${c === cur ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="لون"></button>`).join('');
  }
  renderTimer() {
    const b = this.el && this.el.querySelector('[data-a=timer]'); if (!b) return;
    b.textContent = T.running ? `${T.phase === 'break' ? 'بريك' : 'بتذاكر'} ${fmtClock(shown())} • وقّف` : 'شغّل التايمر';
    b.classList.toggle('primary', !T.running);
  }
  onBar(e) {
    const t = e.target.closest('[data-t]'); const a = e.target.closest('[data-a]'); const c = e.target.closest('[data-c]');
    if (t) {
      this.tool = t.dataset.t;
      this.el.querySelectorAll('.pv-tools button').forEach((b) => b.classList.toggle('on', b === t));
      this.el.classList.toggle('drawing', this.tool !== 'hand');
      this.renderColors();
      if (this.tool === 'note') toast('دوس على أي مكان في الصفحة تحط ملاحظة');
      return;
    }
    if (c) { if (this.tool === 'hl') this.hl = c.dataset.c; else this.pen = c.dataset.c; this.renderColors(); return; }
    if (!a) return;
    const act = a.dataset.a;
    if (act === 'close') { this.destroy(); this.opts.onClose(); }
    if (act === 'zin') this.setZoom(this.zoom * 1.2);
    if (act === 'zout') this.setZoom(this.zoom / 1.2);
    if (act === 'fit') { this.fitMode = true; const cur = this.current(); this.fit(); this.goTo(cur, true); }
    if (act === 'undo') this.doUndo();
    if (act === 'mark') {
      const n = this.current(); const i = this.ann.bookmarks.indexOf(n);
      if (i > -1) this.ann.bookmarks.splice(i, 1); else this.ann.bookmarks.push(n);
      a.classList.toggle('on', i === -1); this.renderMarks(); this.persist();
      toast(i > -1 ? 'شلت العلامة' : `علّمت صفحة ${n}`);
    }
    if (act === 'timer') { T.running ? pauseTimer() : startTimer(); this.renderTimer(); }
  }
  destroy() { clearInterval(this.timerT); if (this.io) this.io.disconnect(); if (this.ro) this.ro.disconnect(); if (this.doc) this.doc.destroy(); FDB.put('ann', this.ann).catch(() => {}); }
}
window.PdfViewer = PdfViewer;

/* ---------- صفحة ملفاتي ---------- */
let mainViewer = null;
function renderLibrary() {
  const grid = $('#libGrid');
  if (mainViewer) return;
  $('#libList').classList.remove('hidden'); $('#libViewer').classList.add('hidden');
  const linked = new Map();
  (S.exams || []).forEach((e) => e.items.forEach((it) => { if (it.fileId) linked.set(it.fileId, `${e.name.replace(/ Module$/, '')} • ${it.no ? '#' + pad(it.no) + ' ' : ''}${it.title}`); }));
  grid.innerHTML = S.files.length ? S.files.map((f) => `<div class="lib-card" data-id="${f.id}">
      <button class="lib-open" data-open="${f.id}">
        <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/></svg>
        <b class="ltr">${esc(f.name)}</b>
        <span class="muted">${f.pages ? `صفحة ${arNum(f.lastPage || 1)} من ${arNum(f.pages)}` : ''}</span>
        ${f.pages ? `<span class="bar" style="width:100%"><span style="display:block;height:100%;width:${(100 * (f.lastPage || 1) / f.pages).toFixed(0)}%;background:var(--accent)"></span></span>` : ''}
        ${linked.has(f.id) ? `<span class="tag ltr" style="background:#26304A;color:var(--muted);white-space:normal">${esc(linked.get(f.id))}</span>` : ''}
      </button>
      <button class="del lib-del" data-del="${f.id}" aria-label="امسح الملف">امسح</button>
    </div>`).join('') : '<div class="empty" style="grid-column:1/-1">لسه مفيش ملفات.. ضيف PDF المحاضرات والملازم من جهازك</div>';
}
function openViewer(id, page) {
  go('library');
  $('#libList').classList.add('hidden'); $('#libViewer').classList.remove('hidden');
  if (mainViewer) mainViewer.destroy();
  mainViewer = new PdfViewer($('#libViewer'), id, { page, onClose: () => { mainViewer = null; renderLibrary(); } });
}
window.openViewer = openViewer;
$('#libAdd').addEventListener('change', async (e) => {
  const added = await addFiles([...e.target.files]); e.target.value = '';
  if (added.length) { toast(`اتضاف ${arNum(added.length)} ملف`); renderLibrary(); }
});
$('#libGrid').addEventListener('click', async (e) => {
  const o = e.target.closest('[data-open]'), d = e.target.closest('[data-del]');
  if (o) openViewer(o.dataset.open);
  if (d) {
    const f = fileMeta(d.dataset.del);
    if (!confirm(`هتمسح «${f.name}» وكل الرسم والملاحظات اللي عليه. متأكد؟`)) return;
    await deleteFile(d.dataset.del); renderLibrary();
  }
});

/* ---------- اختيار ملف (للمحاضرات ولتقسيم الشاشة) ---------- */
function pickLibraryFile(title, onPick) {
  const box = document.createElement('div');
  box.className = 'overlay'; box.style.zIndex = 85;
  box.innerHTML = `<div class="modal exam-modal" style="width:560px">
    <div class="card-head"><h3 style="margin:0">${esc(title)}</h3><button class="icon-btn" data-x aria-label="اقفل">✕</button></div>
    <div style="display:flex;flex-direction:column;gap:8px;max-height:50vh;overflow:auto;margin:10px 0">${S.files.map((f) => `<button class="track" data-pick="${f.id}" style="border:0;color:inherit;text-align:right"><span class="t-name ltr">${esc(f.name)}</span><span class="muted" style="font-size:12px">${f.pages ? arNum(f.pages) + ' صفحة' : ''}</span></button>`).join('') || '<div class="empty">مفيش ملفات لسه</div>'}</div>
    <label class="btn primary" style="display:inline-flex;align-items:center;align-self:flex-start">ضيف من الجهاز<input type="file" accept="application/pdf" class="hidden" data-new></label>
  </div>`;
  document.body.appendChild(box);
  const close = () => box.remove();
  box.addEventListener('click', (e) => {
    if (e.target === box || e.target.closest('[data-x]')) close();
    const p = e.target.closest('[data-pick]'); if (p) { close(); onPick(p.dataset.pick); }
  });
  box.querySelector('[data-new]').addEventListener('change', async (e) => {
    const added = await addFiles([...e.target.files]); if (added[0]) { close(); onPick(added[0].id); }
  });
}
window.pickLibraryFile = pickLibraryFile;

/* ---------- ربط الملف بالمحاضرة ---------- */
function openLectureFile(examId, itemId) {
  const e = (S.exams || []).find((x) => x.id === examId); const it = e && e.items.find((x) => x.id === itemId); if (!it) return;
  if (it.fileId && fileMeta(it.fileId)) { openViewer(it.fileId); return; }
  pickLibraryFile(`ملف محاضرة: ${it.title}`, (fid) => { it.fileId = fid; save(); openViewer(fid); });
}
window.openLectureFile = openLectureFile;

/* ---------- تقسيم الشاشة: جزء من ملفاتي ---------- */
const paneViewers = {};
window.mountPaneFile = function (i, fid, body) {
  if (paneViewers[i]) paneViewers[i].destroy();
  body.innerHTML = '';
  const host = document.createElement('div'); host.style.cssText = 'flex:1;display:flex;min-width:0;min-height:0';
  body.appendChild(host);
  paneViewers[i] = new PdfViewer(host, fid, { compact: true });
};
window.unmountPane = function (i) { if (paneViewers[i]) { paneViewers[i].destroy(); delete paneViewers[i]; } };
