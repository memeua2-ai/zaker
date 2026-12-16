'use strict';
/* ذاكِر — الامتحانات وخطة المذاكرة
   القواعد:
   - آخر (rev) أيام قبل كل امتحان = مراجعة بس.
   - في أيام مراجعة أي امتحان، المحاضرات الجديدة للامتحانات التانية بتقف.
   - يوم أي امتحان = راحة للباقي (إلا لو هو يوم مراجعة امتحان تاني، زي ليلة امتحان الفسيو).
   - اللي متخلصش النهارده بيتوزّع لوحده على الأيام الجاية. */

const EXAM_COLORS = ['#F87171', '#60A5FA', '#A78BFA', '#FBBF24', '#34D399', '#F472B6'];
const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
const arDays = (n) => n === 1 ? 'يوم' : n === 2 ? 'يومين' : n >= 3 && n <= 10 ? `${arNum(n)} أيام` : `${arNum(n)} يوم`;
const fmtDay = (k, opts = { weekday: 'long', day: 'numeric', month: 'long' }) => parseKey(k).toLocaleDateString('ar-EG', opts);

/* ---------- البيانات المبدئية (من الجداول اللي بعتها) ---------- */
function seedExams() {
  const R = [[1,'Anatomy','Nose and paranasal sinuses'],[2,'Anatomy','Nose and paranasal sinuses'],[3,'Histology','Conductive portion I'],[4,'Histology','Conductive portion II'],[5,'Anatomy','Larynx & trachea'],[6,'Anatomy','Thoracic cage & joints'],[7,'Histology','Conductive portion III'],[8,'Histology','Respiratory portion'],[9,'Anatomy','Thoracic wall'],[10,'Microbiology','Upper respiratory tract infection'],[11,'Microbiology','Upper respiratory tract infection'],[12,'Pathology','Introduction & URTD'],[13,'Microbiology','Upper respiratory tract infection'],[14,'Anatomy','Thoracic wall'],[15,'Physiology','Function of respiratory system & mechanics of breathing I'],[16,'Physiology','Function of respiratory system & mechanics of breathing II'],[17,'Anatomy','Diaphragm'],[18,'Anatomy','Pleura'],[19,'Physiology','Airway resistance'],[20,'Anatomy','Lung'],[21,'Physiology','Elastic behavior of lung, surfactant & work of breathing I'],[22,'Physiology','Elastic behavior of lung, surfactant & work of breathing II'],[23,'Pathology','Pleural diseases'],[24,'Pathology','Atelectasis / collapse & ARDS'],[25,'Biochemistry','Glucose oxidation and shuttles 1'],[26,'Biochemistry','Glucose oxidation and shuttles 2'],[27,'Physiology','Lung volumes & capacities I'],[28,'Physiology','Lung volumes & capacities II'],[29,'Anatomy','Respiratory system development'],[30,'Physiology','Ventilation / perfusion ratio'],[31,'Pathology','Obstructive lung diseases I'],[32,'Pathology','Obstructive lung diseases II'],[33,'Physiology','Gas exchange and diffusion capacity'],[34,'Pathology','Restrictive lung diseases'],[35,'Pharmacology','Drug therapy for bronchial asthma I'],[36,'Pharmacology','Drug therapy for bronchial asthma II'],[37,'Pharmacology','Drug therapy for bronchial asthma III'],[38,'Pharmacology','Drug therapy for bronchial asthma IV'],[39,'Microbiology','Whooping cough, bronchitis & bronchiolitis'],[40,'Biochemistry','Krebs cycle 1'],[41,'Biochemistry','Krebs cycle 2'],[42,'Biochemistry','Krebs: molecular basis of lung diseases'],[43,'Physiology','O2 transport & O2-Hb dissociation curve I'],[44,'Physiology','O2 transport & O2-Hb dissociation curve II'],[45,'Microbiology','TB'],[46,'Pathology','Pulmonary TB'],[47,'Pathology','Lung infections'],[48,'Pharmacology','Drugs of TB'],[49,'Physiology','CO2 transport & dissociation curve'],[50,'Physiology','Hypoxia, cyanosis & O2 therapy'],[51,'Pathology','Lung tumors I'],[52,'Pathology','Lung tumors II & pulmonary vascular diseases'],[53,'Physiology','Neural control of respiration'],[54,'Microbiology','Pneumonia'],[55,'Biochemistry','Biological oxidation'],[56,'Biochemistry','Biological oxidation'],[57,'Physiology','Chemical & non-chemical regulation of respiration I'],[58,'Physiology','Chemical & non-chemical regulation of respiration II'],[59,'Biochemistry','Biological oxidation'],[60,'Biochemistry','Biological oxidation'],[61,'Physiology','Effect of exercise and high altitude on ventilation'],[62,'Biochemistry','Phospholipid metabolism'],[63,'Microbiology','Atypical pneumonia I'],[64,'Microbiology','Atypical pneumonia II'],[65,'Microbiology','Fungal infections'],[66,'Parasitology','Paragonimus westermani'],[67,'Pharmacology','Treatment of respiratory infection I'],[68,'Pharmacology','Treatment of respiratory infection II'],[69,'Parasitology',"House dust mites & Loeffler's syndrome"],[70,'Pharmacology','Treatment of respiratory infection III'],[71,'Pharmacology','Drug therapy of cough']];
  const B = [[1,'Physiology','Blood properties & components'],[2,'Histology','Microscopy: RBCs and platelets'],[3,'Histology','Bone marrow erythropoiesis'],[4,'Biochemistry','Heme structure & function'],[5,'Biochemistry','Heme synthesis I'],[6,'Biochemistry','Heme synthesis II'],[7,'Physiology','Regulation of erythropoiesis'],[8,'Biochemistry','Hemoglobinopathies & Hb electrophoresis'],[9,'Biochemistry','Iron homeostasis & metabolism'],[10,'Biochemistry','Folic acid & vitamin B12'],[11,'Physiology','Anemia, polycythemia'],[12,'Biochemistry','Glycolysis of RBCs'],[13,'Physiology','Blood groups and transfusion'],[14,'Pathology','Anemias & polycythemia'],[15,'Pharmacology','Drug therapy of anemia I'],[16,'Pharmacology','Drug therapy of anemia II'],[17,'Parasitology','Malaria I'],[18,'Parasitology','Malaria II'],[19,'Clinical','Clinical applications on anaemia'],[20,'Parasitology','Medically important mosquitoes'],[21,'Parasitology','African trypanosomiasis & its vector'],[22,'Pharmacology','Drug therapy of malaria'],[23,'Biochemistry','HMP pathway I'],[24,'Biochemistry','HMP pathway II'],[25,'Parasitology','American trypanosomiasis & its vector'],[26,'Microbiology','Viral hemorrhagic fevers 1'],[27,'Physiology','Function of platelets & hemostasis'],[28,'Physiology','Anticlotting, fibrinolytic system'],[29,'Physiology','Bleeding disorders'],[30,'Clinical','Clinical applications on bleeding disorders'],[31,'Pharmacology','Therapy of coagulation disorders I'],[32,'Pharmacology','Therapy of coagulation disorders II'],[33,'Pharmacology','Therapy of coagulation disorders III'],[34,'Pharmacology','Therapy of coagulation disorders IV'],[35,'Histology','Structure of WBCs'],[36,'Histology','Lymph node'],[37,'Physiology','Functions of WBCs'],[38,'Biochemistry','WBC metabolism'],[39,'Pathology','WBC diseases'],[40,'Microbiology','Viral infections of blood cells 1'],[41,'Anatomy','L.N. of head & neck, axillary & inguinal L.N.'],[42,'Anatomy','Spleen, thymus, thoracic duct'],[43,'Histology','Spleen'],[44,'Histology','Thymus gland'],[45,'Microbiology','Viral infections of blood cells 2'],[46,'Microbiology','Bacteremia, septicemia, sepsis'],[47,'Pathology','Pathological diseases of lymph nodes'],[48,'Parasitology','Toxoplasmosis I'],[49,'Histology','MALT (tonsil)'],[50,'Parasitology','Toxoplasmosis II'],[51,'Pathology','Pathological diseases of lymph nodes, spleen & thymus'],[52,'Parasitology','Leishmaniasis'],[53,'Microbiology','Tularemia, plague'],[54,'Parasitology','Lymphatic filariasis'],[55,'Microbiology','Relapsing fever and Lyme disease'],[56,'Microbiology','Rickettsial infections and mycosis'],[57,'Parasitology','Vector borne parasitic diseases']];
  const mk = (arr) => arr.map(([no, subject, title]) => ({ id: uid(), no, subject, title, w: 1 }));
  const physio = [
    ['Nerve', 'Nerve'], ['Nerve', 'Essay: Nerve'],
    ['Synapses', 'Synapses'], ['Synapses', 'Essay: Synapses'],
    ['Metabolism', 'Metabolism'], ['Metabolism', 'Essay: Metabolism'],
    ['Autonomic', 'Autonomic nervous system (1/3)'], ['Autonomic', 'Autonomic nervous system (2/3)'], ['Autonomic', 'Autonomic nervous system (3/3)'], ['Autonomic', 'Essay: Autonomic nervous system']
  ].map(([subject, title]) => ({ id: uid(), no: null, subject, title, w: 1 }));
  return [
    { id: uid(), name: 'Respiratory Module', date: '2027-01-12', color: '#F87171', rev: 4, unit: 'محاضرة', items: mk(R), done: {}, revDone: {} },
    { id: uid(), name: 'Blood Module', date: '2027-01-17', color: '#60A5FA', rev: 4, unit: 'محاضرة', items: mk(B), done: {}, revDone: {} },
    { id: uid(), name: 'General Physiology', date: '2027-01-18', color: '#A78BFA', rev: 1, unit: 'مهمة', items: physio, done: {}, revDone: {} }
  ];
}
if (!Array.isArray(S.exams)) { S.exams = IS_HER ? [] : seedExams(); S.dayPlan = {}; save(); }
if (!S.dayPlan) S.dayPlan = {};

