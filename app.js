{
  'use strict';
  const $ = s => document.querySelector(s);
  const app = $('#app');
  const T = GEN.TYPES, NUM = ['①', '②', '③', '④', '⑤'];
  const KEY = 'dp.v1';
  const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

  let store = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { }
    return { v: 1, wrong: [], history: [], session: null, pref: { count: 10, instant: true } };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); }
    catch (e) { toast('기록을 저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.'); }
  }
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600);
  }
  function ask(msg, ok = '확인', cancel = '취소') {
    return new Promise(res => {
      const d = $('#dlg');
      d.innerHTML = `<p>${msg}</p><div class="row end"><button class="btn ghost" value="0">${cancel}</button><button class="btn" value="1">${ok}</button></div>`;
      d.querySelectorAll('button').forEach(b => b.onclick = () => { d.close(); res(b.value === '1'); });
      d.showModal();
    });
  }

  /* ---------------- 세션 ---------------- */
  let S = store.session, tick = null, tStart = 0, view = null;
  function newSession(mode, title, secs, instant) {
    S = { mode, title, instant: !!instant, si: 0, qi: 0, started: false, endAt: null, done: [],
      secs: secs.map(s => ({ key: s.key, name: s.name, limit: s.limit || 0, qs: s.qs, ans: s.qs.map(() => null), times: s.qs.map(() => 0), flag: s.qs.map(() => false), shown: s.qs.map(() => false) })) };
    store.session = S; save();
  }
  const sec = () => S.secs[S.si];
  function commitTime() { if (!S || !tStart || !S.started) return; const s = sec(); if (!(S.instant && s.shown[S.qi])) s.times[S.qi] += (Date.now() - tStart) / 1000; tStart = Date.now(); }
  function persist() { commitTime(); store.session = S; save(); }

  function startSection() {
    const s = sec();
    S.started = true; S.qi = 0; tStart = 0;
    S.endAt = s.limit ? Date.now() + s.limit * 1000 : null;
    persist(); renderQuiz();
  }

  /* ---------------- 홈 ---------------- */
  function renderHome() {
    stopTick(); view = 'home';
    const p = store.pref;
    const wrongN = store.wrong.length;
    const hist = store.history.slice(-8).reverse();
    app.innerHTML = `
    <header class="top"><h1>GSAT 연습</h1><p class="sub">수리 · 추리 유형 연습과 실전 모의고사</p></header>
    ${store.session ? `<section class="card warn"><h2>풀던 시험이 있습니다</h2><p>${esc(store.session.title)} · ${store.session.secs[store.session.si].name} ${store.session.secs[store.session.si].ans.filter(a => a !== null).length}/${store.session.secs[store.session.si].qs.length}문항 답함${store.session.endAt ? ' · 실전 시간은 앱을 닫아도 계속 흐릅니다' : ''}</p>
      <div class="row"><button class="btn" id="resume">이어서 풀기</button><button class="btn ghost" id="drop">그만두기</button></div></section>` : ''}
    <section class="card">
      <h2>실전 모의고사</h2>
      <p class="muted">실제 GSAT 구성대로 수리 20문항(30분), 추리 30문항(30분)을 풉니다. 시간이 끝나면 자동으로 채점합니다.</p>
      <div class="grid3">
        <button class="btn" data-exam="both"><b>전체</b><small>수리 → 추리, 60분</small></button>
        <button class="btn line" data-exam="math"><b>수리만</b><small>20문항, 30분</small></button>
        <button class="btn line" data-exam="reason"><b>추리만</b><small>30문항, 30분</small></button>
      </div>
    </section>
    <section class="card">
      <h2>유형별 연습</h2>
      <p class="muted">한 유형만 골라 연속으로 풉니다. 문항마다 걸린 시간과 목표 시간(수리 90초, 추리 60초)을 비교해 보여 줍니다.</p>
      <div class="opts-row">
        <span>문항 수</span>
        <div class="seg" id="cnt">${[5, 10, 20].map(n => `<button class="${p.count === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
        <label class="chk"><input type="checkbox" id="inst" ${p.instant ? 'checked' : ''}> 문제마다 바로 채점</label>
      </div>
      <div class="types">${Object.entries(T).map(([k, t]) => `<button class="type ${t.sec}" data-type="${k}"><b>${t.name}</b><small>${t.sec === 'math' ? '수리' : '추리'}${k === 'logic' ? ` · 지문 ${GEN.LOGIC_COUNT}개` : ' · 매번 새 문제'}</small></button>`).join('')}</div>
    </section>
    <section class="card">
      <h2>오답 노트</h2>
      ${wrongN ? `<p>틀리거나 풀지 못한 문제 ${wrongN}개가 있습니다. 다시 풀어서 맞히면 노트에서 빠집니다.</p>
        <div class="chips">${Object.entries(T).map(([k, t]) => { const n = store.wrong.filter(w => w.q.type === k).length; return n ? `<button class="chip" data-wtype="${k}">${t.name} ${n}</button>` : ''; }).join('')}</div>
        <div class="row"><button class="btn" id="wall">전체 다시 풀기</button><button class="btn ghost" id="wlist">목록 보기</button></div>`
        : '<p class="muted">아직 없습니다. 틀린 문제는 채점할 때 자동으로 모입니다.</p>'}
    </section>
    <section class="card">
      <h2>최근 기록</h2>
      ${hist.length ? `<div class="tablebox"><table class="hist"><thead><tr><th>날짜</th><th>종류</th><th>정답</th><th>걸린 시간</th></tr></thead><tbody>${hist.map(h => `<tr><td>${esc(h.at)}</td><td>${esc(h.title)}</td><td>${h.correct}/${h.total}</td><td>${fmt(h.time)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">아직 기록이 없습니다.</p>'}
    </section>
    <section class="card">
      <h2>기록 백업</h2>
      <p class="muted">오답 노트와 기록은 이 기기의 브라우저에만 저장됩니다. 다른 기기로 옮기거나 브라우저 데이터를 지우기 전에 내보내 두세요.</p>
      <div class="row"><button class="btn ghost" id="exp">내보내기</button><button class="btn ghost" id="imp">불러오기</button></div>
    </section>
    <p class="foot">모든 문제는 유형 연습용으로 새로 만든 문제이며 실제 기출 문제가 아닙니다. 계산은 종이에 하면서 푸는 것이 실전과 비슷합니다.</p>`;

    app.querySelectorAll('[data-exam]').forEach(b => b.onclick = () => startExam(b.dataset.exam));
    app.querySelectorAll('#cnt button').forEach(b => b.onclick = () => { store.pref.count = +b.dataset.n; save(); renderHome(); });
    $('#inst').onchange = e => { store.pref.instant = e.target.checked; save(); };
    app.querySelectorAll('[data-type]').forEach(b => b.onclick = () => startPractice(b.dataset.type));
    app.querySelectorAll('[data-wtype]').forEach(b => b.onclick = () => startReview(b.dataset.wtype));
    if ($('#wall')) $('#wall').onclick = () => startReview(null);
    if ($('#wlist')) $('#wlist').onclick = renderNote;
    if ($('#resume')) $('#resume').onclick = () => { S = store.session; S.started ? renderQuiz() : renderBetween(); };
    if ($('#drop')) $('#drop').onclick = async () => { if (await ask('풀던 시험을 그만둘까요? 지금까지 답한 내용은 채점되지 않습니다.', '그만두기')) { store.session = null; S = null; save(); renderHome(); } };
    $('#exp').onclick = renderExport; $('#imp').onclick = renderImport;
    scrollTo(0, 0);
  }

  async function startExam(kind) {
    if (store.session && !(await ask('풀던 시험이 있습니다. 새로 시작하면 풀던 시험은 사라집니다. 새로 시작할까요?', '새로 시작'))) return;
    const keys = kind === 'both' ? ['math', 'reason'] : [kind];
    const secs = keys.map(k => ({ key: k, name: GEN.SECTIONS[k].name, limit: GEN.SECTIONS[k].limit, qs: GEN.section(k) }));
    newSession('exam', kind === 'both' ? '실전 전체' : `실전 ${GEN.SECTIONS[kind].name}`, secs, false);
    renderBetween();
  }
  async function startPractice(type) {
    if (store.session && !(await ask('풀던 시험이 있습니다. 새로 시작하면 풀던 시험은 사라집니다. 새로 시작할까요?', '새로 시작'))) return;
    const n = type === 'logic' ? Math.min(store.pref.count, GEN.LOGIC_COUNT) : store.pref.count;
    newSession('practice', `연습 ${T[type].name}`, [{ key: type, name: T[type].name, limit: 0, qs: GEN.makeSet(type, n) }], store.pref.instant);
    startSection();
  }
  async function startReview(type) {
    if (store.session && !(await ask('풀던 시험이 있습니다. 새로 시작하면 풀던 시험은 사라집니다. 새로 시작할까요?', '새로 시작'))) return;
    const qs = store.wrong.filter(w => !type || w.q.type === type).map(w => w.q);
    if (!qs.length) return;
    newSession('review', `오답 ${type ? T[type].name : '전체'}`, [{ key: 'review', name: '오답 다시 풀기', limit: 0, qs }], true);
    startSection();
  }

  /* 실전: 영역 시작 전 안내 */
  function renderBetween() {
    stopTick(); view = 'between';
    const s = sec(), plan = GEN.SECTIONS[s.key].plan;
    const prev = S.done.length ? S.done[S.done.length - 1] : null;
    app.innerHTML = `
    <header class="top"><h1>${esc(S.title)}</h1></header>
    ${prev ? `<section class="card"><h2>${prev.name} 끝</h2><p>${prev.name} 영역을 제출했습니다. 결과는 모든 영역을 마친 뒤에 보여 줍니다.</p></section>` : ''}
    <section class="card">
      <h2>${s.name} 영역</h2>
      <p>${s.qs.length}문항 · 제한 시간 ${s.limit / 60}분 · 문항당 평균 ${Math.round(s.limit / s.qs.length)}초</p>
      <ul class="plain">${plan.map(([t, n]) => `<li>${T[t].name} ${n}문항</li>`).join('')}</ul>
      <p class="muted">시작하면 시간이 흐르기 시작하고, 앱을 닫아도 시간은 계속 흐릅니다. 영역 안에서는 문항 사이를 자유롭게 오갈 수 있습니다. 시간이 끝나면 자동으로 제출됩니다.</p>
      <div class="row"><button class="btn" id="go">${s.name} 시작</button><button class="btn ghost" id="home">처음으로</button></div>
    </section>`;
    $('#go').onclick = startSection; $('#home').onclick = renderHome;
  }

  /* ---------------- 문제 화면 ---------------- */
  function qHtml(q, chosen, reveal) {
    const cls = i => [chosen === i ? 'sel' : '', reveal ? (i === q.ans ? 'ok' : chosen === i ? 'no' : '') : ''].join(' ');
    return `<div class="q">
      <p class="stem">${q.stem}</p>
      ${q.fig || ''}
      ${q.box ? `<div class="box${q.mono ? ' mono' : ''}">${q.box}</div>` : ''}
      <ol class="opts${q.type === 'shape' ? ' shape' : ''}">${q.opts.map((o, i) => `<li><button data-i="${i}" class="${cls(i)}" ${reveal ? 'disabled' : ''}><span class="n">${NUM[i]}</span><span class="o">${o}</span></button></li>`).join('')}</ol>
    </div>`;
  }
  function explHtml(q, chosen) {
    const res = chosen === null || chosen === undefined ? ['no', '풀지 않은 문제입니다.'] : chosen === q.ans ? ['ok', '정답입니다.'] : ['no', `오답입니다. 고른 답은 ${NUM[chosen]}입니다.`];
    return `<div class="expl"><p class="res ${res[0]}">${res[1]}</p><p><b>정답: ${NUM[q.ans]}</b></p>${q.expl}
      <ul class="why">${q.why.map((w, i) => w ? `<li><b>${NUM[i]}</b> ${w}</li>` : '').join('')}</ul></div>`;
  }

  function renderQuiz() {
    view = 'quiz';
    const s = sec(), q = s.qs[S.qi], chosen = s.ans[S.qi], shown = s.shown[S.qi];
    const exam = S.mode === 'exam', last = S.qi === s.qs.length - 1;
    const instantShown = S.instant && shown;
    app.innerHTML = `
    <div class="bar">
      <button class="icon" id="quit" aria-label="나가기">✕</button>
      <div class="bar-t"><b>${esc(s.name)}</b> <span class="tag ${T[q.type].sec}">${T[q.type].name}</span></div>
      <div class="bar-r"><span id="clock" class="clock"></span><span class="cnt">${S.qi + 1}/${s.qs.length}</span></div>
    </div>
    <div class="prog"><i style="width:${(s.ans.filter(a => a !== null).length / s.qs.length) * 100}%"></i></div>
    <main class="main">
      ${qHtml(q, chosen, instantShown)}
      ${instantShown ? explHtml(q, chosen) : ''}
    </main>
    <nav class="foot-nav">
      <button class="btn ghost" id="prev" ${S.qi === 0 || S.instant ? 'disabled' : ''}>이전</button>
      ${exam || !S.instant ? `<button class="btn ghost" id="sheet">답안표</button>` : ''}
      ${exam || !S.instant ? `<button class="btn ghost ${s.flag[S.qi] ? 'flagged' : ''}" id="flag" aria-pressed="${s.flag[S.qi]}">${s.flag[S.qi] ? '표시됨' : '다시 보기'}</button>` : ''}
      ${S.instant ? `<button class="btn" id="next" ${instantShown ? '' : 'disabled'}>${last ? '결과 보기' : '다음 문제'}</button>`
        : `<button class="btn" id="next">${last ? '제출' : '다음'}</button>`}
    </nav>`;
    tStart = Date.now();
    app.querySelectorAll('.opts button').forEach(b => b.onclick = () => choose(+b.dataset.i));
    $('#quit').onclick = quit;
    if ($('#prev')) $('#prev').onclick = () => go(S.qi - 1);
    if ($('#sheet')) $('#sheet').onclick = renderSheet;
    if ($('#flag')) $('#flag').onclick = () => { s.flag[S.qi] = !s.flag[S.qi]; persist(); renderQuiz(); };
    $('#next').onclick = () => last ? (S.instant ? finishSection(false) : submitAsk()) : go(S.qi + 1);
    startTick();
    scrollTo(0, 0);
  }

  function choose(i) {
    const s = sec(), q = s.qs[S.qi];
    if (S.instant && s.shown[S.qi]) return;
    commitTime();
    s.ans[S.qi] = i;
    if (S.instant) {
      s.shown[S.qi] = true;
      if (S.mode === 'review' && i === q.ans) { store.wrong = store.wrong.filter(w => w.q.id !== q.id); toast('맞혔습니다. 오답 노트에서 뺐습니다.'); }
    }
    persist();
    if (S.instant) renderQuiz();
    else app.querySelectorAll('.opts button').forEach(b => b.classList.toggle('sel', +b.dataset.i === i));
    $('.prog i').style.width = (s.ans.filter(a => a !== null).length / s.qs.length) * 100 + '%';
  }
  function go(i) { const s = sec(); if (i < 0 || i >= s.qs.length) return; commitTime(); S.qi = i; persist(); renderQuiz(); }

  function renderSheet() {
    commitTime();
    const s = sec(), d = $('#dlg');
    const un = s.ans.filter(a => a === null).length;
    d.innerHTML = `<h3>답안표</h3><p class="muted">${un ? `아직 답하지 않은 문항이 ${un}개 있습니다.` : '모든 문항에 답했습니다.'} 번호를 누르면 그 문항으로 이동합니다.</p>
      <div class="sheet">${s.qs.map((q, i) => `<button data-j="${i}" class="${s.ans[i] !== null ? 'done' : ''} ${s.flag[i] ? 'fl' : ''} ${i === S.qi ? 'cur' : ''}"><b>${i + 1}</b><small>${s.ans[i] !== null ? NUM[s.ans[i]] : '–'}</small></button>`).join('')}</div>
      <p class="legend"><span class="lg done"></span>답함 <span class="lg fl"></span>다시 보기 표시</p>
      <div class="row end"><button class="btn ghost" id="sclose">닫기</button><button class="btn" id="ssub">제출</button></div>`;
    d.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { d.close(); go(+b.dataset.j); });
    $('#sclose').onclick = () => d.close();
    $('#ssub').onclick = () => { d.close(); submitAsk(); };
    d.showModal();
  }
  async function submitAsk() {
    const s = sec(), un = s.ans.filter(a => a === null).length;
    if (await ask(`${s.name} 영역을 제출할까요?${un ? ` 답하지 않은 문항이 ${un}개 있습니다.` : ''} 제출하면 이 영역으로 돌아올 수 없습니다.`, '제출')) finishSection(false);
  }
  async function quit() {
    commitTime(); persist();
    if (S.mode === 'exam') {
      const r = await ask('시험을 잠시 나갈까요? 처음 화면의 "이어서 풀기"로 돌아올 수 있습니다. 실전 시간은 그동안에도 계속 흐릅니다.', '나가기');
      if (r) renderHome();
    } else {
      const r = await ask('연습을 끝낼까요? 지금까지 답한 문항만 채점합니다.', '끝내기', '계속 풀기');
      if (r) finishSection(false, true);
    }
  }

  /* ---------------- 시계 ---------------- */
  function startTick() { stopTick(); tick = setInterval(updClock, 500); updClock(); }
  function stopTick() { if (tick) clearInterval(tick); tick = null; }
  function updClock() {
    const c = $('#clock'); if (!c || !S) return;
    const s = sec();
    if (S.endAt) {
      const left = (S.endAt - Date.now()) / 1000;
      c.textContent = fmt(left); c.classList.toggle('low', left <= 300);
      if (left <= 0) { stopTick(); toast('시간이 끝나 자동으로 제출했습니다.'); finishSection(true); }
    } else {
      const q = s.qs[S.qi], spent = s.times[S.qi] + (s.shown[S.qi] ? 0 : (Date.now() - tStart) / 1000);
      c.textContent = fmt(spent); c.classList.toggle('low', spent > T[q.type].target);
    }
  }

  /* ---------------- 채점 ---------------- */
  function finishSection(auto, partial) {
    stopTick(); commitTime();
    const s = sec();
    S.done.push({ name: s.name, key: s.key });
    if (S.si < S.secs.length - 1 && !partial) { S.si++; S.started = false; S.endAt = null; persist(); renderBetween(); return; }
    // 전체 결과
    let correct = 0, total = 0, time = 0;
    const byType = {};
    const items = [];
    S.secs.forEach((sc, si) => sc.qs.forEach((q, i) => {
      const a = sc.ans[i];
      if (partial && a === null) return;
      const ok = a === q.ans; total++; if (ok) correct++; time += sc.times[i];
      const bt = byType[q.type] || (byType[q.type] = { n: 0, ok: 0, t: 0 });
      bt.n++; if (ok) bt.ok++; bt.t += sc.times[i];
      items.push({ si, i, ok, a });
      if (!ok && S.mode !== 'review' && !store.wrong.some(w => w.q.id === q.id)) store.wrong.push({ q, at: today() });
    }));
    const result = { title: S.title, mode: S.mode, at: today(), correct, total, time, byType,
      secs: S.secs.map(sc => ({ name: sc.name, n: sc.qs.length, ok: sc.qs.filter((q, i) => sc.ans[i] === q.ans).length, time: sc.times.reduce((a, b) => a + b, 0), limit: sc.limit })) };
    if (total) store.history.push({ at: result.at, title: result.title, correct, total, time: Math.round(time) });
    if (store.history.length > 300) store.history = store.history.slice(-300);
    const done = S; store.session = null; S = null; save();
    renderResult(done, result, items);
  }

  function renderResult(sess, r, items) {
    view = 'result';
    app.innerHTML = `
    <header class="top"><h1>${esc(r.title)} 결과</h1><p class="sub">${esc(r.at)}</p></header>
    <section class="card score">
      <p class="big">${r.correct}<span>/${r.total}</span></p>
      <p>정답률 ${r.total ? Math.round(r.correct / r.total * 100) : 0}% · 걸린 시간 ${fmt(r.time)}</p>
      ${sess.mode === 'exam' ? `<ul class="plain">${r.secs.map(s => `<li><b>${s.name}</b> ${s.ok}/${s.n} · ${fmt(s.time)} 사용 (제한 ${s.limit / 60}분)</li>`).join('')}</ul>` : ''}
    </section>
    <section class="card">
      <h2>유형별 결과</h2>
      <div class="tablebox"><table><thead><tr><th>유형</th><th>정답</th><th>문항당 평균</th><th>목표</th></tr></thead><tbody>
      ${Object.entries(r.byType).map(([k, b]) => { const avg = b.t / b.n, over = avg > T[k].target; return `<tr><td>${T[k].name}</td><td>${b.ok}/${b.n}</td><td class="${over ? 'over' : ''}">${Math.round(avg)}초</td><td>${T[k].target}초</td></tr>`; }).join('')}
      </tbody></table></div>
      <p class="muted">문항당 평균이 목표보다 길면 빨간색으로 표시합니다. 목표는 실제 시험의 문항당 평균 시간(수리 90초, 추리 60초)입니다.</p>
    </section>
    <section class="card">
      <h2>문항별 확인</h2>
      <p class="muted">번호를 누르면 문제와 풀이를 볼 수 있습니다. ${sess.mode === 'review' ? '맞힌 문제는 오답 노트에서 빠졌습니다.' : '틀리거나 풀지 않은 문제는 오답 노트에 모였습니다.'}</p>
      ${sess.secs.map((sc, si) => `<h3>${esc(sc.name)}</h3><div class="sheet">${items.filter(it => it.si === si).map(it => `<button data-si="${si}" data-i="${it.i}" class="${it.ok ? 'okc' : 'noc'}"><b>${it.i + 1}</b><small>${it.ok ? '정답' : it.a === null ? '안 풂' : '오답'}</small></button>`).join('')}</div>`).join('')}
    </section>
    <div class="row center"><button class="btn" id="home">처음으로</button></div>`;
    app.querySelectorAll('[data-si]').forEach(b => b.onclick = () => renderOne(sess.secs[+b.dataset.si].qs[+b.dataset.i], sess.secs[+b.dataset.si].ans[+b.dataset.i], () => renderResult(sess, r, items), `${sess.secs[+b.dataset.si].name} ${+b.dataset.i + 1}번`));
    $('#home').onclick = renderHome;
    scrollTo(0, 0);
  }

  function renderOne(q, chosen, back, label) {
    view = 'one';
    const y = scrollY;
    app.innerHTML = `
    <div class="bar"><button class="icon" id="back" aria-label="뒤로">←</button><div class="bar-t"><b>${esc(label)}</b> <span class="tag ${T[q.type].sec}">${T[q.type].name}</span></div><div class="bar-r"></div></div>
    <main class="main">${qHtml(q, chosen, true)}${explHtml(q, chosen)}</main>
    <div class="row center"><button class="btn ghost" id="back2">돌아가기</button></div>`;
    const b = () => { back(); scrollTo(0, y); };
    $('#back').onclick = b; $('#back2').onclick = b;
    scrollTo(0, 0);
  }

  /* ---------------- 오답 노트 목록 ---------------- */
  function renderNote() {
    view = 'note';
    app.innerHTML = `
    <div class="bar"><button class="icon" id="back" aria-label="뒤로">←</button><div class="bar-t"><b>오답 노트</b></div><div class="bar-r">${store.wrong.length}개</div></div>
    <main class="main">
    ${store.wrong.length ? store.wrong.map((w, k) => `<div class="note"><div><span class="tag ${T[w.q.type].sec}">${T[w.q.type].name}</span> <small class="muted">${esc(w.at)}</small></div>
      <p>${w.q.stem.replace(/<[^>]+>/g, '').slice(0, 70)}…</p>
      <div class="row"><button class="btn ghost sm" data-v="${k}">문제와 풀이</button><button class="btn ghost sm" data-d="${k}">노트에서 빼기</button></div></div>`).join('') : '<p class="muted">오답 노트가 비어 있습니다.</p>'}
    </main>`;
    $('#back').onclick = renderHome;
    app.querySelectorAll('[data-v]').forEach(b => b.onclick = () => renderOne(store.wrong[+b.dataset.v].q, null, renderNote, '오답 노트'));
    app.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (await ask('이 문제를 오답 노트에서 뺄까요?', '빼기')) { store.wrong.splice(+b.dataset.d, 1); save(); renderNote(); } });
    scrollTo(0, 0);
  }

  /* ---------------- 백업 ---------------- */
  function renderExport() {
    const data = JSON.stringify({ app: 'gsat-practice', v: 1, at: today(), wrong: store.wrong, history: store.history });
    app.innerHTML = `
    <div class="bar"><button class="icon" id="back" aria-label="뒤로">←</button><div class="bar-t"><b>기록 내보내기</b></div><div class="bar-r"></div></div>
    <main class="main">
      <p>오답 노트 ${store.wrong.length}개와 기록 ${store.history.length}개를 아래 글자로 내보냅니다. 파일로 저장하거나, 복사해서 메모장이나 카카오톡 "나와의 채팅"에 붙여 두세요. 다른 기기에서 "불러오기"에 붙여 넣으면 옮겨집니다.</p>
      <div class="row"><button class="btn" id="dl">파일로 저장</button><button class="btn ghost" id="cp">복사</button></div>
      <textarea id="ta" readonly rows="8">${esc(data)}</textarea>
    </main>`;
    $('#back').onclick = renderHome;
    $('#dl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = `gsat-practice-${today().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(data); toast('복사했습니다.'); } catch (e) { $('#ta').select(); toast('자동 복사가 막혀 있습니다. 선택된 글자를 직접 복사하세요.'); } };
  }
  function renderImport() {
    app.innerHTML = `
    <div class="bar"><button class="icon" id="back" aria-label="뒤로">←</button><div class="bar-t"><b>기록 불러오기</b></div><div class="bar-r"></div></div>
    <main class="main">
      <p>내보낸 파일을 고르거나, 내보낸 글자를 아래 칸에 붙여 넣으세요. 지금 기기에 있는 기록은 지워지지 않고 합쳐집니다.</p>
      <input type="file" id="fi" accept=".json,application/json">
      <textarea id="ta" rows="8" placeholder="내보낸 글자를 여기에 붙여 넣기"></textarea>
      <div class="row"><button class="btn" id="go">불러오기</button></div>
    </main>`;
    $('#back').onclick = renderHome;
    $('#fi').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $('#ta').value = r.result; }; r.readAsText(f); };
    $('#go').onclick = () => {
      let d; try { d = JSON.parse($('#ta').value); } catch (e) { toast('글자 형식이 올바르지 않습니다.'); return; }
      if (!d || d.app !== 'gsat-practice' || !Array.isArray(d.wrong) || !Array.isArray(d.history)) { toast('이 앱에서 내보낸 기록이 아닙니다.'); return; }
      const ids = new Set(store.wrong.map(w => w.q.id)); let nw = 0, nh = 0;
      d.wrong.forEach(w => { if (w && w.q && w.q.id && !ids.has(w.q.id) && T[w.q.type]) { store.wrong.push(w); ids.add(w.q.id); nw++; } });
      const hk = new Set(store.history.map(h => h.at + h.title));
      d.history.forEach(h => { if (h && !hk.has(h.at + h.title)) { store.history.push(h); nh++; } });
      store.history.sort((a, b) => a.at < b.at ? -1 : 1);
      save(); toast(`오답 ${nw}개, 기록 ${nh}개를 불러왔습니다.`); renderHome();
    };
  }

  window.addEventListener('beforeunload', e => { if (S && S.mode === 'exam' && view === 'quiz') { commitTime(); persist(); e.preventDefault(); e.returnValue = ''; } });
  document.addEventListener('visibilitychange', () => { if (S && view === 'quiz') { if (document.hidden) persist(); else tStart = Date.now(); } });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
  renderHome();
}
