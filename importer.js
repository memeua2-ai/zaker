'use strict';
/* ذاكِر — شاشة استيراد المحاضرات من جدول (PDF أو صورة) */

let _pdfjs = null;
async function pdfjs() {
  if (_pdfjs) return _pdfjs;
  _pdfjs = await import('./vendor/pdfjs/pdf.min.mjs');
  _pdfjs.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs', location.href).href;
  return _pdfjs;
}
window.zakerPdfjs = pdfjs;

async function pdfItems(buf, onProgress) {
  const lib = await pdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, standardFontDataUrl: new URL('vendor/pdfjs/standard_fonts/', location.href).href, cMapUrl: new URL('vendor/pdfjs/cmaps/', location.href).href, cMapPacked: true }).promise;
  const pages = [];
  const n = Math.min(doc.numPages, 60);
  for (let p = 1; p <= n; p++) {
    onProgress && onProgress(`بقرا صفحة ${arNum(p)} من ${arNum(n)}`);
    const page = await doc.getPage(p);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    pages.push({ items: tc.items.filter((i) => i.str && i.str.trim()).map((i) => ({ s: i.str, x: i.transform[4], y: vp.height - i.transform[5], w: i.width, h: i.height || Math.abs(i.transform[3]) })) });
  }
  const textChars = pages.reduce((a, p) => a + p.items.reduce((b, i) => b + i.s.length, 0), 0);
  return { pages, scanned: textChars < 40, doc };
}

let _tessWorker = null;
async function ocrCanvasOrFile(src, onProgress) {
  if (!window.Tesseract) throw new Error('OCR مش متاح');
  if (!_tessWorker) {
    onProgress && onProgress('بجهّز قراءة الصور (أول مرة بس)…');
    _tessWorker = await Tesseract.createWorker(['eng', 'ara'], 1, {
      workerPath: new URL('vendor/tess/worker.min.js', location.href).href,
      corePath: new URL('vendor/tess/', location.href).href,
      langPath: new URL('vendor/tess/lang', location.href).href,
      gzip: true, workerBlobURL: false, cacheMethod: 'none',
      logger: (m) => { if (m.status === 'recognizing text' && onProgress) onProgress(`بقرا الصورة… ${Math.round(m.progress * 100)}%`); }
    });
  }
  const { data } = await _tessWorker.recognize(src, {}, { blocks: true });
  const items = [];
  (data.blocks || []).forEach((b) => (b.paragraphs || []).forEach((p) => (p.lines || []).forEach((l) => (l.words || []).forEach((w) => {
    if (w.confidence < 30 || !w.text.trim()) return;
    items.push({ s: w.text, x: w.bbox.x0, y: w.bbox.y1, w: w.bbox.x1 - w.bbox.x0, h: w.bbox.y1 - w.bbox.y0 });
  }))));
  return items;
}

async function extractFromFile(file, onProgress) {
  const isPdf = /pdf$/i.test(file.type) || /\.pdf$/i.test(file.name);
  if (isPdf) {
    const buf = await file.arrayBuffer();
    const { pages, scanned, doc } = await pdfItems(buf, onProgress);
    if (!scanned) return ZakerImport.extractLectures(pages);
    // PDF متصوّر (سكان): نحوّل كل صفحة لصورة ونقراها
    const lib = await pdfjs();
    const ocrPages = [];
    for (let p = 1; p <= Math.min(doc.numPages, 15); p++) {
      onProgress && onProgress(`الملف متصوّر.. بقرا صفحة ${arNum(p)}`);
      const page = await doc.getPage(p);
      const vp = page.getViewport({ scale: 2 });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      ocrPages.push({ items: await ocrCanvasOrFile(c, onProgress) });
    }
    return ZakerImport.extractLectures(ocrPages);
  }
  const items = await ocrCanvasOrFile(file, onProgress);
  return ZakerImport.extractLectures([{ items }]);
}

