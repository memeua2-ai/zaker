'use strict';
/* ذاكِر — «إحنا الاتنين»: حالة التاني، المقارنة، السباق، الرهان، الرسايل، التحديات */

const Together = (() => {
  const ME = Sync.ME, OTHER = Sync.OTHER;
  let PN = (S.partner && S.partner.name) || PROFILE.partner || (OTHER === 'her' ? 'صاحبتك' : 'صاحبك');
  const syncNames = () => { PN = (S.partner && S.partner.name) || PROFILE.partner || PN; CHARACTERS[OTHER].name = PN; CHARACTERS[ME].name = S.name || PROFILE.name || CHARACTERS[ME].name; };
  syncNames();
  const g = (m, f) => (OTHER === 'her' ? f : m);            // فعل التاني
  const gm = (m, f) => (ME === 'her' ? f : m);              // كلام ليّا
  const KINDS = [
    ['taskDone', `لما ${PN} ${g('يخلّص', 'تخلّص')} مهمة`, 'واحدة عشوائية كل مرة'],
    ['allDone', `لما ${g('يخلّص', 'تخلّص')} مهام اليوم كله`, 'مرة في اليوم'],
    ['revisionStart', 'أول يوم مراجعة لأي امتحان', 'مرة في اليوم'],
    ['examDay', `صباحية يوم ${g('امتحانه', 'امتحانها')}`, 'أول ما يفتح التطبيق']
  ];
  if (!S.notes) {
    S.notes = PROFILE.defaultNotes ? JSON.parse(JSON.stringify(PROFILE.defaultNotes)) : { taskDone: [], allDone: [], revisionStart: [], examDay: [] };
  }
  const NUDGES = ME === 'him' ? ['كمّلي يا بطلة', 'قومي خدي بريك', 'أنا سبقتك'] : ['كمّل يا بطل', 'قوم خد بريك', 'أنا سبقتك'];

  /* ---------- لما أخلّص حاجة ---------- */
  function onDone(kind, title) {
    if (kind === 'taskDone' || kind === 'allDone') Sync.event('done', { title: String(title || '').slice(0, 80), all: kind === 'allDone' });
    if (kind === 'revisionStart' || kind === 'examDay' || kind === 'allDone') {
      const f = 'note_' + kind; if (S.flags[f] === dayKey()) return; S.flags[f] = dayKey(); save();
    }
    const list = (S.partnerNotes && S.partnerNotes[kind]) || [];
    if (!list.length) return;
    const text = pick(list);
    setTimeout(() => showLove(text, title, kind), kind === 'allDone' ? 1800 : 700);
  }
  function showLove(text, title, kind) {
    const box = $('#loveModal');
    $('#loveChar').innerHTML = CHAR_SVGS[OTHER];
    $('#loveFrom').textContent = `رسالة من ${PN}`;
    $('#loveText').textContent = text;
    $('#loveSub').textContent = kind === 'taskDone' && title ? `${gm('خلصت', 'خلصتي')} «${title}»` : '';
    box.classList.remove('hidden');
    speak(OTHER, text);
  }
  $('#loveOk').addEventListener('click', () => $('#loveModal').classList.add('hidden'));
  $('#loveHeart').addEventListener('click', () => { sendHeart(); $('#loveModal').classList.add('hidden'); });

  function sendHeart() {
    Sync.event('heart', {});
    floatHeart();
    toast(Sync.state === 'online' ? 'القلب اتبعت' : 'القلب هيتبعت أول ما النت يرجع');
  }
  function floatHeart() {
    const h = document.createElement('div'); h.className = 'float-heart';
    h.innerHTML = '<svg viewBox="0 0 24 24" width="80" height="80"><path d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.5 5c2 0 3.5 1.2 5.5 3.3C14 6.2 15.5 5 17.5 5 21 5 23 8.6 21.6 11.8 19.5 16.4 12 21 12 21z" fill="#F43F5E"/></svg>';
    document.body.appendChild(h); setTimeout(() => h.remove(), 1600);
  }

  /* ---------- لما يوصلني حاجة من التاني ---------- */
  function notify(t) { if (window.zaker && window.zaker.notify) window.zaker.notify('ذاكِر', t); else if (window.Notification && Notification.permission === 'granted') try { new Notification('ذاكِر', { body: t }); } catch {} }
  function onPartnerEvent(e, quiet) {
    const d = e.data || {};
    if (e.type === 'done' && !quiet) {
      const t = d.all ? `${PN} ${g('خلّص', 'خلّصت')} كل مهام النهارده!` : `${PN} ${g('خلّص', 'خلّصت')} «${d.title}»`;
      speak(OTHER, d.all ? `${g('خلّصت', 'خلّصت')} كل حاجة النهارده` : `${g('خلّصت', 'خلّصت')} «${d.title}»`); notify(t);
    }
    if (e.type === 'heart') {
      S.flags.heartsIn = (S.flags.heartsIn || 0) + 1;
      if (!quiet) { floatHeart(); speak(OTHER, `${g('بعتلك', 'بعتتلك')} قلب`); notify(`${PN} ${g('بعتلك', 'بعتتلك')} قلب`); }
    }
    if (e.type === 'nudge' && !quiet) { speak(OTHER, d.text); notify(`${PN}: ${d.text}`); }
    if (e.type === 'challenge') {
      const c = S.challenges[d.cid] || { cid: d.cid, game: d.game, seed: d.seed, by: OTHER, t: e.t, scores: {} };
      c.scores[OTHER] = d.score; S.challenges[d.cid] = c;
      if (!quiet) { speak(OTHER, `${g('اتحدّاكي', 'اتحدّتك')} في ${gameName(d.game)}.. ${gm('ورّيني', 'ورّيني')} هتعمل إيه`); notify(`${PN} ${g('اتحدّاكي', 'اتحدّتك')} في ${gameName(d.game)}`); }
    }
    if (e.type === 'result') {
      const c = S.challenges[d.cid]; if (c) { c.scores[OTHER] = d.score; if (!quiet) { const w = winner(c); notify(w === ME ? `كسبت تحدي ${gameName(c.game)}!` : w === OTHER ? `${PN} ${g('كسب', 'كسبت')} تحدي ${gameName(c.game)}` : 'التحدي اتعادل'); } }
    }
    save(); render();
  }
  function toastPartner(t) { toast(t); }

  /* ---------- التحديات ---------- */
  const gameName = (gm2) => (gm2 === 'arm' ? 'مصارعة الدراع' : 'جدول الضرب');
  const winner = (c) => { const a = c.scores.him, b = c.scores.her; if (a == null || b == null) return null; return a > b ? 'him' : b > a ? 'her' : 'tie'; };
  function weekWins() {
    const cut = Date.now() - 7 * 86400000, w = { him: 0, her: 0 };
    Object.values(S.challenges).forEach((c) => { if (c.t > cut) { const x = winner(c); if (x === 'him' || x === 'her') w[x]++; } });
    return w;
  }
  const boost = () => 1 + Math.min(0.3, todaySecs() / 36000);
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function play(game, against) {
    const seed = against ? against.seed : Math.floor(Math.random() * 1e9);
    const ghost = against ? against.scores[OTHER] : null;
    const box = $('#gameModal'); box.classList.remove('hidden');
    const B = boost();
    const end = (score) => {
      if (against) { against.scores[ME] = score; Sync.event('result', { cid: against.cid, score }); }
      else { const cid = uid() + uid(); S.challenges[cid] = { cid, game, seed, by: ME, t: Date.now(), scores: { [ME]: score } }; Sync.event('challenge', { cid, game, seed, score }); }
      save(); render();
      const c = against;
      let msg = `السكور بتاعك: ${arNum(score)}`;
      if (c) { const w = winner(c); msg += w === ME ? ' — كسبت!' : w === OTHER ? ` — ${PN} ${g('كسب', 'كسبت')} المرة دي` : ' — تعادل'; }
      else msg += `. ${PN} ${g('هيشوف', 'هتشوف')} التحدي ${g('ويلعب', 'وتلعب')} أول ما ${g('يفتح', 'تفتح')}`;
      $('#gameBody').innerHTML = `<div class="game-end"><h3>${msg}</h3><button class="btn primary" data-gclose>تمام</button></div>`;
      if (c && winner(c) === ME) floatHeart();
    };
    if (game === 'arm') {
      $('#gameBody').innerHTML = `<div class="arm">
        <div class="arm-head"><h3>مصارعة الدراع</h3><span class="muted">قوتك النهارده: +${arNum(Math.round((B - 1) * 100))}٪ (من المذاكرة)</span></div>
        <div class="arm-stage"><div class="arm-av me">${CHAR_SVGS[ME]}</div><div class="arm-table"></div><div class="arm-arm" id="armArm"><i></i></div><div class="arm-av them">${CHAR_SVGS[OTHER]}</div></div>
        <div class="arm-bar"><div id="armBar"></div></div>
        <div class="arm-row"><b id="armTime">١٥</b><button class="btn primary arm-tap" id="armTap">اضغط بسرعة!</button><b id="armScore">٠</b></div>
        <div class="muted" style="font-size:13px">${ghost != null ? `${PN} ${g('عمل', 'عملت')} ${arNum(ghost)}.. اكسرها` : 'انت بتحدد السكور، والتاني هيحاول يكسره'}</div></div>`;
      let taps = 0, started = 0, timer = null, over = false;
      const dur = 15000, ghostRate = ghost != null ? ghost / 15 : 7 * B;
      const tick = () => {
        const t = Math.min(dur, Date.now() - started);
        const mine = taps * B, theirs = ghostRate * t / 1000;
        const pos = Math.max(-1, Math.min(1, (mine - theirs) / 25));
        $('#armBar').style.width = (50 + pos * 50) + '%';
        $('#armArm').style.transform = `rotate(${(-pos * 60).toFixed(1)}deg)`;
        $('#armTime').textContent = arNum(Math.ceil((dur - t) / 1000));
        $('#armScore').textContent = arNum(Math.round(mine));
        if (t >= dur) { over = true; clearInterval(timer); document.removeEventListener('keydown', key); end(Math.round(taps * B)); }
      };
      const tap = () => { if (over) return; if (!started) { started = Date.now(); timer = setInterval(tick, 50); } taps++; tick(); };
      const key = (e) => { if (e.code === 'Space') { e.preventDefault(); tap(); } };
      $('#armTap').addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
      document.addEventListener('keydown', key);
    } else {
      const R = rng(seed), qs = Array.from({ length: 60 }, () => { const a = 2 + Math.floor(R() * 11), b = 2 + Math.floor(R() * 11); const opts = new Set([a * b]); while (opts.size < 4) opts.add(Math.max(2, a * b + (Math.floor(R() * 9) - 4) * (R() < 0.5 ? 1 : a))); return { a, b, ans: a * b, opts: [...opts].sort(() => R() - 0.5) }; });
      let i = 0, score = 0; const endAt = Date.now() + 45000;
      const draw = () => { const q = qs[i]; $('#gameBody').innerHTML = `<div class="arm-head"><h3>جدول الضرب</h3><span class="muted" id="mTime"></span></div><div class="mult-q">${q.a} × ${q.b}</div><div class="mult-opts">${q.opts.map((o) => `<button data-v="${o}">${o}</button>`).join('')}</div><div class="muted" style="margin-top:8px">${arNum(score)} صح${ghost != null ? ` • ${PN}: ${arNum(ghost)}` : ''}</div>`; };
      draw();
      const tm = setInterval(() => { const left = Math.ceil((endAt - Date.now()) / 1000); const el = $('#mTime'); if (el) el.textContent = `${arNum(Math.max(0, left))} ث`; if (left <= 0) { clearInterval(tm); end(score); } }, 200);
      $('#gameBody').onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b || Date.now() > endAt) return; if (+b.dataset.v === qs[i].ans) score++; i = (i + 1) % qs.length; draw(); };
    }
  }
  $('#gameModal').addEventListener('click', (e) => { if (e.target.closest('[data-gclose]')) { $('#gameModal').classList.add('hidden'); $('#gameBody').onclick = null; } });

  /* ---------- الصفحة ---------- */
  const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'دلوقتي' : m < 60 ? `من ${arNum(m)} د` : m < 1440 ? `من ${arNum(Math.round(m / 60))} س` : `من ${arNum(Math.round(m / 1440))} يوم`; };
  const stateText = () => ({ online: ['متصلين', '#4ADE80'], connecting: ['بيتصل…', '#FBBF24'], offline: ['مفيش نت.. هيتزامن لما يرجع', '#F87171'], off: ['مش متربطين', '#9AA4BD'] }[Sync.state]);
  function render() {
    syncNames();
    const root = $('#togetherBody'); if (!root || page !== 'together') { renderBadge(); return; }
    if (root.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    const [st, sc] = stateText();
    if (!S.link.code) {
      root.innerHTML = `<div class="grid"><section class="card">
        <h2>اربط ذاكِر بتاعك بـ${esc(PN)}</h2>
        <div class="muted" style="font-size:14px;line-height:1.8">واحد فيكم يعمل كود، والتاني يكتبه عنده. الكود ده هو مفتاح التشفير، فمتبعتوش لحد تاني.</div>
        <button class="btn primary" id="tNew" style="align-self:flex-start">اعمل كود ربط جديد</button>
        <div id="tNewCode"></div>
        <div style="border-top:1px solid #26304A;padding-top:12px;display:flex;flex-direction:column;gap:8px">
          <label class="lbl">عندك كود من ${esc(PN)}؟ اكتبه هنا<input class="field ltr" id="tCode" placeholder="XXXX-XXXX-XXXX" style="font-size:20px;letter-spacing:2px;text-align:center"></label>
          <button class="btn primary" id="tJoin" style="align-self:flex-start">اربط</button>
        </div></section>
        <section class="card"><div class="t-hero">${CHAR_SVGS[ME]}<b>+</b>${CHAR_SVGS[OTHER]}</div>
          <div class="muted" style="font-size:14px;line-height:1.8">بعد الربط: هتشوفوا حالة بعض، وتتحدّوا بعض في البريك، والرسايل اللي بتكتبها بتطلع عند ${esc(PN)} لما ${g('يخلّص', 'تخلّص')} حاجة.. حتى لو من غير نت.</div></section></div>`;
      return;
    }
    const P = S.partner, w = weekWins(), my = { today: todaySecs(), week: 0 };
    const recent = P && Date.now() - P.at < 12 * 60000;
    const pStatus = !P ? `لسه مستنيين ${PN} ${g('يفتح', 'تفتح')} ذاكِر ويكتب الكود` : recent && P.studying ? `${g('بيذاكر', 'بتذاكر')} ${P.studying.subject} من ${arNum(Math.max(1, Math.round((Date.now() - P.studying.since) / 60000)))} دقيقة` : recent && P.onBreak ? `${g('في بريك', 'في بريك')} دلوقتي` : `آخر تحديث ${ago(P.at)}`;
    const wk = Sync.ME && (() => { const keys = new Set(); for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() - i); keys.add(dayKey(d)); } return S.sessions.filter((x) => keys.has(x.d)).reduce((a, x) => a + x.secs, 0) + (T.phase === 'focus' ? elapsed() : 0); })();
    const goal = S.raceGoal.hours * 3600;
    const cmp = (label, a, b, fmt) => { const m = Math.max(a, b, 1); return `<div class="t-cmp"><div class="t-cmp-l"><b class="me">${fmt(a)}</b><span class="muted">${label}</span><b class="them">${fmt(b)}</b></div><div class="t-cmp-b"><i class="me" style="width:${(50 * a / m).toFixed(1)}%"></i><span></span><i class="them" style="width:${(50 * b / m).toFixed(1)}%"></i></div></div>`; };
    const mine = Sync.ME ? Sync : null;
    const myCounts = (() => { const k = dayKey(); let done = 0; S.tasks.forEach((t) => { if (t.done && t.doneAt && dayKey(new Date(t.doneAt)) === k) done++; }); (S.exams || []).forEach((e) => ((S.dayPlan[k] || {})[e.id] || []).forEach((id) => { if (e.done[id]) done++; })); return done; })();
    const pending = Object.values(S.challenges).filter((c) => c.by === OTHER && c.scores[ME] == null).sort((a, b) => b.t - a.t);
    const hist = Object.values(S.challenges).filter((c) => winner(c)).sort((a, b) => b.t - a.t).slice(0, 5);
    root.innerHTML = `
      <div class="t-top"><span class="chip" style="color:${Sync.err ? '#F87171' : sc}">${Sync.err ? esc(Sync.err) : st}${Sync.pending ? ` • ${arNum(Sync.pending)} مستنيين يتبعتوا` : ''}</span></div>
      <section class="card t-vs">
        <div class="t-p">${CHAR_SVGS[ME]}<b class="me">${esc(S.name || PROFILE.name)}</b><span class="muted">${T.running && T.phase === 'focus' ? 'بتذاكر دلوقتي' : ''}</span></div>
        <div class="t-mid"><div class="t-vs-t">VS</div><div class="muted">تحديات الأسبوع</div><div class="t-score"><span class="me">${arNum(w[ME])}</span> – <span class="them">${arNum(w[OTHER])}</span></div></div>
        <div class="t-p">${CHAR_SVGS[OTHER]}<b class="them">${esc(PN)}</b><span class="muted">${esc(pStatus)}</span></div>
      </section>
      <div class="grid">
        <section class="card">
          <h2>ابعت${gm('', 'ي')} لـ${esc(PN)}</h2>
          <div class="t-nudges"><button class="btn t-heart" data-heart>قلب</button>${NUDGES.map((n) => `<button class="btn" data-nudge="${esc(n)}">${esc(n)}</button>`).join('')}</div>
          <h2 style="margin-top:6px">النهارده</h2>
          ${cmp('ساعات مذاكرة', my.today, P ? P.today : 0, (x) => fmtDur(x))}
          ${cmp('مهام خلصت', myCounts, P ? P.done : 0, (x) => arNum(x))}
          ${cmp('أيام ورا بعض', streak(), P ? P.streak : 0, (x) => arNum(x))}
          ${P && P.exams && P.exams.length ? `<div class="muted" style="font-size:13px">امتحانات ${esc(PN)}: ${P.exams.map((x) => `<span class="ltr">${esc(x.n)}</span> بعد ${arNum(Math.max(0, daysBetween(dayKey(), x.d)))} يوم`).join(' • ')}</div>` : ''}
        </section>
        <section class="card">
          <div class="card-head"><h2>سباق الأسبوع</h2><span class="muted" style="font-size:13px">أول واحد يوصل <input class="field" id="tGoal" type="number" min="1" max="100" value="${S.raceGoal.hours}" style="width:64px;height:30px;padding:2px 6px"> ساعة</span></div>
          <div class="t-race"><span class="me">${esc(S.name || PROFILE.name)}</span><div class="bar"><div style="width:${Math.min(100, 100 * wk / goal).toFixed(1)}%;background:var(--accent)"></div></div><span>${fmtDur(wk)}</span></div>
          <div class="t-race"><span class="them">${esc(PN)}</span><div class="bar"><div style="width:${Math.min(100, 100 * (P ? P.week : 0) / goal).toFixed(1)}%;background:#F472B6"></div></div><span>${fmtDur(P ? P.week : 0)}</span></div>
          <label class="lbl">الرهان: اللي يخسر الأسبوع ده..<input class="field" id="tBet" value="${esc(S.bet.text)}" placeholder="يعزم التاني على آيس كريم" maxlength="80"></label>
          <h2 style="margin-top:6px">تحدّى${gm('', 'ي')} ${esc(PN)} في البريك</h2>
          <div class="t-nudges"><button class="btn primary" data-play="arm">مصارعة الدراع</button><button class="btn primary" data-play="mult">جدول الضرب</button></div>
          ${pending.map((c) => `<div class="t-pend"><span>${esc(PN)} ${g('اتحدّاكي', 'اتحدّتك')} في ${gameName(c.game)} • ${ago(c.t)}</span><button class="btn small primary" data-accept="${c.cid}">العب</button></div>`).join('')}
          ${hist.length ? `<div class="t-hist">${hist.map((c) => { const x = winner(c); return `<div><span>${gameName(c.game)}</span><span class="muted">${arNum(c.scores[ME])} – ${arNum(c.scores[OTHER])}</span><b class="${x === ME ? 'me' : x === OTHER ? 'them' : ''}">${x === ME ? 'كسبت' : x === OTHER ? `${esc(PN)} ${g('كسب', 'كسبت')}` : 'تعادل'}</b></div>`; }).join('')}</div>` : ''}
        </section>
      </div>
      <section class="card">
        <div class="card-head"><h2>رسايلك لـ${esc(PN)}</h2><span class="muted" style="font-size:13px">بتطلع${g('له', 'لها')} لما ${g('يخلّص', 'تخلّص')} حاجة، حتى من غير نت</span></div>
        <div class="grid t-notes">${KINDS.map(([k, label, mode]) => `<div class="t-note-g"><div class="card-head"><b>${label}</b><span class="muted" style="font-size:12px">${mode}</span></div>
          ${(S.notes[k] || []).map((n, i) => `<div class="track"><span class="t-name">${esc(n)}</span><button class="icon-btn" data-ndel="${k}|${i}" aria-label="امسح" style="width:30px;height:30px">✕</button></div>`).join('') || '<div class="muted" style="font-size:13px">مفيش رسايل لسه</div>'}
          <form class="task-add" data-nadd="${k}"><input class="field grow" placeholder="اكتب رسالة…" maxlength="100"><button class="btn small" style="height:40px">إضافة</button></form></div>`).join('')}</div>
      </section>
      <div class="t-foot"><span class="muted ltr">كود الربط: ${esc(S.link.code)}</span><button class="btn small" id="tUnlink">فك الربط</button>
        <label class="switch" style="gap:8px">اخفي المادة اللي بذاكرها<input type="checkbox" id="tHide" ${S.link.hide ? 'checked' : ''}></label></div>`;
    renderBadge();
  }
  function renderBadge() {
    const b = document.querySelector('[data-page=together]'); if (!b) return;
    const n = Object.values(S.challenges).filter((c) => c.by === OTHER && c.scores[ME] == null).length;
    b.dataset.badge = n ? arNum(n) : '';
  }
  // الأحداث على الصفحة
  document.addEventListener('click', async (e) => {
    if (!e.target.closest('#togetherBody')) return;
    const t = e.target;
    if (t.closest('#tNew')) { const c = Sync.newCode(); $('#tNewCode').innerHTML = `<div class="t-code ltr">${c}</div><div class="muted" style="font-size:13px">ابعت الكود ده لـ${esc(PN)} ${g('يكتبه', 'تكتبه')} عنده، وبعدين دوس «اربط» هنا</div><button class="btn primary" id="tUse" data-code="${c}">اربط بالكود ده</button>`; return; }
    if (t.closest('#tUse')) { await Sync.setup(t.closest('#tUse').dataset.code); render(); return; }
    if (t.closest('#tJoin')) { const c = Sync.norm($('#tCode').value); if (c.length !== 12) { toast('الكود ١٢ حرف ورقم'); return; } await Sync.setup(`${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`); render(); return; }
    if (t.closest('#tUnlink')) { if (confirm('هتفك الربط؟ الحاجات اللي عندك هتفضل، بس مش هتتزامن.')) { Sync.unlink(); render(); } return; }
    if (t.closest('[data-heart]')) { sendHeart(); render(); return; }
    const n = t.closest('[data-nudge]'); if (n) { Sync.event('nudge', { text: n.dataset.nudge }); toast(Sync.state === 'online' ? 'اتبعتت' : 'هتتبعت أول ما النت يرجع'); render(); return; }
    const p = t.closest('[data-play]'); if (p) { play(p.dataset.play, null); return; }
    const a = t.closest('[data-accept]'); if (a) { play(S.challenges[a.dataset.accept].game, S.challenges[a.dataset.accept]); return; }
    const d = t.closest('[data-ndel]'); if (d) { const [k, i] = d.dataset.ndel.split('|'); S.notes[k].splice(+i, 1); save(); Sync.notesChanged(); render(); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-nadd]'); if (!f) return; e.preventDefault();
    const v = f.querySelector('input').value.trim(); if (!v) return;
    const k = f.dataset.nadd; (S.notes[k] = S.notes[k] || []).push(v); if (S.notes[k].length > 12) S.notes[k].shift();
    save(); Sync.notesChanged(); render();
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'tBet') { S.bet = { text: e.target.value.trim(), t: Date.now() }; save(); Sync.sendSnapshot(false); toast('الرهان اتحفظ'); }
    if (e.target.id === 'tGoal') { S.raceGoal = { hours: Math.max(1, Math.min(100, +e.target.value || 25)), t: Date.now() }; save(); render(); }
    if (e.target.id === 'tHide') { S.link.hide = e.target.checked; save(); Sync.sendSnapshot(false); }
  });
  Sync.on(() => render());
  setInterval(() => { if (page === 'together') render(); }, 30000);
  return { onDone, onPartnerEvent, render, toastPartner, sendHeart };
})();
window.Together = Together;