/* ---------- قواعد الأيام ---------- */
const revStart = (e) => addDays(e.date, -e.rev);
const inRev = (e, k) => k >= revStart(e) && k < e.date;
const isAnyExamDay = (k) => S.exams.some((e) => e.date === k);
const upcoming = () => S.exams.filter((e) => e.date >= dayKey()).sort((a, b) => a.date.localeCompare(b.date));
function canStudyNew(e, k) {
  if (k >= revStart(e)) return false;
  if (isAnyExamDay(k)) return false;
  return !S.exams.some((o) => o !== e && inRev(o, k));
}
function studyDays(e, from) {
  const out = [];
  for (let k = from; k < revStart(e); k = addDays(k, 1)) if (canStudyNew(e, k)) out.push(k);
  return out;
}
const isDone = (e, it) => !!e.done[it.id];
function distribute(items, days) {
  const map = {}; days.forEach((d) => { map[d] = []; });
  if (!days.length || !items.length) return map;
  const total = items.reduce((a, it) => a + (it.w || 1), 0);
  let cum = 0;
  items.forEach((it) => {
    const w = it.w || 1;
    const idx = Math.min(days.length - 1, Math.floor(((cum + w / 2) / total) * days.length));
    map[days[idx]].push(it); cum += w;
  });
  return map;
}
function todayIds(e) {
  const k = dayKey();
  S.dayPlan[k] = S.dayPlan[k] || {};
  if (!S.dayPlan[k][e.id]) {
    const days = studyDays(e, k);
    let ids = [];
    if (days[0] === k) ids = (distribute(e.items.filter((it) => !isDone(e, it)), days)[k] || []).map((it) => it.id);
    S.dayPlan[k][e.id] = ids;
    Object.keys(S.dayPlan).forEach((d) => { if (d < addDays(k, -3)) delete S.dayPlan[d]; });
    save();
  }
  return S.dayPlan[k][e.id];
}
function projection(e) {
  const k = dayKey(), today = new Set(todayIds(e));
  const days = studyDays(e, addDays(k, 1));
  return distribute(e.items.filter((it) => !isDone(e, it) && !today.has(it.id)), days);
}
function revisionTasks(e, k) {
  if (!inRev(e, k)) return [];
  const idx = daysBetween(revStart(e), k), R = e.rev;
  const groupBySubject = (items, prefix) => {
    const g = new Map();
    items.forEach((it) => { if (!g.has(it.subject)) g.set(it.subject, []); g.get(it.subject).push(it); });
    return [...g.entries()].map(([s, its]) => ({
      key: `${k}:${s}`, title: `${prefix} ${s}`,
      sub: its.filter((x) => x.no).map((x) => '#' + pad(x.no)).join('، ') || its.map((x) => x.title).join(' • ')
    }));
  };
  if (R === 1) return groupBySubject(e.items, 'مراجعة نهائية:').concat([{ key: `${k}:essays`, title: 'حل أسئلة / Essays سريعة على كل المنهج', sub: '' }]);
  if (idx === R - 1) return [{ key: `${k}:past`, title: 'أسئلة سنين فاتت على كل المنهج', sub: 'وبعدها مراجعة سريعة للحاجات اللي غلطت فيها' }];
  const parts = R - 1, n = e.items.length, from = Math.floor(idx * n / parts), to = Math.floor((idx + 1) * n / parts);
  return groupBySubject(e.items.slice(from, to), 'مراجعة');
}