/* الشاشة: اختيار ملف ← قراية ← مراجعة ← إضافة */
function openImport(onDone) {
  const box = document.createElement('div');
  box.className = 'overlay';
  box.style.zIndex = 80;
  box.innerHTML = `<div class="modal exam-modal" style="width:860px">
    <div class="card-head"><h3 style="margin:0">استورد المحاضرات من الجدول</h3><button class="icon-btn" data-x aria-label="اقفل">✕</button></div>
    <div id="impStart">
      <div class="muted" style="font-size:14px;line-height:1.8;margin:8px 0 14px">اختار جدول المحاضرات (PDF أو صورة) والتطبيق هيطلّع كل محاضرة لوحدها برقمها ومادتها.
        بعدها تراجعيها وتشيلي اللي مش عايزاه أو تصلّحي أي اسم.</div>
      <label class="btn primary" style="display:inline-flex;align-items:center">اختار ملف
        <input type="file" accept="application/pdf,image/*" class="hidden" id="impFile"></label>
      <div class="muted" id="impStatus" style="margin-top:12px;font-size:14px"></div>
    </div>
    <div id="impReview" class="hidden">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0">
        <span class="muted" id="impCount"></span><span style="flex:1"></span>
        <span class="muted" style="font-size:13px">من رقم</span><input class="field" type="number" id="impFrom" style="width:76px">
        <span class="muted" style="font-size:13px">لرقم</span><input class="field" type="number" id="impTo" style="width:76px">
        <button class="btn small" id="impRange">اختار دول بس</button>
        <button class="btn small" id="impAll">الكل</button><button class="btn small" id="impNone">ولا حاجة</button>
      </div>
      <div class="imp-list" id="impList"></div>
      <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">
        <button class="btn primary" id="impOk">ضيف المحاضرات المختارة</button>
        <button class="btn" id="impAdd">+ سطر فاضي</button>
        <label class="btn" style="display:inline-flex;align-items:center">ملف تاني<input type="file" accept="application/pdf,image/*" class="hidden" id="impFile2"></label>
      </div>
    </div>
  </div>`;
  document.body.appendChild(box);
  const q = (s) => box.querySelector(s);
  let rows = [];
  const close = () => box.remove();
  q('[data-x]').addEventListener('click', close);
  box.addEventListener('click', (e) => { if (e.target === box) close(); });

  const render = () => {
    q('#impList').innerHTML = rows.map((r, i) => `<div class="imp-row ${r.on ? '' : 'off'}" data-i="${i}">
      <input type="checkbox" ${r.on ? 'checked' : ''} data-k="on" aria-label="اختار">
      <input class="field ltr" data-k="no" value="${r.no ?? ''}" placeholder="#" style="width:58px">
      <input class="field ltr" data-k="subject" value="${esc(r.subject)}" placeholder="المادة" style="width:140px">
      <input class="field ltr" data-k="title" value="${esc(r.title)}" placeholder="اسم المحاضرة" style="flex:1">
    </div>`).join('') || '<div class="empty">ملقتش محاضرات في الملف ده.. جرّبي ملف تاني أو ضيفي سطور بإيدك</div>';
    const on = rows.filter((r) => r.on).length;
    q('#impCount').textContent = `${arNum(rows.length)} محاضرة • مختار ${arNum(on)}`;
  };
  q('#impList').addEventListener('input', (e) => {
    const el = e.target, row = el.closest('.imp-row'); if (!row) return;
    const r = rows[+row.dataset.i], k = el.dataset.k;
    if (k === 'on') { r.on = el.checked; row.classList.toggle('off', !r.on); q('#impCount').textContent = `${arNum(rows.length)} محاضرة • مختار ${arNum(rows.filter((x) => x.on).length)}`; }
    else if (k === 'no') r.no = el.value.trim() ? +el.value.replace(/\D/g, '') || null : null;
    else r[k] = el.value;
  });
  const handle = async (file) => {
    if (!file) return;
    q('#impStart').classList.remove('hidden');
    q('#impStatus').textContent = 'بقرا الملف…';
    try {
      const res = await extractFromFile(file, (m) => { q('#impStatus').textContent = m; });
      const add = res.lectures.map((l) => ({ ...l, on: !l.guess }));
      rows = rows.concat(add);
      const nums = rows.map((r) => r.no).filter((n) => n != null);
      q('#impFrom').value = nums.length ? Math.min(...nums) : '';
      q('#impTo').value = nums.length ? Math.max(...nums) : '';
      q('#impStart').classList.add('hidden'); q('#impReview').classList.remove('hidden');
      if (res.mode === 'lines') toast('ملقتش أرقام محاضرات واضحة.. اختاري السطور اللي هي محاضرات');
      render();
    } catch (err) {
      console.error(err);
      q('#impStatus').textContent = 'مقدرتش أقرا الملف ده. جرّبي PDF أو صورة أوضح.';
    }
  };
  q('#impFile').addEventListener('change', (e) => handle(e.target.files[0]));
  q('#impFile2').addEventListener('change', (e) => handle(e.target.files[0]));
  q('#impAll').addEventListener('click', () => { rows.forEach((r) => { r.on = true; }); render(); });
  q('#impNone').addEventListener('click', () => { rows.forEach((r) => { r.on = false; }); render(); });
  q('#impRange').addEventListener('click', () => {
    const a = +q('#impFrom').value || 0, b = +q('#impTo').value || 1e9;
    rows.forEach((r) => { r.on = r.no != null && r.no >= a && r.no <= b; }); render();
  });
  q('#impAdd').addEventListener('click', () => { rows.push({ no: null, subject: '', title: '', on: true }); render(); q('#impList').lastElementChild?.querySelector('[data-k=title]')?.focus(); });
  q('#impOk').addEventListener('click', () => {
    const chosen = rows.filter((r) => r.on && r.title.trim());
    if (!chosen.length) { toast('اختاري محاضرة واحدة على الأقل'); return; }
    onDone(chosen.map((r) => ({ no: r.no, subject: r.subject.trim() || 'عام', title: r.title.trim() })));
    close();
  });
}
window.openImport = openImport;
