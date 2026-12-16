'use strict';
/* ذاكِر — تطليع المحاضرات من جدول (PDF أو صورة)
   بيشتغل على الجهاز من غير إنترنت. بياخد قطع النص بأماكنها ويطلع منها محاضرات:
   - جداول الكلية: خانة فيها "(12) Patho عنوان المحاضرة Dr ..."
   - قوايم: "#15  عنوان المحاضرة" تحت عنوان المادة
   - أي حاجة تانية: كل سطر بيبقى اقتراح، والمستخدم بيختار. */

const SUBJECT_ALIASES = {
  physio: 'Physiology', physiology: 'Physiology', phys: 'Physiology',
  histo: 'Histology', histology: 'Histology', hist: 'Histology',
  bio: 'Biochemistry', biochem: 'Biochemistry', biochemistry: 'Biochemistry',
  patho: 'Pathology', path: 'Pathology', pathology: 'Pathology',
  pharma: 'Pharmacology', pharmac: 'Pharmacology', pharmacology: 'Pharmacology', pharm: 'Pharmacology',
  micro: 'Microbiology', microbiology: 'Microbiology',
  para: 'Parasitology', parasitology: 'Parasitology',
  anat: 'Anatomy', anatomy: 'Anatomy',
  clinical: 'Clinical', clinic: 'Clinical', community: 'Community', commun: 'Community',
  embryo: 'Embryology', embryology: 'Embryology', genetics: 'Genetics', immuno: 'Immunology', immunology: 'Immunology',
  oral: 'Oral', dental: 'Dental', ethics: 'Ethics', behavioral: 'Behavioral'
};
const NAME_CUT = /\s(?:[Pp]roff?|PROFF?|[Dd]r|DR|[Aa]ssist|[Aa]ssoc|[Aa]ss|[Ll]ect|د\.|أ\.د|ا\.د)(?=[\s./:]|[A-Z][a-z]|$)/;
const NAME_LINE = /^\s*(?:[Pp]roff?|PROFF?|[Dd]r|DR|[Aa]ssist|[Aa]ss|[Ll]ect|د\.|أ\.د|ا\.د)(?=[\s./:]|[A-Z][a-z]|$)/;

function median(a) { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }

// نجمع القطع اللي على نفس السطر وجنب بعض
function mergeFragments(items) {
  const its = items.filter((i) => i.s && i.s.trim()).map((i) => ({ ...i, s: i.s.replace(/\s+/g, ' ') }))
    .sort((a, b) => (Math.abs(a.y - b.y) < Math.max(1.5, a.h * 0.35) ? a.x - b.x : a.y - b.y));
  const out = [];
  for (const it of its) {
    const last = out[out.length - 1];
    const sameLine = last && Math.abs(last.y - it.y) < Math.max(1.5, Math.min(last.h, it.h) * 0.35);
    const gap = last ? it.x - (last.x + last.w) : 99;
    if (sameLine && gap < Math.max(2, it.h * 0.6) && gap > -it.h) {
      last.s += (gap > it.h * 0.15 && !/[(\s]$/.test(last.s) ? ' ' : '') + it.s;
      last.w = it.x + it.w - last.x; last.h = Math.max(last.h, it.h);
    } else out.push({ ...it });
  }
  return out;
}

const RX_ONLY_NUM = /^\s*(?:#\s?|\()?\s*(\d{1,3})\s*\)?\s*[.)-]?\s*$/;
const RX_LEAD_NUM = /^\s*(?:#\s?(\d{1,3})|\(\s*(\d{1,3})\s*\)|(\d{1,3})\s*[).-])\s*(.*)$/;

function splitSubject(text) {
  const t = text.trim();
  const m = t.match(/^([A-Za-z]+)\.?\s+(.*)$/);
  if (m) {
    const key = m[1].toLowerCase();
    if (SUBJECT_ALIASES[key]) return { subject: SUBJECT_ALIASES[key], title: m[2].trim() };
  }
  return { subject: '', title: t };
}
function cleanTitle(t) {
  let s = ' ' + t.replace(/(\w)\s+-\s?(\w)/g, '$1$2') + ' ';
  const cut = s.search(NAME_CUT);
  if (cut > 2) s = s.slice(0, cut);
  return s.replace(/\s+/g, ' ').replace(/^[\s,;:–\/-]+|[\s,;:–\/-]+$/g, '').trim();
}

function parsePage(items, pageIndex) {
  const frags = mergeFragments(items).filter((f) => !/^[A-Z]\d$/.test(f.s.trim()));
  const counts = new Map(); frags.forEach((f) => { const k = f.s.trim(); if (!/[a-z\u0600-\u06FF]/.test(k)) counts.set(k, (counts.get(k) || 0) + 1); });
  const repeated = new Set([...counts].filter(([k, n]) => n >= 3 && k.length > 3).map(([k]) => k.toLowerCase()));
  const lineH = median(frags.map((f) => f.h)) || 10;
  const out = [];
  const used = new Set();

  // ---- (أ) قوايم: رقم لوحده في عمود وجنبه العنوان ----
  const soloAll = frags.filter((f) => RX_ONLY_NUM.test(f.s) && /#|\(/.test(f.s));
  const cols = [];
  soloAll.forEach((f) => { const c = cols.find((c) => Math.abs(c.x - f.x) < lineH); if (c) c.items.push(f); else cols.push({ x: f.x, items: [f] }); });
  const solo = cols.filter((c) => c.items.length >= 3).flatMap((c) => c.items);
  if (solo.length >= 3) {
    const big = frags.filter((f) => f.h >= lineH * 1.3 && /[A-Za-z\u0600-\u06FF]{3,}/.test(f.s) && !RX_ONLY_NUM.test(f.s) && !/\d/.test(f.s));
    const rows = solo.map((m) => ({ m, no: +m.s.match(/\d{1,3}/)[0], parts: [] }));
    // كل سطر عنوان بيروح لأقرب رقم في نفس العمود
    frags.forEach((f) => {
      if (solo.includes(f) || RX_ONLY_NUM.test(f.s) || f.h >= lineH * 1.3 || repeated.has(f.s.trim().toLowerCase())) return;
      let best = null, bd = Infinity;
      rows.forEach((r) => {
        const m = r.m;
        if (f.x <= m.x + m.w * 0.8 || f.x > m.x + m.w + lineH * 8) return;
        const d = Math.abs((f.y + f.h / 2) - (m.y + m.h / 2));
        if (d < bd) { bd = d; best = r; }
      });
      if (best && bd < lineH * 2.2) best.parts.push(f);
    });
    rows.forEach((r) => {
      if (!r.parts.length) return;
      const m = r.m;
      const head = big.filter((b) => b.y < m.y && b.x <= m.x + lineH * 2 && b.x + b.w >= m.x - lineH * 4)
        .sort((a, b) => b.y - a.y)[0];
      const title = r.parts.sort((a, b) => a.y - b.y || a.x - b.x).map((p) => p.s).join(' ');
      out.push({ no: r.no, subject: head ? titleCase(head.s) : '', title: cleanTitle(title), page: pageIndex, y: m.y, x: m.x });
    });
    if (out.length >= 3) return out;
    out.length = 0;
  }

  // ---- (ب) جداول: "(12) Patho ..." جوه خانة ----
  const markers = frags.filter((f) => RX_LEAD_NUM.test(f.s) && /^\s*(\(|#)/.test(f.s) && /[A-Za-z؀-ۿ]/.test(f.s.replace(RX_LEAD_NUM, '$4')) || /^\s*\(\s*\d{1,3}\s*\)\s*$/.test(f.s));
  markers.forEach((m) => {
    const mm = m.s.match(RX_LEAD_NUM); if (!mm) return;
    const no = +(mm[1] || mm[2] || mm[3]);
    const cx = m.x + m.w / 2;
    const row = markers.filter((o) => o !== m && Math.abs(o.y - m.y) < lineH * 1.2).map((o) => Math.abs(o.x + o.w / 2 - cx));
    const half = Math.max(m.w / 2 + 2, row.length ? Math.min(...row) / 2 : lineH * 7);
    const below = markers.filter((o) => o !== m && o.y > m.y + 1 && Math.abs(o.x + o.w / 2 - cx) < half).sort((a, b) => a.y - b.y)[0];
    const limitY = below ? below.y - 1 : m.y + lineH * 12;
    const cell = frags.filter((f) => f !== m && !markers.includes(f) && f.y > m.y - 1 && f.y < limitY &&
      Math.abs(f.x + f.w / 2 - cx) < half).sort((a, b) => a.y - b.y || a.x - b.x);
    const lines = [mm[4] || ''];
    let lastY = m.y;
    for (const f of cell) {
      if (f.y - lastY > lineH * 2.4) break;
      if (NAME_LINE.test(f.s)) break;
      lines.push(f.s); lastY = f.y;
    }
    let text = lines.join(' ').replace(/\s+/g, ' ').trim();
    const { subject, title } = splitSubject(text);
    text = cleanTitle(title);
    if (text.length < 2) return;
    out.push({ no, subject, title: text, page: pageIndex, y: m.y, x: m.x });
  });
  return out;
}
function titleCase(s) { s = s.trim(); return /[a-z]/.test(s) ? s : s.charAt(0) + s.slice(1).toLowerCase(); }

// كل سطر لوحده (للصور أو لو مفيش أرقام)
function linesOf(items) {
  const frags = mergeFragments(items);
  const rows = [];
  frags.forEach((f) => {
    const r = rows.find((x) => Math.abs(x.y - f.y) < Math.max(2, f.h * 0.5));
    if (r) { r.parts.push(f); } else rows.push({ y: f.y, parts: [f] });
  });
  return rows.sort((a, b) => a.y - b.y).map((r) => r.parts.sort((a, b) => a.x - b.x).map((p) => p.s).join(' ').trim()).filter(Boolean);
}
function parseLines(lines) {
  const out = [];
  lines.forEach((l, i) => {
    const t = l.replace(/\s+/g, ' ').trim();
    if (t.length < 3 || t.length > 160) return;
    const m = t.match(RX_LEAD_NUM);
    let no = null, rest = t;
    if (m && (m[1] || m[2] || m[3])) { no = +(m[1] || m[2] || m[3]); rest = m[4]; }
    const { subject, title } = splitSubject(rest);
    const clean = cleanTitle(title);
    if (clean.length < 2) return;
    out.push({ no, subject, title: clean, page: 0, y: i, x: 0, guess: !m });
  });
  return out;
}

/* pages = [{ items: [{s,x,y,w,h}] }]  (y من فوق لتحت) */
function extractLectures(pages) {
  let all = [];
  pages.forEach((p, i) => { all = all.concat(parsePage(p.items, i)); });
  let mode = 'smart';
  if (all.length < 3) {
    mode = 'lines';
    all = [];
    pages.forEach((p, i) => { parseLines(linesOf(p.items)).forEach((x) => all.push({ ...x, page: i })); });
  }
  // نشيل المكرر بنفس الرقم ونرتب
  const seen = new Map();
  all.forEach((l) => {
    const key = l.no != null ? 'n' + l.no : 't' + l.title.toLowerCase();
    if (!seen.has(key)) seen.set(key, l);
  });
  let list = [...seen.values()];
  if (mode === 'smart') list.sort((a, b) => (a.no ?? 1e9) - (b.no ?? 1e9) || a.page - b.page || a.y - b.y);
  return { mode, lectures: list.map(({ no, subject, title, guess }) => ({ no, subject, title, guess: !!guess })) };
}

if (typeof module !== 'undefined') module.exports = { extractLectures, mergeFragments, linesOf, parseLines };
else window.ZakerImport = { extractLectures, linesOf, parseLines };