/* ---------- حالة اليوم لكل امتحان ---------- */
function examToday(e) {
  const k = dayKey();
  if (k > e.date) return { kind: 'over' };
  if (k === e.date) return { kind: 'exam' };
  if (inRev(e, k)) return { kind: 'rev', tasks: revisionTasks(e, k) };
  const other = S.exams.find((o) => o.date === k);
  if (other) return { kind: 'rest', other };
  const revOther = S.exams.find((o) => o !== e && inRev(o, k));
  if (revOther) return { kind: 'paused', other: revOther };
  return { kind: 'study', items: todayIds(e).map((id) => e.items.find((it) => it.id === id)).filter(Boolean) };
}
function examStats(e) {
  const total = e.items.reduce((a, it) => a + (it.w || 1), 0);
  const done = e.items.filter((it) => isDone(e, it)).reduce((a, it) => a + (it.w || 1), 0);
  const left = e.items.filter((it) => !isDone(e, it)).length;
  const days = studyDays(e, dayKey()).length;
  return { total, done, left, days, pace: days ? Math.ceil(left / days) : left };
}
function nearestExam() { return upcoming()[0] || null; }

/* ---------- الصفحة ---------- */
let selCell = null;
function renderExams() {
  const k = dayKey();
  $('#examTodayDate').textContent = fmtDay(k);
  const ex = S.exams.slice().sort((a, b) => a.date.localeCompare(b.date));
  // كروت العد التنازلي
  $('#examCards').innerHTML = ex.map((e) => {
    const d = daysBetween(k, e.date), st = examStats(e);
    const cd = d > 1 ? `بعد ${arDays(d)}` : d === 1 ? 'بكرة!' : d === 0 ? 'النهارده!' : 'خلص';
    const phase = d < 0 ? 'الامتحان خلص' : d === 0 ? 'بالتوفيق يا دكتور!' : k >= revStart(e) ? `فترة المراجعة • ${arDays(e.rev)} قبل الامتحان` :
      `محاضرات جديدة لحد ${fmtDay(addDays(revStart(e), -1), { day: 'numeric', month: 'long' })} • مراجعة من ${fmtDay(revStart(e), { day: 'numeric', month: 'long' })}`;
    return `<section class="card exam-card" style="border-top-color:${esc(e.color)}">
      <div class="card-head"><h2 class="ltr">${esc(e.name)}</h2><span class="muted" style="font-size:13px">${fmtDay(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
      <div class="cd" style="color:${esc(e.color)}">${cd}</div>
      <div class="bar" style="height:8px"><div style="width:${(100 * st.done / Math.max(1, st.total)).toFixed(1)}%;background:${esc(e.color)}"></div></div>
      <div class="exam-meta"><span>${arNum(e.items.filter((it) => isDone(e, it)).length)} من ${arNum(e.items.length)} ${esc(e.unit || 'محاضرة')}</span>
        <span>${d >= 0 && st.left && st.days ? `≈ ${arNum(st.pace)} في اليوم` : ''}</span></div>
      <div class="phase">${phase}</div>
      <div style="display:flex;gap:8px"><button class="btn small" data-edit="${e.id}">تعديل</button><button class="btn small" data-all="${e.id}">كل المحاضرات</button></div>
    </section>`;
  }).join('') || '<div class="empty">مفيش امتحانات.. ضيف أول امتحان</div>';

  // مهام النهارده
  $('#examToday').innerHTML = ex.filter((e) => e.date >= k).map((e) => {
    const t = examToday(e);
    let body = '';
    if (t.kind === 'exam') body = `<div class="day-note" style="color:${esc(e.color)}">النهارده الامتحان.. بالتوفيق يا دكتور!</div>`;
    else if (t.kind === 'rest') body = `<div class="day-note">النهارده امتحان <span class="ltr">${esc(t.other.name)}</span>.. راحة من المحاضرات</div>`;
    else if (t.kind === 'paused') body = `<div class="day-note">واقفة عشان مراجعة <span class="ltr">${esc(t.other.name)}</span></div>`;
    else if (t.kind === 'rev') body = t.tasks.map((r) => {
      const dn = !!e.revDone[r.key];
      return `<div class="task ${dn ? 'done' : ''}"><button class="check" data-rev="${e.id}|${esc(r.key)}" aria-label="خلصتها"><svg viewBox="0 0 24 24" fill="none" stroke="#0E1424" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></button>
        <span class="task-title"><b>${esc(r.title)}</b>${r.sub ? `<br><span class="muted ltr" style="font-size:12px">${esc(r.sub)}</span>` : ''}</span></div>`;
    }).join('');
    else if (!t.items.length) body = '<div class="day-note">مفيش محاضرات النهارده من الامتحان ده</div>';
    else body = t.items.map((it) => {
      const dn = isDone(e, it);
      return `<div class="task etask ${dn ? 'done' : ''}"><button class="check" data-item="${e.id}|${it.id}" aria-label="خلصتها"><svg viewBox="0 0 24 24" fill="none" stroke="#0E1424" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></button>
        <div class="etask-body">
          <span class="task-title ltr">${it.no ? `<span class="muted">#${pad(it.no)}</span> ` : ''}${esc(it.title)}${it.w > 1 ? ' <span class="size">(تقيلة)</span>' : ''}</span>
          <span class="etask-meta"><span class="ltr" style="color:${esc(e.color)}">${esc(it.subject)}</span>
            <button class="file-btn ${it.fileId ? 'has' : ''}" data-file="${e.id}|${it.id}" title="${it.fileId ? 'افتح ملف المحاضرة' : 'اربط ملف PDF بالمحاضرة'}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/></svg>${it.fileId ? 'افتح الملف' : 'اربط ملف'}</button>
            ${dn ? '' : `<button class="file-btn" data-later="${e.id}|${it.id}">أجّل</button>`}</span>
        </div></div>`;
    }).join('');
    const count = t.kind === 'study' ? `${arNum(t.items.filter((it) => isDone(e, it)).length)} من ${arNum(t.items.length)}`
      : t.kind === 'rev' ? `مراجعة • ${arNum(t.tasks.filter((r) => e.revDone[r.key]).length)} من ${arNum(t.tasks.length)}` : '';
    return `<section class="card"><div class="card-head"><span class="tag ltr" style="font-size:14px;font-weight:700;background:${esc(e.color)}26;color:${esc(e.color)}">${esc(e.name)}</span><span class="muted" style="font-size:13px">${count}</span></div>${body}</section>`;
  }).join('');

  renderTimeline(ex);
}

function cellInfo(e, d, proj) {
  const k = dayKey();
  if (d > e.date) return null;
  if (d === e.date) return { cls: 'c-exam', text: '★', title: 'يوم الامتحان' };
  if (inRev(e, d)) return { cls: 'c-rev', text: '', title: 'مراجعة' };
  if (isAnyExamDay(d)) return { cls: 'c-off', text: '', title: 'راحة (يوم امتحان)' };
  if (S.exams.some((o) => o !== e && inRev(o, d))) return { cls: 'c-off', text: '', title: 'واقفة (مراجعة امتحان تاني)' };
  const n = d === k ? todayIds(e).length : (proj[d] || []).reduce((a, it) => a + 1, 0);
  return { cls: n ? 'c-study' : 'c-empty', text: n ? arNum(n) : '—', title: `${n} ${e.unit || 'محاضرة'}` };
}
function renderTimeline(ex) {
  const k = dayKey();
  const live = ex.filter((e) => e.date >= k);
  if (!live.length) { $('#timeline').innerHTML = '<div class="empty">مفيش امتحانات جاية</div>'; $('#dayDetail').innerHTML = ''; return; }
  const last = live.reduce((m, e) => (e.date > m ? e.date : m), k);
  const days = []; for (let d = k; d <= last; d = addDays(d, 1)) days.push(d);
  const projs = Object.fromEntries(live.map((e) => [e.id, projection(e)]));
  const head = days.map((d, i) => {
    const dt = parseKey(d);
    return `<div class="tl-h ${i === 0 ? 'today' : ''}">${arNum(dt.getDate())}<br>${i === 0 || dt.getDate() === 1 ? dt.toLocaleDateString('ar-EG', { month: 'short' }) : '&nbsp;'}</div>`;
  }).join('');
  const rows = live.map((e) => `<div class="tl-row"><div class="tl-name ltr" style="color:${esc(e.color)}">${esc(e.name.replace(/ Module$/, ''))}</div>${days.map((d) => {
    const c = cellInfo(e, d, projs[e.id]);
    if (!c) return '<div class="tl-c c-none"></div>';
    const sel = selCell && selCell.e === e.id && selCell.d === d;
    return `<button class="tl-c ${c.cls} ${sel ? 'sel' : ''}" data-cell="${e.id}|${d}" title="${esc(fmtDay(d) + ' — ' + c.title)}" style="--c:${esc(e.color)}">${c.text}</button>`;
  }).join('')}</div>`).join('');
  $('#timeline').innerHTML = `<div class="tl-row"><div class="tl-name"></div>${head}</div>${rows}`;
  renderDayDetail(projs);
}
function renderDayDetail(projs) {
  const box = $('#dayDetail');
  if (!selCell) { box.innerHTML = '<div class="muted" style="font-size:13px">دوس على أي مربع تشوف محاضرات اليوم ده</div>'; return; }
  const e = S.exams.find((x) => x.id === selCell.e); if (!e) { selCell = null; return renderDayDetail(projs); }
  const d = selCell.d, k = dayKey();
  let items = [], note = '';
  if (d === e.date) note = 'يوم الامتحان';
  else if (inRev(e, d)) items = revisionTasks(e, d).map((r) => `<li><b>${esc(r.title)}</b>${r.sub ? ` <span class="muted ltr">${esc(r.sub)}</span>` : ''}</li>`);
  else {
    const list = d === k ? todayIds(e).map((id) => e.items.find((it) => it.id === id)).filter(Boolean) : (projs[e.id][d] || []);
    items = list.map((it) => `<li class="ltr" style="text-align:right">${it.no ? '#' + pad(it.no) + ' ' : ''}${esc(it.title)} <span class="muted">(${esc(it.subject)})</span></li>`);
    if (!items.length) note = 'مفيش محاضرات اليوم ده';
  }
  box.innerHTML = `<div style="font-weight:700;margin-bottom:6px"><span class="ltr" style="color:${esc(e.color)}">${esc(e.name)}</span> — ${fmtDay(d)}</div>
    ${note ? `<div class="muted">${note}</div>` : `<ul class="day-list">${items.join('')}</ul>`}
    ${d > k && !inRev(e, d) && d !== e.date ? '<div class="muted" style="font-size:12px;margin-top:6px">الأيام الجاية بتتحسب من جديد كل يوم على حسب اللي خلصته</div>' : ''}`;
}

/* ---------- الأحداث ---------- */
$('#timeline').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cell]'); if (!b) return;
  const [ex, d] = b.dataset.cell.split('|');
  selCell = selCell && selCell.e === ex && selCell.d === d ? null : { e: ex, d };
  renderTimeline(S.exams.slice().sort((a, b2) => a.date.localeCompare(b2.date)));
});
$('#examToday').addEventListener('click', (ev) => {
  const fb = ev.target.closest('[data-file]');
  if (fb) { const [eid, iid] = fb.dataset.file.split('|'); openLectureFile(eid, iid); return; }
  const it = ev.target.closest('[data-item]'), rv = ev.target.closest('[data-rev]'), lt = ev.target.closest('[data-later]');
  if (lt) {
    const [eid, iid] = lt.dataset.later.split('|');
    const k = dayKey(); S.dayPlan[k][eid] = (S.dayPlan[k][eid] || []).filter((x) => x !== iid);
    save(); renderExams(); toast('اتأجلت.. هتتوزع على الأيام الجاية'); return;
  }
  if (it) {
    const [eid, iid] = it.dataset.item.split('|');
    const e = S.exams.find((x) => x.id === eid), item = e.items.find((x) => x.id === iid);
    if (e.done[iid]) delete e.done[iid];
    else { e.done[iid] = Date.now(); examItemDone(e, item.title, item.subject, 20 * (item.w || 1)); }
    save(); renderExams(); renderExamSummary(); return;
  }
  if (rv) {
    const [eid, key] = rv.dataset.rev.split('|');
    const e = S.exams.find((x) => x.id === eid);
    if (e.revDone[key]) delete e.revDone[key];
    else { e.revDone[key] = Date.now(); examItemDone(e, 'المراجعة', '', 20); }
    save(); renderExams(); renderExamSummary();
  }
});
function examItemDone(e, title, subject, pts) {
  const before = levelOf(S.xp);
  S.xp += pts;
  const allToday = S.exams.every((x) => {
    const t = examToday(x);
    if (t.kind === 'study') return t.items.every((it) => isDone(x, it));
    if (t.kind === 'rev') return t.tasks.every((r) => x.revDone[r.key]);
    return true;
  });
  const anyToday = S.exams.some((x) => ['study', 'rev'].includes(examToday(x).kind));
  if (allToday && anyToday && S.flags.examAllDay !== dayKey()) {
    S.flags.examAllDay = dayKey();
    say('allDone', {}, { bounce: true });
    celebrate('خلصت خطة النهارده!', 'كل محاضرات الامتحانات بتاعة النهارده خلصت. ارتاح، انت تستاهل');
  } else if (/anat/i.test(subject) && S.charMode === 'auto') say('taskDoneAnatomy', { task: title }, { bounce: true });
  else say('taskDone', { task: title }, { bounce: true });
  if (levelOf(S.xp) > before && S.flags.examAllDay !== dayKey()) celebrate(`وصلت المستوى ${arNum(levelOf(S.xp))}!`, 'كمّل كده يا دكتور');
  else toast(`كسبت ${arNum(pts)} نقطة`);
  renderHeader();
  if (window.Together) Together.onDone(allToday && anyToday ? 'allDone' : 'taskDone', title);
}

/* ---------- تعديل / إضافة امتحان ---------- */
function itemsToText(e) {
  return e.items.map((it) => `${it.no ? '#' + pad(it.no) + ' ' : ''}${it.subject} | ${it.title}${it.w > 1 ? ' *' : ''}`).join('\n');
}
function textToItems(text, old) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  return lines.map((l) => {
    let w = 1;
    if (/\*\s*$/.test(l)) { w = 2; l = l.replace(/\s*\*\s*$/, ''); }
    let no = null; const m = l.match(/^#?(\d{1,3})[\s.)-]+/); if (m) { no = +m[1]; l = l.slice(m[0].length); }
    let subject = 'عام', title = l;
    const p = l.indexOf('|'); if (p > -1) { subject = l.slice(0, p).trim() || 'عام'; title = l.slice(p + 1).trim(); }
    const prev = (old || []).find((o) => o.title === title && o.no === no && o.subject === subject);
    return { id: prev ? prev.id : uid(), no, subject, title, w };
  });
}
function openModal(html) { $('#examModalBody').innerHTML = html; $('#examModal').classList.remove('hidden'); }
function closeModal() { $('#examModal').classList.add('hidden'); }
$('#examModal').addEventListener('click', (e) => { if (e.target.id === 'examModal' || e.target.closest('[data-close]')) closeModal(); });
function openEditor(e) {
  const isNew = !e;
  e = e || { id: uid(), name: '', date: addDays(dayKey(), 21), color: EXAM_COLORS[S.exams.length % EXAM_COLORS.length], rev: 4, unit: 'محاضرة', items: [], done: {}, revDone: {} };
  openModal(`<h3 style="margin:0 0 12px">${isNew ? 'امتحان جديد' : 'تعديل الامتحان'}</h3>
    <div class="form-grid">
      <label class="lbl">اسم الامتحان<input class="field ltr" id="exName" value="${esc(e.name)}" maxlength="40"></label>
      <label class="lbl">ميعاده<input class="field" type="date" id="exDate" value="${esc(e.date)}"></label>
      <label class="lbl">أيام المراجعة قبله<input class="field" type="number" min="0" max="14" id="exRev" value="${e.rev}"></label>
      <label class="lbl">اللون<input type="color" id="exColor" value="${esc(e.color)}" style="width:100%;height:40px;border:0;background:transparent"></label>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:10px;flex-wrap:wrap">
      <b style="font-size:14px">المحاضرات</b>
      <button class="btn primary small" id="exImport">استورد من جدول (PDF أو صورة)</button>
    </div>
    <label class="lbl" style="margin-top:6px">أو اكتبها بإيدك (كل واحدة في سطر)
      <span style="font-size:12px">مثال: <span class="ltr">#12 Pathology | Introduction &amp; URTD</span> • حط * في آخر السطر للمحاضرة التقيلة</span>
      <textarea class="field ltr" id="exItems" style="height:260px;resize:vertical;line-height:1.7;text-align:left">${esc(itemsToText(e))}</textarea></label>
    <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
      <button class="btn primary" id="exSave">احفظ واعمل الخطة</button>
      <button class="btn" data-close>إلغاء</button>
      ${isNew ? '' : '<span style="flex:1"></span><button class="btn" id="exDel" style="background:#7F1D1D">امسح الامتحان</button>'}
    </div>`);
  $('#exImport').addEventListener('click', () => openImport((list) => {
    const ta = $('#exItems');
    const lines = list.map((l) => `${l.no != null ? '#' + pad(l.no) + ' ' : ''}${l.subject} | ${l.title}`);
    ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + lines.join('\n');
    toast(`اتضاف ${arNum(list.length)} محاضرة.. راجعي وبعدين احفظي`);
  }));
  $('#exSave').addEventListener('click', () => {
    const name = $('#exName').value.trim(), date = $('#exDate').value;
    if (!name || !date) { toast('اكتب اسم الامتحان وميعاده'); return; }
    const items = textToItems($('#exItems').value, e.items);
    if (!items.length) { toast('ضيف المحاضرات الأول'); return; }
    Object.assign(e, { name, date, rev: Math.max(0, Math.min(14, +$('#exRev').value || 0)), color: $('#exColor').value, items });
    Object.keys(e.done).forEach((id) => { if (!items.find((it) => it.id === id)) delete e.done[id]; });
    if (isNew) S.exams.push(e);
    items.forEach((it) => { if (it.subject && !S.subjects.find((x) => x.name.toLowerCase() === it.subject.toLowerCase())) S.subjects.push({ id: uid(), name: it.subject, color: pick(['#F472B6', '#FB923C', '#34D399', '#38BDF8', '#E879F9', '#FBBF24', '#60A5FA', '#A78BFA']) }); });
    renderSubjectSelects();
    const k = dayKey(); if (S.dayPlan[k]) Object.keys(S.dayPlan[k]).forEach((id) => { delete S.dayPlan[k][id]; }); // نعيد حساب النهارده
    keepTodayDone();
    save(); closeModal(); renderExams(); renderHeader(); renderExamSummary();
    toast('الخطة اتعملت');
  });
  const del = $('#exDel');
  if (del) del.addEventListener('click', () => {
    if (!confirm(`هتمسح ${e.name} وكل خطته. متأكد؟`)) return;
    S.exams = S.exams.filter((x) => x.id !== e.id); save(); closeModal(); renderExams(); renderHeader(); renderExamSummary();
  });
}
// لما الخطة تتحسب من جديد، اللي خلصته النهارده يفضل ظاهر في قايمة النهارده
function keepTodayDone() {
  const k = dayKey(); const today = new Date(); today.setHours(0, 0, 0, 0);
  S.exams.forEach((e) => {
    const ids = todayIds(e);
    e.items.forEach((it) => { if (e.done[it.id] >= today.getTime() && !ids.includes(it.id)) ids.unshift(it.id); });
    S.dayPlan[k][e.id] = ids;
  });
}
function openAll(e) {
  openModal(`<div class="card-head"><h3 style="margin:0" class="ltr">${esc(e.name)}</h3><span class="muted" style="font-size:13px">علّم اللي خلصته قبل كده</span></div>
    <div id="allList" style="max-height:60vh;overflow:auto;margin-top:10px">${e.items.map((it) => `<div class="task ${isDone(e, it) ? 'done' : ''}">
      <button class="check" data-toggle="${it.id}"><svg viewBox="0 0 24 24" fill="none" stroke="#0E1424" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></button>
      <span class="task-title ltr" style="text-align:right">${it.no ? `<span class="muted">#${pad(it.no)}</span> ` : ''}${esc(it.title)}</span>
      <span class="tag ltr" style="background:${esc(e.color)}26;color:${esc(e.color)}">${esc(it.subject)}</span></div>`).join('')}</div>
    <div style="display:flex;gap:10px;margin-top:14px"><button class="btn primary" data-close>تمام</button></div>`);
  $('#allList').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-toggle]'); if (!b) return;
    const id = b.dataset.toggle;
    if (e.done[id]) delete e.done[id]; else e.done[id] = Date.now();
    b.closest('.task').classList.toggle('done', !!e.done[id]);
    save(); renderExams(); renderExamSummary(); renderHeader();
  });
}
$('#examCards').addEventListener('click', (ev) => {
  const ed = ev.target.closest('[data-edit]'), al = ev.target.closest('[data-all]');
  if (ed) openEditor(S.exams.find((x) => x.id === ed.dataset.edit));
  if (al) openAll(S.exams.find((x) => x.id === al.dataset.all));
});
$('#addExam').addEventListener('click', () => openEditor(null));

/* ---------- ملخص في صفحة المذاكرة + السايد بار ---------- */
function renderExamSummary() {
  const live = upcoming();
  let total = 0, done = 0;
  live.forEach((e) => {
    const t = examToday(e);
    if (t.kind === 'study') { total += t.items.length; done += t.items.filter((it) => isDone(e, it)).length; }
    if (t.kind === 'rev') { total += t.tasks.length; done += t.tasks.filter((r) => e.revDone[r.key]).length; }
  });
  const box = $('#examSummary'); if (!box) return;
  box.innerHTML = live.length ? `<div class="card-head"><h2>خطة الامتحانات النهارده</h2><span class="muted" style="font-size:13px">${arNum(done)} من ${arNum(total)}</span></div>
    <div class="bar"><div style="width:${total ? (100 * done / total) : 0}%"></div></div>
    <div style="display:flex;flex-direction:column;gap:6px">${live.map((e) => {
      const t = examToday(e), d = daysBetween(dayKey(), e.date);
      const what = t.kind === 'study' ? (t.items.length ? `${arNum(t.items.filter((it) => isDone(e, it)).length)}/${arNum(t.items.length)} ${e.unit || 'محاضرة'}` : 'مفيش النهارده')
        : t.kind === 'rev' ? 'مراجعة' : t.kind === 'exam' ? 'الامتحان النهارده' : t.kind === 'rest' ? 'راحة' : 'واقفة';
      return `<div class="subj-row"><span class="ltr" style="color:${esc(e.color)};font-weight:700;width:150px">${esc(e.name)}</span><span class="muted" style="flex:1">${d > 0 ? 'بعد ' + arDays(d) : d === 0 ? 'النهارده' : ''}</span><span>${what}</span></div>`;
    }).join('')}</div>
    <button class="btn primary small" id="goExams" style="align-self:flex-start">افتح الخطة</button>` : '';
  box.classList.toggle('hidden', !live.length);
  const g = $('#goExams'); if (g) g.addEventListener('click', () => go('exams'));
}
function renderExamBox() {
  const live = upcoming();
  $('#examBox').innerHTML = live.length ? live.map((e) => {
    const d = daysBetween(dayKey(), e.date);
    return `<div class="exam-mini"><small class="ltr">${esc(e.name)}</small><b style="color:${esc(e.color)}">${d > 1 ? 'بعد ' + arDays(d) : d === 1 ? 'بكرة' : 'النهارده!'}</b></div>`;
  }).join('') : '<small>مفيش امتحانات جاية</small><button class="btn small" style="margin-top:8px" id="setExamQuick">ضيف امتحان</button>';
  const q = $('#setExamQuick'); if (q) q.addEventListener('click', () => go('exams'));
}

/* ---------- الكراكتر والامتحانات ---------- */
function examGreeting() {
  const k = dayKey();
  const today = S.exams.find((e) => e.date === k);
  if (today) { say('examDay', { exam: today.name }); if (window.Together) setTimeout(() => Together.onDone('examDay', today.name), 1500); return true; }
  const revFirst = S.exams.find((e) => revStart(e) === k && e.rev > 0);
  if (revFirst) { say('revisionStart', { exam: revFirst.name, days: arDays(revFirst.rev) }); if (window.Together) setTimeout(() => Together.onDone('revisionStart', revFirst.name), 1500); return true; }
  const inRevNow = S.exams.find((e) => inRev(e, k));
  if (inRevNow) { say('revisionDay', { exam: inRevNow.name, days: arDays(daysBetween(k, inRevNow.date)) }); return true; }
  const n = nearestExam();
  if (n) { const d = daysBetween(k, n.date); if (d <= 21) { say('examNear', { days: arDays(d), exam: n.name }); return true; } }
  return false;
}

// تشغيل التطبيق بعد ما كل حاجة اتحملت
init();
renderExamSummary();
if (window.Sync) Sync.start();
if (IS_WEB && window.Notification && Notification.permission === 'default') document.addEventListener('click', () => { try { Notification.requestPermission(); } catch {} }, { once: true });
