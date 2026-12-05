/* 문제 생성기. 각 유형의 make 함수는 문제 객체 하나를 돌려준다.
   문제 객체: {id,type,stem,box,fig,opts[5],ans,why[5],expl,mono}
   보기 순서는 마지막에 섞으므로 풀이 문장(expl)에는 보기 번호를 쓰지 않고, 보기별 설명은 why에 둔다. */
(function (root) {
  'use strict';
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, k) => shuffle(a).slice(0, k);
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const fr = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : `<span class="fr"><span>${n}</span><span>${d}</span></span>`; };
  const fkey = (n, d) => { const g = gcd(n, d) || 1; return (n / g) + '/' + (d / g); };
  const eq = s => `<p class="eq">${s}</p>`;
  const P = s => `<p>${s}</p>`;
  const C2 = n => n * (n - 1) / 2;
  const pct = x => (Math.round(x * 1000) / 10).toFixed(1) + '%';
  let uid = 0;
  const newId = t => t + '-' + Date.now().toString(36) + '-' + (uid++).toString(36) + Math.random().toString(36).slice(2, 6);

  // 받침 유무에 따라 조사 선택 (영문자는 읽는 소리 기준)
  const BATCHIM_LATIN = { L: 1, M: 1, N: 1, R: 1, F: 1 };
  function hasBatchim(w) {
    const c = w.charCodeAt(w.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 !== 0;
    return !!BATCHIM_LATIN[w[w.length - 1].toUpperCase()];
  }
  const josa = (w, a, b) => w + (hasBatchim(w) ? a : b);
  const qj = (w, a, b) => `"${w}"` + (hasBatchim(w) ? a : b);
  const eul = w => josa(w, '을', '를'), numEul = n => n + ([1, 3].includes(n) ? '을' : '를');
  const eun = w => josa(w, '은', '는'), iga = w => josa(w, '이', '가'), wa = w => josa(w, '과', '와');

  // opts: [{h,key,why}] 0번이 정답
  function finish(q, opts) {
    const order = shuffle([0, 1, 2, 3, 4]);
    q.opts = order.map(i => opts[i].h);
    q.why = order.map(i => opts[i].why || '');
    q.ans = order.indexOf(0);
    q.id = newId(q.type);
    return q;
  }
  function fill(correct, cands, need, filler) {
    const seen = new Set([correct.key]), out = [];
    for (const c of cands) { if (out.length >= need) break; if (c && !seen.has(c.key)) { seen.add(c.key); out.push(c); } }
    let g = 0;
    while (out.length < need && g++ < 500) { const c = filler(); if (c && !seen.has(c.key)) { seen.add(c.key); out.push(c); } }
    return out;
  }

  /* ---------------- 응용수리 ---------------- */
  function gProb() {
    const m = rnd(3, 6), w = rnd(2, 4), n = m + w, T = C2(n);
    const allM = C2(m), allW = C2(w), one = m * w, ansN = T - allM;
    const mk = (a, why) => ({ h: fr(a, T), key: fkey(a, T), why });
    const c = mk(ansN, '정답입니다.');
    const d = fill(c, shuffle([
      mk(allM, '2명 모두 남자일 확률입니다. 마지막에 1에서 빼는 단계를 빠뜨리면 이 값이 나옵니다.'),
      mk(one, '남자 1명과 여자 1명이 뽑힐 확률입니다. 2명 모두 여자인 경우를 빠뜨린 값입니다.'),
      mk(allW, '2명 모두 여자일 확률입니다.'),
      mk(T - allW, '적어도 1명이 남자일 확률입니다.')
    ]), 4, () => mk(rnd(1, T - 1), '계산 결과와 맞지 않는 값입니다.'));
    return finish({
      type: 'apply',
      stem: `어느 팀은 남자 ${m}명과 여자 ${w}명, 모두 ${n}명입니다. 이 중에서 대표 2명을 무작위로 뽑을 때, 뽑힌 2명 중 적어도 1명이 여자일 확률은?`,
      expl: P(`<b>1단계: 전체 경우의 수.</b> ${n}명 중 순서 없이 2명을 고르는 경우의 수는 다음과 같습니다.`) +
        eq(`${n} × ${n - 1} ÷ 2 = ${T}가지`) +
        P(`<b>2단계: 반대 경우를 셉니다.</b> "적어도 1명이 여자"의 반대는 "2명 모두 남자"입니다. 남자 ${m}명 중 2명을 고르는 경우의 수는 다음과 같습니다.`) +
        eq(`${m} × ${m - 1} ÷ 2 = ${allM}가지`) +
        P(`따라서 2명 모두 남자일 확률은 ${fr(allM, T)}입니다.`) +
        P('<b>3단계: 전체 확률 1에서 뺍니다.</b>') +
        eq(`1 − ${fr(allM, T)} = ${fr(ansN, T)}`) +
        P('"적어도"가 나오면 반대 경우를 세서 1에서 빼는 방법이 대부분 더 빠릅니다.')
    }, [c, ...d]);
  }

  function gConc() {
    let a, p, q, salt, tot, x, g = 0;
    do {
      a = pick([200, 300, 400, 500, 600]); p = pick([6, 8, 10, 12, 15, 20]); q = pick([4, 5, 6, 8, 10, 12]);
      salt = a * p / 100; tot = salt * 100 / q; x = tot - a;
    } while (g++ < 500 && !(q < p && Number.isInteger(tot) && x > 0 && x % 10 === 0));
    const mk = (v, why) => ({ h: v + 'g', key: String(v), why });
    const c = mk(x, '정답입니다.');
    const d = fill(c, shuffle([
      mk(tot, '물을 넣은 뒤 전체 소금물의 양입니다. 여기서 처음 소금물의 양을 빼야 넣은 물의 양이 됩니다.'),
      x > 20 ? mk(x - 20, '계산 결과보다 20g 적은 값입니다.') : null,
      mk(x + 20, '계산 결과보다 20g 많은 값입니다.'),
      x > 40 ? mk(x - 40, '계산 결과보다 40g 적은 값입니다.') : null,
      mk(x + 40, '계산 결과보다 40g 많은 값입니다.'),
      mk(x * 2, '계산 결과의 두 배입니다.')
    ]), 4, () => mk(x + 10 * rnd(-6, 8), '계산 결과와 맞지 않는 값입니다.'));
    return finish({
      type: 'apply',
      stem: `농도 ${p}%인 소금물 ${a}g에 물을 더 넣어서 농도 ${q}%인 소금물을 만들려고 합니다. 넣어야 하는 물의 양은?`,
      expl: P('<b>1단계: 소금의 양을 구합니다.</b> 농도는 전체 소금물 중 소금이 차지하는 비율입니다.') +
        eq(`소금 = ${a} × ${p} ÷ 100 = ${salt}g`) +
        P(`<b>2단계: 물을 넣은 뒤의 전체 양을 구합니다.</b> 물을 넣어도 소금의 양 ${salt}g은 그대로입니다. 소금 ${salt}g이 전체의 ${q}%가 되는 전체 소금물의 양은 다음과 같습니다.`) +
        eq(`${salt} ÷ ${q} × 100 = ${tot}g`) +
        P('<b>3단계: 처음 양을 뺍니다.</b>') +
        eq(`넣을 물 = ${tot} − ${a} = ${x}g`)
    }, [c, ...d]);
  }

  function gWork() {
    let a, b, t, ans, g = 0;
    do { a = rnd(3, 12); b = rnd(a + 2, 24); t = rnd(1, 4); ans = b - (b * t) / a - t; }
    while (g++ < 2000 && !((b * t) % a === 0 && ans >= 2));
    const tool = pick([['세정 장비', '웨이퍼 한 묶음을 세정하는'], ['검사 장비', '칩 한 묶음을 검사하는'], ['식각 장비', '웨이퍼 한 묶음을 식각하는']]);
    const mk = (v, why) => ({ h: v + '시간', key: String(v), why });
    const c = mk(ans, '정답입니다.');
    const d = fill(c, shuffle([
      mk(b - t, `${tool[0]} A가 함께 한 일을 빼지 않고, ${tool[0]} B 혼자 처음부터 한 것처럼 계산한 값입니다.`),
      mk(ans + 1, '계산 결과보다 1시간 많습니다.'), ans > 1 ? mk(ans - 1, '계산 결과보다 1시간 적습니다.') : null,
      mk(ans + 2, '계산 결과보다 2시간 많습니다.'), ans > 2 ? mk(ans - 2, '계산 결과보다 2시간 적습니다.') : null
    ]), 4, () => mk(ans + rnd(-3, 5), '계산 결과와 맞지 않는 값입니다.'));
    const L = a * b, done = t * (a + b), rem = L - done;
    return finish({
      type: 'apply',
      stem: `${tool[0]} A는 ${tool[1]} 일을 혼자 하면 ${a}시간, ${tool[0]} B는 혼자 하면 ${b}시간이 걸립니다. 두 장비가 함께 ${t}시간 동안 일하다가 ${tool[0]} A가 고장 나서, 나머지는 ${tool[0]} B 혼자 했습니다. ${tool[0]} B가 혼자 일한 시간은?`,
      expl: P(`<b>1단계: 한 시간에 하는 일의 양.</b> 전체 일의 양을 1로 둡니다. ${tool[0]} A는 한 시간에 ${fr(1, a)}, ${tool[0]} B는 한 시간에 ${fr(1, b)}을 합니다.`) +
        P('<b>2단계: 함께 일한 양.</b> 두 장비가 함께 한 시간에 하는 일의 양과, 함께 일한 시간 동안 한 일의 양은 다음과 같습니다.') +
        eq(`${fr(1, a)} + ${fr(1, b)} = ${fr(a + b, L)}`) +
        eq(`${fr(a + b, L)} × ${t} = ${fr(done, L)}`) +
        P(`<b>3단계: 남은 일을 ${tool[0]} B 혼자 하는 시간.</b> 남은 일의 양은 1 − ${fr(done, L)} = ${fr(rem, L)}입니다.`) +
        eq(`${fr(rem, L)} ÷ ${fr(1, b)} = ${ans}시간`) +
        P('일률 문제는 전체 일을 1로 두고 "한 시간에 하는 양"으로 바꾸는 것이 기본입니다.')
    }, [c, ...d]);
  }

  function gSpeed() {
    const [v1, v2] = pick([[60, 40], [40, 60], [30, 20], [20, 30], [12, 6], [6, 12], [15, 10], [10, 15], [90, 60], [60, 90], [45, 30], [30, 45], [36, 18], [80, 120], [120, 80], [70, 30], [30, 70]]);
    const lcm = v1 * v2 / gcd(v1, v2), t1 = lcm / v1, t2 = lcm / v2, avg = 2 * lcm / (t1 + t2), simple = (v1 + v2) / 2;
    const mk = (v, why) => ({ h: '시속 ' + v + 'km', key: String(v), why });
    const c = mk(avg, '정답입니다.');
    const d = fill(c, shuffle([
      mk(simple, '갈 때와 올 때 속력을 단순히 평균한 값입니다. 느린 속력으로 달린 시간이 더 길기 때문에 실제 평균 속력은 이보다 느립니다.'),
      mk(avg + 2, '계산 결과보다 2km 빠릅니다.'), mk(avg - 2, '계산 결과보다 2km 느립니다.'),
      mk(avg + 4, '계산 결과보다 4km 빠릅니다.'), mk(Math.min(v1, v2), '느린 쪽 속력입니다.')
    ]), 4, () => mk(avg + rnd(-6, 6), '계산 결과와 맞지 않는 값입니다.'));
    return finish({
      type: 'apply',
      stem: `자동차 한 대가 P 지점에서 Q 지점까지 시속 ${v1}km로 가고, 같은 길로 Q 지점에서 P 지점까지 시속 ${v2}km로 돌아왔습니다. 왕복 전체의 평균 속력은?`,
      expl: P(`<b>1단계: 거리를 편한 값으로 둡니다.</b> 평균 속력은 거리와 상관없이 같으므로, 두 속력으로 모두 나누어떨어지는 ${lcm}km를 편도 거리로 둡니다.`) +
        eq(`갈 때 걸린 시간 = ${lcm} ÷ ${v1} = ${t1}시간`) + eq(`올 때 걸린 시간 = ${lcm} ÷ ${v2} = ${t2}시간`) +
        P('<b>2단계: 평균 속력 = 전체 거리 ÷ 전체 시간.</b>') +
        eq(`(${lcm} × 2) ÷ (${t1} + ${t2}) = ${avg}`) +
        P(`두 속력의 단순 평균 시속 ${simple}km는 함정입니다. 평균 속력은 시간을 기준으로 계산해야 합니다.`)
    }, [c, ...d]);
  }

  /* ---------------- 자료해석 ---------------- */
  function gData() {
    for (let tries = 0; tries < 200; tries++) {
      const nr = pick([2, 2, 3]);
      const names = sample(['D램', '낸드', '파운드리', '시스템LSI', '디스플레이'], nr);
      const Y = [2022, 2023, 2024, 2025];
      const V = names.map(() => { let v = rnd(20, 70); return Y.map((_, i) => i === 0 ? v : (v = Math.max(8, Math.round(v * (1 + rnd(-35, 45) / 100))))); });
      const tot = Y.map((_, i) => V.reduce((s, r) => s + r[i], 0));
      const S = [];
      // 증감률 기준
      names.forEach((nm, r) => {
        for (let i = 1; i < 4; i++) {
          const v0 = V[r][i - 1], v1 = V[r][i]; if (v0 === v1) continue;
          const dir = v1 > v0 ? '증가' : '감소', dd = Math.abs(v1 - v0), rate = dd / v0 * 100;
          const Ts = []; for (let T = 5; T <= 200; T += 5) if (Math.abs(T - rate) >= 1.5 && Math.abs(T - rate) <= 12) Ts.push(T);
          if (!Ts.length) continue;
          const T = pick(Ts), truth = rate >= T;
          S.push({ kind: 'chg', text: `${Y[i]}년 ${nm} 매출은 전년보다 ${T}% 이상 ${dir}했다.`, truth,
            why: `${nm} 매출은 ${Y[i - 1]}년 ${v0}조 원에서 ${Y[i]}년 ${v1}조 원으로 ${dd}조 원 ${dir}했습니다. ${dir}율은 ${dd} ÷ ${v0} × 100 ≈ ${rate.toFixed(1)}%이고, 이 값은 ${T}%${truth ? '보다 크므로 옳습니다.' : '보다 작으므로 틀립니다.'}` });
        }
      });
      // 비중 비교
      names.forEach((nm, r) => {
        for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
          const si = V[r][i] / tot[i], sj = V[r][j] / tot[j]; if (Math.abs(si - sj) < 0.006) continue;
          const truth = sj > si;
          S.push({ kind: 'share', text: `전체 매출에서 ${nm} 매출이 차지하는 비중은 ${Y[j]}년이 ${Y[i]}년보다 크다.`, truth,
            why: `${nm} 비중은 ${Y[i]}년 ${V[r][i]} ÷ ${tot[i]} ≈ ${pct(si)}, ${Y[j]}년 ${V[r][j]} ÷ ${tot[j]} ≈ ${pct(sj)}입니다. ${Y[j]}년 비중이 ${truth ? '더 크므로 옳습니다.' : '더 작으므로 틀립니다.'}` });
        }
      });
      // 증가율 비교
      for (let r1 = 0; r1 < nr; r1++) for (let r2 = 0; r2 < nr; r2++) {
        if (r1 === r2) continue;
        for (let i = 1; i < 4; i++) {
          const a0 = V[r1][i - 1], a1 = V[r1][i], b0 = V[r2][i - 1], b1 = V[r2][i];
          if (!(a1 > a0 && b1 > b0)) continue;
          const lhs = (a1 - a0) * b0, rhs = (b1 - b0) * a0;
          const g1 = (a1 - a0) / a0 * 100, g2 = (b1 - b0) / b0 * 100;
          if (lhs !== rhs && Math.abs(g1 - g2) < 1.5) continue;
          const truth = lhs > rhs;
          S.push({ kind: 'grow', text: `${Y[i]}년 매출의 전년 대비 증가율은 ${iga(names[r1])} ${names[r2]}보다 크다.`, truth,
            why: `증가율은 ${names[r1]} (${a1} − ${a0}) ÷ ${a0} ≈ ${g1.toFixed(1)}%, ${names[r2]} (${b1} − ${b0}) ÷ ${b0} ≈ ${g2.toFixed(1)}%입니다. ` +
              (lhs === rhs ? '두 증가율이 같으므로 "더 크다"는 틀립니다. 늘어난 금액만 보고 판단하게 만드는 함정입니다.' : truth ? `${names[r1]} 증가율이 더 크므로 옳습니다.` : `${names[r1]} 증가율이 더 작으므로 틀립니다.`) });
        }
      }
      // 합계 배수
      for (let r1 = 0; r1 < nr; r1++) for (let r2 = 0; r2 < nr; r2++) {
        if (r1 === r2) continue;
        const s1 = V[r1].reduce((a, b) => a + b, 0), s2 = V[r2].reduce((a, b) => a + b, 0), ratio = s1 / s2;
        if (ratio < 1.25) continue;
        const ks = [1.5, 2, 2.5, 3, 3.5, 4].filter(k => Math.abs(k - ratio) >= 0.06 && Math.abs(k - ratio) <= 0.7);
        if (!ks.length) continue;
        const k = pick(ks), truth = s1 >= k * s2;
        S.push({ kind: 'sum', text: `2022~2025년 ${names[r1]} 매출의 합은 같은 기간 ${names[r2]} 매출 합의 ${k}배 이상이다.`, truth,
          why: `${names[r1]} 합은 ${V[r1].join(' + ')} = ${s1}조 원, ${names[r2]} 합은 ${V[r2].join(' + ')} = ${s2}조 원입니다. ${names[r2]} 합의 ${k}배는 ${s2} × ${k} = ${+(s2 * k).toFixed(1)}이고, ${s1}은 이보다 ${truth ? '크거나 같으므로 옳습니다.' : '작으므로 틀립니다.'}` });
      }
      // 절반 비교
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        if (i === j) continue;
        const r = tot[j] / tot[i]; if (r < 1.6 || r > 2.5 || tot[i] * 2 === tot[j]) continue;
        const truth = tot[i] * 2 < tot[j];
        S.push({ kind: 'half', text: `${Y[i]}년 전체 매출은 ${Y[j]}년 전체 매출의 절반에 못 미친다.`, truth,
          why: `${Y[i]}년 전체 매출은 ${tot[i]}조 원, ${Y[j]}년 전체 매출은 ${tot[j]}조 원이고, ${tot[j]}의 절반은 ${tot[j] / 2}입니다. ${tot[i]}은 이보다 ${truth ? '작으므로 옳습니다.' : '크므로 틀립니다.'}` });
      }
      // 최댓값 연도
      names.forEach((nm, r) => {
        const mx = Math.max(...V[r]); if (V[r].filter(v => v === mx).length > 1) return;
        const yi = rnd(0, 3), truth = V[r][yi] === mx, real = Y[V[r].indexOf(mx)];
        S.push({ kind: 'max', text: `${nm} 매출이 가장 많았던 해는 ${Y[yi]}년이다.`, truth,
          why: `${nm} 매출이 가장 많았던 해는 ${mx}조 원인 ${real}년이므로 ${truth ? '옳습니다.' : '틀립니다.'}` });
      });

      const ask = Math.random() < 0.6 ? 'yes' : 'no';
      const T = shuffle(S.filter(s => s.truth)), F = shuffle(S.filter(s => !s.truth));
      const right = ask === 'yes' ? T : F, wrong = ask === 'yes' ? F : T;
      if (right.length < 1 || wrong.length < 4) continue;
      const c = right[0], used = {}; used[c.kind] = 1;
      const ds = [];
      for (const s of wrong) { if (ds.length >= 4) break; if ((used[s.kind] || 0) >= 2) continue; used[s.kind] = (used[s.kind] || 0) + 1; ds.push(s); }
      for (const s of wrong) { if (ds.length >= 4) break; if (!ds.includes(s)) ds.push(s); }
      if (ds.length < 4) continue;
      const tbl = `<div class="tablebox"><table><thead><tr><th>구분</th>${Y.map(y => `<th>${y}년</th>`).join('')}</tr></thead><tbody>${names.map((nm, r) => `<tr><td>${nm}</td>${V[r].map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="tcap">단위: 조 원 · 가상의 수치입니다.</p>`;
      const mk = s => ({ h: s.text, key: s.text, why: s.why });
      return finish({
        type: 'data',
        stem: `다음은 어느 반도체 회사의 사업별 연간 매출입니다. 이 자료에 대한 설명으로 ${ask === 'yes' ? '옳은' : '옳지 않은'} 것은?`,
        fig: tbl,
        expl: P(`보기마다 표의 숫자로 직접 확인합니다. 아래 보기별 설명에 계산 과정이 있습니다. 실제 시험에서는 계산이 가장 짧은 보기(최댓값 확인, 절반 비교 등)부터 확인하면 시간을 아낄 수 있습니다.`)
      }, [mk(c), ...ds.map(mk)]);
    }
    return gData();
  }

  /* ---------------- 명제 ---------------- */
  const ATTR = [
    { k: '실습', a: '공정 실습을 한', na: '공정 실습을 하지 않은', v: '공정 실습을 했다', nv: '공정 실습을 하지 않았다' },
    { k: '클린룸', a: '클린룸에 들어간', na: '클린룸에 들어가지 않은', v: '클린룸에 들어갔다', nv: '클린룸에 들어가지 않았다' },
    { k: '방진복', a: '방진복을 입은', na: '방진복을 입지 않은', v: '방진복을 입었다', nv: '방진복을 입지 않았다' },
    { k: '안전교육', a: '안전 교육을 받은', na: '안전 교육을 받지 않은', v: '안전 교육을 받았다', nv: '안전 교육을 받지 않았다' },
    { k: '보고서', a: '보고서를 제출한', na: '보고서를 제출하지 않은', v: '보고서를 제출했다', nv: '보고서를 제출하지 않았다' },
    { k: '장비교육', a: '장비 교육을 이수한', na: '장비 교육을 이수하지 않은', v: '장비 교육을 이수했다', nv: '장비 교육을 이수하지 않았다' },
    { k: '출입증', a: '출입증을 발급받은', na: '출입증을 발급받지 않은', v: '출입증을 발급받았다', nv: '출입증을 발급받지 않았다' },
    { k: '실험노트', a: '실험 노트를 작성한', na: '실험 노트를 작성하지 않은', v: '실험 노트를 작성했다', nv: '실험 노트를 작성하지 않았다' },
    { k: '설문', a: '설문에 응답한', na: '설문에 응답하지 않은', v: '설문에 응답했다', nv: '설문에 응답하지 않았다' },
    { k: '오전세션', a: '오전 세션에 참석한', na: '오전 세션에 참석하지 않은', v: '오전 세션에 참석했다', nv: '오전 세션에 참석하지 않았다' }
  ];
  const sAll = (X, Y, nx, ny) => `${nx ? X.na : X.a} 사람은 모두 ${ny ? Y.nv : Y.v}.`;
  const sSome = (X, Y, nx, ny) => `${nx ? X.na : X.a} 사람 중 일부는 ${ny ? Y.nv : Y.v}.`;
  const ar = (X, Y, nx, ny) => `${nx ? '~' : ''}${X.k} → ${ny ? '~' : ''}${Y.k}`;
  const RULE = '"A이면 B"가 참이어도 역("B이면 A")과 이("A가 아니면 B가 아니다")는 참이라고 보장할 수 없고, 대우("B가 아니면 A가 아니다")만 항상 참입니다.';

  function gProp() {
    const [A, B, C] = sample(ATTR, 3);
    const v = rnd(1, 3);
    const mk = (h, why) => ({ h, key: h, why });
    if (v === 1) {
      const c = Math.random() < 0.5 ? mk(sAll(A, C), `"${ar(A, C)}"로 두 전제를 이은 결론입니다.`) : mk(sAll(C, A, 1, 1), `"${ar(A, C)}"의 대우 "${ar(C, A, 1, 1)}"입니다. 대우는 항상 참입니다.`);
      const ds = sample([
        mk(sAll(C, A), `${qj(ar(C, A), '은', '는')} 결론 "${ar(A, C)}"의 역이므로 보장되지 않습니다.`),
        mk(sAll(A, C, 1, 1), `${qj(ar(A, C, 1, 1), '은', '는')} 결론 "${ar(A, C)}"의 이이므로 보장되지 않습니다.`),
        mk(sAll(B, C, 1, 1), `${qj(ar(B, C, 1, 1), '은', '는')} 전제 2의 이이므로 보장되지 않습니다.`),
        mk(sAll(B, A), `${qj(ar(B, A), '은', '는')} 전제 1의 역이므로 보장되지 않습니다.`),
        mk(sSome(C, A, 1, 0), `대우에 따르면 "${sAll(C, A, 1, 1)}" 따라서 이 문장은 항상 거짓입니다.`),
        mk(sAll(C, B), `${qj(ar(C, B), '은', '는')} 전제 2의 역이므로 보장되지 않습니다.`)
      ], 4);
      return finish({
        type: 'prop', stem: '다음 두 전제가 참일 때, 항상 참인 결론은?',
        box: P(`전제 1: ${sAll(A, B)}`) + P(`전제 2: ${sAll(B, C)}`),
        expl: P('<b>1단계: 전제를 화살표로 바꿉니다.</b> "A인 사람은 모두 B"는 "A → B"로 씁니다. 물결(~)은 "아니다"라는 뜻입니다.') +
          eq(`${ar(A, B)} &nbsp;&nbsp; ${ar(B, C)}`) +
          P(`<b>2단계: 화살표를 잇습니다.</b> 전제 1의 끝(${B.k})과 전제 2의 시작(${B.k})이 같으므로 이을 수 있습니다.`) +
          eq(`${A.k} → ${B.k} → ${C.k}, 즉 ${ar(A, C)}`) +
          P(`이 결론의 대우 "${ar(C, A, 1, 1)}"도 항상 참입니다.`) + P(`<b>3단계: 보기 확인.</b> ${RULE}`)
      }, [c, ...ds]);
    }
    if (v === 2) {
      const c = Math.random() < 0.5 ? mk(sAll(B, C), `${qj(ar(B, C), '이', '가')} 있으면 "${A.k} → ${B.k} → ${C.k}"로 이어져 결론이 나옵니다.`) : mk(sAll(C, B, 1, 1), `"${ar(C, B, 1, 1)}"의 대우는 "${ar(B, C)}"이므로, "${A.k} → ${B.k} → ${C.k}"로 이어져 결론이 나옵니다.`);
      const ds = sample([
        mk(sAll(C, B), `${qj(ar(C, B), '은', '는')} "${ar(B, C)}"의 역이라 화살표가 이어지지 않습니다.`),
        mk(sAll(B, C, 1, 1), `${qj(ar(B, C, 1, 1), '은', '는')} ${qj(ar(C, B), '과', '와')} 같은 뜻(대우)이라 화살표가 이어지지 않습니다.`),
        mk(sAll(C, A), `${qj(ar(C, A), '은', '는')} 결론의 역입니다. 이 전제로는 결론이 나오지 않습니다.`),
        mk(sAll(B, A), `${qj(ar(B, A), '은', '는')} 전제 1의 역이라 ${C.k}에 대한 정보를 주지 않습니다.`),
        mk(sAll(A, C, 1, 1), `${qj(ar(A, C, 1, 1), '은', '는')} 결론의 이이므로 결론을 보장하지 않습니다.`)
      ], 4);
      return finish({
        type: 'prop', stem: '다음 결론이 반드시 참이 되게 하는 전제 2로 알맞은 것은?',
        box: P(`전제 1: ${sAll(A, B)}`) + P('전제 2: (&nbsp;&nbsp;&nbsp;&nbsp;)') + P(`결론: ${sAll(A, C)}`),
        expl: P('<b>1단계: 화살표로 바꿉니다.</b>') + eq(`전제 1: ${ar(A, B)} &nbsp;&nbsp; 결론: ${ar(A, C)}`) +
          P(`<b>2단계: 빈 고리를 찾습니다.</b> "${A.k} → ${B.k}"에서 "${A.k} → ${C.k}"로 가려면 "${B.k} → ${C.k}"가 필요합니다.`) +
          eq(`${A.k} → ${B.k} → ${C.k}`) +
          P(`"${ar(B, C)}" 또는 그 대우 ${qj(ar(C, B, 1, 1), '이', '가')} 들어가면 됩니다. ${RULE}`)
      }, [c, ...ds]);
    }
    const hap = v => v.replace(/다$/, '습니다');
    const cw = `${A.a} 사람 중 ${B.a} 사람(전제 1)은 전제 2에 따라 모두 ${hap(C.v)} 따라서 항상 참입니다.`;
    const c = Math.random() < 0.5 ? mk(sSome(A, C), cw) : mk(sSome(C, A), cw);
    const ds = sample([
      mk(sAll(A, C), `전제 1은 ${A.a} 사람 중 "일부"에 대해서만 말하므로, ${A.a} 사람 전체에 대해서는 알 수 없습니다.`),
      mk(sAll(C, A), `${C.a} 사람이 모두 ${A.a} 사람이라는 정보는 전제에 없습니다.`),
      mk(sSome(A, C, 0, 1), `${A.a} 사람이 전부 ${C.v.replace(/다$/, '을')} 수도 있으므로 보장되지 않습니다.`),
      mk(sSome(C, B, 1, 0), `전제 2의 대우에 따르면 "${sAll(C, B, 1, 1)}" 따라서 이 문장은 항상 거짓입니다.`),
      mk(sAll(B, A), `${B.a} 사람이 모두 ${A.a} 사람이라는 정보는 전제에 없습니다.`)
    ], 4);
    return finish({
      type: 'prop', stem: '다음 두 전제가 참일 때, 항상 참인 결론은?',
      box: P(`전제 1: ${sSome(A, B)}`) + P(`전제 2: ${sAll(B, C)}`),
      expl: P(`<b>1단계: 겹치는 사람을 찾습니다.</b> 전제 1에 따라 ${A.a} 사람 중에는 ${B.a} 사람이 적어도 한 명 있습니다.`) +
        P(`<b>2단계: 그 사람에게 전제 2를 적용합니다.</b> 전제 2에 따라 ${B.a} 사람은 모두 ${hap(C.v)} 그러므로 ${A.a} 사람 중 적어도 한 명은 ${hap(C.v)}`) +
        eq(`${A.k} 중 일부 = ${B.k} → ${C.k}`) +
        P('"일부"가 들어간 전제가 있으면 결론에도 "일부"만 남는다는 점에 주의합니다. "모두"로 바꾼 결론은 보장되지 않습니다.')
    }, [c, ...ds]);
  }

  /* ---------------- 조건추리 ---------------- */
  const ORD = ['첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째', '여섯 번째'];
  function perms(arr) { if (arr.length <= 1) return [arr]; const out = []; arr.forEach((x, i) => perms(arr.slice(0, i).concat(arr.slice(i + 1))).forEach(p => out.push([x, ...p]))); return out; }
  function gCond() {
    for (let tries = 0; tries < 300; tries++) {
      const N = pick([5, 5, 6]), L = 'ABCDEF'.slice(0, N).split('');
      const ALL = perms(L), hid = pick(ALL);
      const pos = (o, x) => o.indexOf(x) + 1;
      const randCond = () => {
        const [x, y] = sample(L, 2), t = pick(['fix', 'nfix', 'before', 'before', 'after', 'after', 'nadj', 'gap']);
        const px = pos(hid, x), py = pos(hid, y);
        if (t === 'fix') return { k: 'fix', text: `${eun(x)} ${ORD[px - 1]}로 발표한다.`, f: o => pos(o, x) === px };
        if (t === 'nfix') { const k = pick(L.map((_, i) => i + 1).filter(i => i !== px)); return { k: 'nfix', text: `${eun(x)} ${k === N ? '마지막으' : ORD[k - 1]}로 발표하지 않는다.`, f: o => pos(o, x) !== k }; }
        if (t === 'before') { const [a, b] = px < py ? [x, y] : [y, x]; return { k: 'before', text: `${eun(a)} ${b}보다 먼저 발표한다.`, f: o => pos(o, a) < pos(o, b) }; }
        if (t === 'after') { if (Math.abs(px - py) !== 1) return null; const [a, b] = px < py ? [x, y] : [y, x]; return { k: 'after', text: `${eun(b)} ${a} 바로 다음에 발표한다.`, f: o => pos(o, b) === pos(o, a) + 1 }; }
        if (t === 'nadj') { if (Math.abs(px - py) === 1) return null; return { k: 'nadj', text: `${wa(x)} ${eun(y)} 연달아 발표하지 않는다.`, f: o => Math.abs(pos(o, x) - pos(o, y)) !== 1 }; }
        const g = Math.abs(px - py) - 1; if (g < 1) return null;
        return { k: 'gap', text: `${wa(x)} ${y} 사이에 ${g}명이 발표한다.`, f: o => Math.abs(pos(o, x) - pos(o, y)) - 1 === g };
      };
      const conds = []; let sols = ALL, fixN = 0;
      for (let g = 0; g < 80 && sols.length > 2; g++) {
        const c = randCond(); if (!c || conds.some(d => d.text === c.text)) continue;
        if (c.k === 'fix' && fixN >= 1) continue;
        const ns = sols.filter(c.f); if (ns.length === sols.length || ns.length === 0) continue;
        conds.push(c); sols = ns; if (c.k === 'fix') fixN++;
      }
      if (sols.length > 2 || conds.length < 3 || conds.length > N) continue;
      // 보기 후보
      const cands = [];
      for (const x of L) for (let k = 1; k <= N; k++) cands.push({ text: `${eun(x)} ${ORD[k - 1]}로 발표한다.`, f: o => pos(o, x) === k });
      for (const x of L) for (const y of L) {
        if (x === y) continue;
        cands.push({ text: `${eun(x)} ${y}보다 먼저 발표한다.`, f: o => pos(o, x) < pos(o, y) });
        cands.push({ text: `${eun(y)} ${x} 바로 다음에 발표한다.`, f: o => pos(o, y) === pos(o, x) + 1 });
        if (x < y) {
          cands.push({ text: `${wa(x)} ${eun(y)} 연달아 발표한다.`, f: o => Math.abs(pos(o, x) - pos(o, y)) === 1 });
          for (let g = 1; g <= N - 2; g++) cands.push({ text: `${wa(x)} ${y} 사이에 ${g}명이 발표한다.`, f: o => Math.abs(pos(o, x) - pos(o, y)) - 1 === g });
        }
      }
      const condTexts = new Set(conds.map(c => c.text));
      const trivial = s => conds.some(c => ALL.filter(c.f).every(s.f));
      cands.forEach(s => { const r = sols.map(s.f); s.all = r.every(Boolean); s.none = r.every(v => !v); s.r = r; });
      const ask = Math.random() < 0.7 ? 'true' : 'false';
      const good = shuffle(cands.filter(s => !condTexts.has(s.text) && (ask === 'true' ? s.all && !trivial(s) : s.none)));
      const bad = shuffle(cands.filter(s => !condTexts.has(s.text) && (ask === 'true' ? !s.all : !s.none)));
      if (!good.length || bad.length < 4) continue;
      const nv = shuffle(bad.filter(s => ask === 'true' ? s.none : s.all)), sm = shuffle(bad.filter(s => !s.all && !s.none));
      const ds = [...sm.slice(0, 2), ...nv.slice(0, 2)]; for (const s of bad) { if (ds.length >= 4) break; if (!ds.includes(s)) ds.push(s); }
      if (ds.length < 4) continue;
      const solStr = sols.map(o => o.join(' → '));
      const caseName = i => sols.length > 1 ? `경우 ${i + 1}` : '이 순서';
      const why = s => {
        if (s.all) return sols.length > 1 ? '가능한 모든 경우에서 참입니다.' : '조건을 만족하는 순서에서 참입니다.';
        if (s.none) return sols.length > 1 ? '가능한 어느 경우에서도 참이 아닙니다.' : '조건을 만족하는 순서에서 거짓입니다.';
        const t = s.r.indexOf(true), f = s.r.indexOf(false);
        return `${caseName(t)}에서는 참이지만 ${caseName(f)}에서는 거짓이므로, ${ask === 'true' ? '항상 참이라고 할 수 없습니다' : '항상 거짓이라고 할 수 없습니다'}.`;
      };
      const mk = s => ({ h: s.text, key: s.text, why: why(s) });
      return finish({
        type: 'cond',
        stem: `${L.join(', ')} ${N}명이 한 명씩 차례로 발표합니다. 다음 조건을 모두 만족할 때, 항상 ${ask === 'true' ? '참' : '거짓'}인 것은?`,
        box: shuffle(conds).map((c, i) => P(`조건 ${i + 1}: ${c.text}`)).join(''),
        expl: P('<b>푸는 순서.</b> 자리가 정해진 조건(몇 번째)을 먼저 놓고, 붙어 다니는 조건(바로 다음)과 사이 인원 조건으로 가능한 자리를 나눈 뒤, 나머지 조건(먼저, 연달아 아님)으로 경우를 지웁니다.') +
          P(`조건을 모두 만족하는 발표 순서는 다음 ${sols.length}가지${sols.length > 1 ? '입니다.' : '뿐입니다.'}`) +
          solStr.map((s, i) => eq(`${sols.length > 1 ? `경우 ${i + 1}: ` : ''}${s}`)).join('') +
          P(sols.length > 1 ? `경우가 두 가지 남으면, 보기가 두 경우 모두에서 ${ask === 'true' ? '참' : '거짓'}인지 확인해야 합니다.` : '경우가 하나로 정해지면, 그 순서에 보기를 하나씩 대입하면 됩니다.')
      }, [mk(good[0]), ...ds.map(mk)]);
    }
    return gCond();
  }

  /* ---------------- 도형추리 ---------------- */
  const GLYPH = [
    '<polygon points="10,10 40,10 10,40"/><circle cx="60" cy="25" r="7"/>',
    '<polygon points="10,10 40,10 10,40"/><circle cx="25" cy="60" r="7"/>',
    '<polygon points="10,10 40,10 10,40"/><rect x="52" y="18" width="14" height="14"/>',
    '<polygon points="10,10 40,10 10,40"/><circle cx="62" cy="42" r="7"/>'
  ];
  const TURN = { 0: '회전하지 않습니다', 90: '시계 방향으로 90° 회전합니다', 180: '180° 회전합니다', 270: '반시계 방향으로 90° 회전합니다' };
  const TURN2 = { 90: '시계 방향으로 90°', 180: '180°', 270: '반시계 방향으로 90°' };
  function cellSvg(gl, ang, mir, x, y) {
    const tr = (mir ? 'translate(80,0) scale(-1,1) ' : '') + `rotate(${ang} 40 40)`;
    return `<g transform="translate(${x},${y})"><rect class="cell" width="80" height="80" rx="4"/><g class="shp" transform="${tr}">${gl}</g></g>`;
  }
  function gShape() {
    const gl = pick(GLYPH), base = pick([0, 90, 180, 270]), s = pick([90, 180, 270]), t = pick([0, 90, 180, 270]);
    const ang = (r, c) => (base + r * t + c * s) % 360;
    let grid = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      if (r === 2 && c === 2) grid += `<g transform="translate(188,188)"><rect class="cell" width="80" height="80" rx="4"/><text class="qm" x="40" y="52" text-anchor="middle">?</text></g>`;
      else grid += cellSvg(gl, ang(r, c), false, 8 + c * 90, 8 + r * 90);
    }
    const ans = ang(2, 2);
    const fig = `<div class="fig"><svg viewBox="0 0 276 276" style="width:100%;max-width:260px" role="img" aria-label="3×3 도형 격자">${grid}</svg></div>`;
    const optSvg = (a, m) => `<svg viewBox="0 0 96 96" class="optfig">${cellSvg(gl, a, m, 8, 8)}</svg>`;
    const c = { h: optSvg(ans, false), key: 'r' + ans, why: '정답입니다.' };
    const ds = [90, 180, 270].map(d => ({ h: optSvg((ans + d) % 360, false), key: 'r' + ((ans + d) % 360), why: `정답 도형을 ${TURN2[d]} 더 돌린 모양입니다.` }));
    ds.push({ h: optSvg(ans, true), key: 'm' + ans, why: '정답 도형을 좌우로 뒤집은 모양입니다. 뒤집은 도형은 어떻게 돌려도 정답 도형과 같아지지 않습니다. 삼각형과 다른 도형의 위치 관계를 함께 확인해야 구별할 수 있습니다.' });
    return finish({
      type: 'shape', stem: '3×3 칸의 도형은 일정한 규칙으로 변합니다. 물음표 칸에 들어갈 도형으로 알맞은 것은?', fig,
      expl: P(`<b>1단계: 가로 규칙.</b> 각 줄에서 도형이 한 칸 오른쪽으로 갈 때마다 ${TURN[s]}. 삼각형이 어느 모서리에 있는지와, 다른 도형이 삼각형의 어느 쪽에 있는지를 함께 따라가면 회전 방향을 알 수 있습니다.`) +
        P(`<b>2단계: 세로 규칙.</b> 각 줄의 첫 칸은 위 줄의 첫 칸에서 ${t === 0 ? '변하지 않습니다' : TURN2[t] + ' 회전한 모양입니다'}.`) +
        P(`<b>3단계: 물음표 칸.</b> 셋째 줄 가운데 칸에서 ${TURN2[s]} 더 돌린 도형이 답입니다.`) +
        P('도형추리에서는 회전과 좌우 뒤집기를 구별하게 만드는 보기가 자주 나옵니다.')
    }, [c, ...ds]);
  }

  /* ---------------- 도식추리 ---------------- */
  const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const sh = (s, k, mask) => [...s].map((c, i) => (!mask || mask[i]) ? AB[(AB.indexOf(c) + k + 26) % 26] : c).join('');
  const DR = [
    { id: 'p1', fam: 'sh', d: '각 글자를 알파벳 순서에서 바로 다음 글자로 바꿉니다', f: s => sh(s, 1), g: s => sh(s, -1) },
    { id: 'm1', fam: 'sh', d: '각 글자를 알파벳 순서에서 바로 앞 글자로 바꿉니다', f: s => sh(s, -1), g: s => sh(s, 1) },
    { id: 'p2', fam: 'sh', d: '각 글자를 알파벳 순서에서 두 칸 뒤 글자로 바꿉니다', f: s => sh(s, 2), g: s => sh(s, -2) },
    { id: 'o1', fam: 'part', d: '첫째와 셋째 글자만 알파벳 순서에서 다음 글자로 바꿉니다', f: s => sh(s, 1, [1, 0, 1, 0]), g: s => sh(s, -1, [1, 0, 1, 0]) },
    { id: 'e1', fam: 'part', d: '둘째와 넷째 글자만 알파벳 순서에서 앞 글자로 바꿉니다', f: s => sh(s, -1, [0, 1, 0, 1]), g: s => sh(s, 1, [0, 1, 0, 1]) },
    { id: 'rl', fam: 'rot', d: '첫째 글자를 맨 뒤로 보냅니다', f: s => s.slice(1) + s[0], g: s => s[3] + s.slice(0, 3) },
    { id: 'rr', fam: 'rot', d: '마지막 글자를 맨 앞으로 보냅니다', f: s => s[3] + s.slice(0, 3), g: s => s.slice(1) + s[0] },
    { id: 'w14', fam: 'perm', d: '첫째 글자와 넷째 글자의 자리를 바꿉니다', f: s => s[3] + s[1] + s[2] + s[0], g: s => s[3] + s[1] + s[2] + s[0] },
    { id: 'w23', fam: 'perm', d: '둘째 글자와 셋째 글자의 자리를 바꿉니다', f: s => s[0] + s[2] + s[1] + s[3], g: s => s[0] + s[2] + s[1] + s[3] },
    { id: 'pr', fam: 'perm', d: '첫째·둘째 글자끼리, 셋째·넷째 글자끼리 자리를 바꿉니다', f: s => s[1] + s[0] + s[3] + s[2], g: s => s[1] + s[0] + s[3] + s[2] },
    { id: 'rv', fam: 'perm', d: '글자 순서를 거꾸로 뒤집습니다', f: s => [...s].reverse().join(''), g: s => [...s].reverse().join('') }
  ];
  const randWord = (lo, hi) => sample(AB.slice(AB.indexOf(lo), AB.indexOf(hi) + 1).split(''), 4).join('');
  function gDiag() {
    for (let tries = 0; tries < 400; tries++) {
      const rs = sample(DR, 3); const fams = rs.map(r => r.fam);
      if (fams.filter(f => f === 'sh').length > 1 || fams.filter(f => f === 'rot').length > 1 || fams.filter(f => f === 'part').length > 1) continue;
      const sym = sample(['◆', '●', '▲', '■', '★', '♥'], 3);
      const [X, Y, Z] = [0, 1, 2]; // 연역 순서: X 단독 → Y(+X) → Z(+Y)
      const u1 = randWord('E', 'V'), u2 = randWord('E', 'V'), u3 = randWord('E', 'V');
      const o1 = rs[X].f(u1), m2 = rs[Y].f(u2), o2 = rs[X].f(m2), m3 = rs[Z].f(u3), o3 = rs[Y].f(m3);
      const uniqRule = (a, b) => DR.filter(r => r.f(a) === b).length === 1;
      if (!uniqRule(u1, o1) || !uniqRule(u2, m2) || !uniqRule(u3, m3)) continue;
      if (u1 === o1 || u2 === m2 || u3 === m3) continue;
      const chainIdx = shuffle([0, 1, 2]);
      const u = randWord('H', 'S');
      const steps = [u]; chainIdx.forEach(i => steps.push(rs[i].f(steps[steps.length - 1])));
      const ans = steps[3];
      const mk = (h, why) => ({ h: `<span class="mono">${h}</span>`, key: h, why });
      const c = mk(ans, '정답입니다.');
      const rev = [u]; [...chainIdx].reverse().forEach(i => rev.push(rs[i].f(rev[rev.length - 1])));
      const ds = fill(c, shuffle([
        mk(steps[2], `마지막 기호 ${sym[chainIdx[2]]}를 적용하지 않은 결과입니다.`),
        mk(rev[3], '기호를 오른쪽에서 왼쪽 순서로 거꾸로 적용한 결과입니다.'),
        mk(rs[chainIdx[2]].g(steps[2]), `마지막 기호 ${sym[chainIdx[2]]}의 규칙을 반대 방향으로 적용한 결과입니다.`),
        mk(rs[chainIdx[0]].f(u) === steps[1] ? rs[chainIdx[2]].f(rs[chainIdx[1]].f(u)) : null, `첫 기호 ${sym[chainIdx[0]]}를 빠뜨린 결과입니다.`)
      ].filter(o => o && o.key)), 4, () => mk(shuffle([...ans]).join(''), '정답과 같은 글자를 다른 순서로 놓은 것입니다.'));
      if (ds.length < 4) continue;
      const exs = shuffle([
        { k: 'X', line: `${u1} → ${sym[X]} → ${o1}` },
        { k: 'Y', line: `${u2} → ${sym[Y]} → ${sym[X]} → ${o2}` },
        { k: 'Z', line: `${u3} → ${sym[Z]} → ${sym[Y]} → ${o3}` }
      ]);
      const no = k => exs.findIndex(e => e.k === k) + 1;
      const box = exs.map((e, i) => P(`예시 ${i + 1}: ${e.line}`)).join('') + `<p style="margin-top:.4rem"><b>문제: ${u} → ${chainIdx.map(i => sym[i]).join(' → ')} → ?</b></p>`;
      return finish({
        type: 'diag', mono: true,
        stem: '기호는 각각 네 글자 문자열을 일정한 규칙에 따라 바꿉니다. 예시를 보고 물음표에 들어갈 문자열을 고르세요.',
        box,
        expl: P(`<b>1단계: 기호가 하나뿐인 예시.</b> 예시 ${no('X')}에서 ${iga(u1)} ${o1}로 바뀌었습니다. 따라서 ${sym[X]}의 규칙: ${rs[X].d}.`) +
          P(`<b>2단계: 예시 ${numEul(no('Y'))} 거꾸로 풉니다.</b> 결과 ${o2}에서 ${sym[X]}를 되돌리면 ${m2}입니다. 따라서 ${sym[Y]}는 ${eul(u2)} ${m2}로 바꿉니다. 즉 ${sym[Y]}의 규칙: ${rs[Y].d}.`) +
          P(`<b>3단계: 예시 ${numEul(no('Z'))} 거꾸로 풉니다.</b> 결과 ${o3}에서 ${sym[Y]}를 되돌리면 ${m3}입니다. 따라서 ${sym[Z]}는 ${eul(u3)} ${m3}로 바꿉니다. 즉 ${sym[Z]}의 규칙: ${rs[Z].d}.`) +
          P('<b>4단계: 문제에 차례로 적용합니다.</b>') +
          `<p class="eq mono">${u} →${sym[chainIdx[0]]}→ ${steps[1]} →${sym[chainIdx[1]]}→ ${steps[2]} →${sym[chainIdx[2]]}→ ${steps[3]}</p>` +
          P('기호가 하나뿐인 예시에서 시작해 나머지 기호를 하나씩 거꾸로 풀어내는 순서가 가장 빠릅니다. 알파벳 순서 문제는 ABCD…를 종이에 적어 두고 세면 실수가 줄어듭니다.')
      }, [c, ...ds]);
    }
    return gDiag();
  }

  /* ---------------- 단어유추 ---------------- */
  const WREL = {
    ant: { n: '반의 관계', d: '뜻이 서로 반대인 관계', sym: true, p: [['근면', '나태'], ['겸손', '교만'], ['증가', '감소'], ['수입', '지출'], ['확대', '축소'], ['긴장', '이완'], ['낙관', '비관'], ['능동', '수동'], ['우연', '필연'], ['수요', '공급'], ['상승', '하강'], ['흡수', '방출'], ['절약', '낭비'], ['가결', '부결'], ['희박', '농후'], ['직접', '간접'], ['분석', '종합']] },
    syn: { n: '유의 관계', d: '뜻이 서로 비슷한 관계', sym: true, p: [['허용', '용인'], ['시작', '개시'], ['결점', '단점'], ['근심', '걱정'], ['가난', '빈곤'], ['기여', '공헌'], ['모방', '흉내'], ['동의', '찬성'], ['요청', '부탁'], ['실망', '낙담'], ['방법', '수단'], ['결심', '결의']] },
    hyp: { n: '상하 관계', d: '앞 단어가 뒤 단어를 포함하는 더 넓은 개념인 관계', p: [['금속', '구리'], ['악기', '바이올린'], ['포유류', '고래'], ['곡식', '보리'], ['채소', '시금치'], ['가구', '책상'], ['행성', '화성'], ['원소', '탄소'], ['문학', '소설'], ['교통수단', '지하철'], ['조류', '참새'], ['도형', '삼각형']] },
    part: { n: '부분과 전체 관계', d: '앞 단어가 뒤 단어의 한 부분인 관계', p: [['바퀴', '자동차'], ['잎', '나무'], ['페이지', '책'], ['건반', '피아노'], ['렌즈', '카메라'], ['날개', '비행기'], ['지붕', '집'], ['손가락', '손'], ['꽃잎', '꽃'], ['문장', '문단']] },
    mat: { n: '재료와 제품 관계', d: '앞 단어로 뒤 단어를 만드는 관계', p: [['밀가루', '빵'], ['우유', '치즈'], ['펄프', '종이'], ['모래', '유리'], ['포도', '포도주'], ['콩', '두부'], ['양털', '모직'], ['쌀', '떡'], ['점토', '도자기'], ['실리콘', '웨이퍼']] }
  };
  function gWord() {
    const keys = Object.keys(WREL), R = pick(keys), rel = WREL[R];
    const [q, a] = sample(rel.p, 2);
    const mk = (pr, why) => ({ h: `${pr[0]} : ${pr[1]}`, key: pr.join(':'), why });
    const c = mk(a, `${rel.n}(${rel.d})입니다.`);
    let ds = keys.filter(k => k !== R).map(k => mk(pick(WREL[k].p), `${WREL[k].n}(${WREL[k].d})입니다.`));
    if (!rel.sym && Math.random() < 0.5) {
      const rp = pick(rel.p.filter(p => p !== q && p !== a));
      ds[rnd(0, 3)] = mk([rp[1], rp[0]], `${rel.n}이지만 앞뒤 순서가 반대입니다. 제시된 쌍은 ${rel.d}이므로 순서까지 같아야 합니다.`);
    }
    return finish({
      type: 'word', stem: '다음 단어 쌍과 같은 관계로 이루어진 단어 쌍은?',
      box: `<p style="text-align:center;font-weight:700">${q[0]} : ${q[1]}</p>`,
      expl: P(`제시된 "${q[0]} : ${q[1]}"은 ${rel.n}, 즉 ${rel.d}입니다.`) +
        P('단어유추는 제시된 쌍의 관계를 한 문장으로 말해 본 뒤("앞 단어로 뒤 단어를 만든다" 등), 같은 문장을 보기에 대입하면 헷갈리지 않습니다. 상하·부분·재료 관계는 앞뒤 순서도 확인해야 합니다.')
    }, [c, ...ds]);
  }

  /* ---------------- 논리추론 (직접 쓴 지문) ---------------- */
  const LOGIC = [
    { t: 'D램은 셀마다 있는 커패시터에 전하를 담아 데이터를 저장한다. 커패시터에 담긴 전하는 누설 전류 때문에 시간이 지나면 조금씩 빠져나가므로, D램은 정해진 주기마다 셀의 데이터를 읽어 다시 써 주는 리프레시 동작을 한다. 누설 전류는 온도가 높을수록 커지므로, D램은 고온에서 리프레시 주기를 짧게 설정한다. 리프레시가 진행되는 동안 해당 영역에서는 일반적인 읽기와 쓰기를 할 수 없으며, 리프레시 동작 자체도 전력을 소비한다.',
      x: ['D램 칩의 온도가 낮아지면 커패시터의 전하가 더 빨리 빠져나간다.', '글에서 누설 전류는 온도가 높을수록 커진다고 했습니다. 온도가 낮으면 누설 전류가 작아져 전하가 더 천천히 빠져나갑니다.'],
      o: [['셀의 누설 전류를 줄이는 기술이 개발되면 리프레시 주기를 늘릴 수 있다.', '리프레시를 하는 이유가 누설 전류이므로 적절합니다.'],
        ['고온에서 동작하는 D램은 상온에서 동작하는 D램보다 리프레시를 더 자주 한다.', '고온에서 주기를 짧게 설정한다는 것은 더 자주 한다는 뜻이므로 적절합니다.'],
        ['리프레시가 잦아지면 D램이 읽기와 쓰기에 쓸 수 있는 시간이 줄어든다.', '리프레시 중에는 읽기와 쓰기를 할 수 없으므로 적절합니다.'],
        ['리프레시 주기가 짧아지면 D램의 소비 전력이 늘어나는 요인이 된다.', '리프레시 자체가 전력을 소비하므로 적절합니다.']] },
    { t: '낸드 플래시는 셀 안의 전하 저장층에 전자를 가두어 데이터를 저장한다. 데이터를 쓰거나 지울 때 전자는 강한 전기장을 받아 얇은 터널 산화막을 통과하는데, 이 과정이 반복되면 산화막에 결함이 쌓인다. 결함이 많아지면 가둔 전자가 새어 나가기 쉬워져 데이터를 보존할 수 있는 기간이 짧아진다. 한 셀에 저장하는 비트 수가 늘어날수록 구분해야 하는 전하량 단계가 촘촘해지므로, 같은 양의 전하가 새어 나가도 오류가 생기기 쉽다. 이 때문에 일반적으로 한 셀에 1비트를 저장하는 SLC는 4비트를 저장하는 QLC보다 쓰기와 지우기를 더 많이 반복할 수 있다.',
      x: ['한 셀에 저장하는 비트 수가 많을수록 셀이 견딜 수 있는 쓰기·지우기 횟수가 늘어난다.', '글에서는 SLC(1비트)가 QLC(4비트)보다 더 많이 반복할 수 있다고 했으므로 반대입니다.'],
      o: [['쓰기와 지우기를 많이 반복한 셀은 데이터 보존 기간이 짧아질 수 있다.', '반복할수록 산화막 결함이 쌓여 전자가 새기 쉬워지므로 적절합니다.'],
        ['한 셀에 3비트를 저장하는 셀은 1비트를 저장하는 셀보다 같은 양의 전하 손실에 더 민감하다.', '비트 수가 많을수록 전하량 단계가 촘촘해지므로 적절합니다.'],
        ['터널 산화막의 결함이 적을수록 가둔 전자가 덜 새어 나간다.', '결함이 많아지면 전자가 새기 쉬워진다는 내용과 같은 방향이므로 적절합니다.'],
        ['낸드 플래시에 데이터를 쓸 때 터널 산화막에는 강한 전기장이 걸린다.', '글에 쓰인 내용과 같으므로 적절합니다.']] },
    { t: '노광 공정에서 웨이퍼에 새길 수 있는 가장 작은 패턴의 크기는 빛의 파장이 짧을수록 작아진다. ArF 노광은 파장 193nm의 빛을, EUV 노광은 파장 13.5nm의 빛을 쓴다. EUV 빛은 대부분의 물질에 흡수되므로 EUV 장비는 렌즈 대신 반사 거울로 빛을 모으고, 공기에도 흡수되기 때문에 진공 속에서 노광한다. ArF 장비로 EUV 수준의 미세 패턴을 만들려면 한 층을 여러 번 나누어 노광하는 멀티 패터닝을 써야 하며, 이때 공정 단계 수가 늘어난다.',
      x: ['EUV 장비는 빛을 모으기 위해 ArF 장비보다 더 두꺼운 유리 렌즈를 쓴다.', 'EUV 빛은 대부분의 물질에 흡수되므로 렌즈 대신 반사 거울을 쓴다고 했습니다.'],
      o: [['EUV 노광은 ArF 노광보다 더 작은 패턴을 한 번에 새길 수 있다.', '파장이 짧을수록 더 작은 패턴을 새길 수 있으므로 적절합니다.'],
        ['EUV 장비 안에서 빛이 지나가는 공간은 공기가 없는 상태로 유지된다.', '공기에도 흡수되어 진공 속에서 노광한다고 했으므로 적절합니다.'],
        ['멀티 패터닝을 쓰면 같은 층을 만드는 데 필요한 공정 단계가 늘어난다.', '글에 쓰인 내용과 같으므로 적절합니다.'],
        ['같은 미세 패턴을 만들 때 EUV를 쓰면 ArF를 쓸 때보다 멀티 패터닝의 필요가 줄어든다.', 'ArF로 미세 패턴을 만들 때 멀티 패터닝이 필요하다고 했으므로 적절합니다.']] },
    { t: 'HBM은 D램 칩 여러 개를 수직으로 쌓고, 칩을 위아래로 관통하는 수천 개의 구멍(TSV)에 금속을 채워 칩끼리 연결한 메모리다. 입출력 통로가 많아 한 번에 주고받는 데이터 양, 즉 대역폭이 크다. 그러나 쌓는 칩 수가 늘어나면 칩 사이에서 열이 빠져나가기 어려워지고, 쌓은 칩 중 하나라도 불량이면 묶음 전체를 쓰지 못하게 될 수 있다. 그래서 쌓기 전에 각 칩을 검사해 양품만 골라 쌓는 것이 중요하다.',
      x: ['TSV의 수를 줄이면 HBM의 대역폭이 커진다.', '입출력 통로가 많아 대역폭이 크다고 했으므로, 통로를 줄이면 대역폭은 커지지 않습니다.'],
      o: [['쌓는 칩 수가 늘어날수록 열을 빼내는 설계의 중요성이 커진다.', '칩 수가 늘면 열이 빠져나가기 어려워진다고 했으므로 적절합니다.'],
        ['쌓기 전 검사를 거치면 묶음 전체가 불량이 되는 경우를 줄일 수 있다.', '불량 칩 하나가 묶음 전체를 못 쓰게 만들 수 있으므로 적절합니다.'],
        ['칩 하나하나의 양품 비율이 낮으면 쌓은 묶음의 양품 비율은 더 크게 낮아질 수 있다.', '칩 하나라도 불량이면 묶음 전체를 못 쓰므로 적절합니다.'],
        ['HBM에서 칩끼리 신호를 주고받는 통로는 칩을 관통한다.', 'TSV가 칩을 위아래로 관통한다고 했으므로 적절합니다.']] },
    { t: '물질은 온도가 오르면 늘어나는데, 온도가 1°C 오를 때 늘어나는 비율을 열팽창 계수라고 한다. 반도체 패키지에는 실리콘 칩, 구리 배선, 플라스틱 몰딩재처럼 열팽창 계수가 서로 다른 물질이 붙어 있다. 온도가 바뀌면 물질마다 늘어나는 정도가 달라 접합 부위에 응력이 생기고, 패키지가 휘기도 한다. 온도 변화가 반복되면 이 응력도 되풀이되어 솔더 접합부에 균열이 생길 수 있으므로, 신뢰성 평가에서는 고온과 저온을 반복하는 온도 사이클 시험을 한다.',
      x: ['패키지를 이루는 물질들의 열팽창 계수가 모두 같다면 온도가 바뀔 때 휨이 더 커진다.', '휨과 응력은 물질마다 늘어나는 정도가 달라서 생긴다고 했으므로, 계수가 같으면 오히려 줄어듭니다.'],
      o: [['붙어 있는 두 물질의 열팽창 계수 차이가 클수록 온도가 바뀔 때 접합 부위의 응력이 커진다.', '늘어나는 정도의 차이가 응력의 원인이므로 적절합니다.'],
        ['온도 사이클 시험은 반복되는 응력에 의한 접합부 균열을 확인하기 위한 시험이다.', '글에 쓰인 내용과 같으므로 적절합니다.'],
        ['몰딩재를 실리콘과 열팽창 계수가 비슷한 재료로 바꾸면 휨을 줄이는 데 도움이 된다.', '계수 차이가 줄면 늘어나는 정도의 차이도 줄어드므로 적절합니다.'],
        ['온도 변화 폭이 같아도 반복 횟수가 많아지면 접합부 균열이 생길 가능성이 커질 수 있다.', '응력이 되풀이되어 균열이 생긴다고 했으므로 적절합니다.']] },
    { t: '금속 배선에 큰 전류가 흐르면, 이동하는 전자가 금속 원자와 부딪히며 원자를 전자가 흐르는 방향으로 조금씩 밀어낸다. 이 현상을 전자이동이라고 한다. 원자가 빠져나간 자리에는 빈 공간(보이드)이 생겨 배선이 끊어질 수 있고, 원자가 쌓인 자리에는 돌기(힐록)가 생겨 옆 배선과 붙을 수 있다. 전자이동은 전류 밀도가 높을수록, 온도가 높을수록 빨라진다. 배선 폭이 좁아지면 같은 전류가 흘러도 전류 밀도는 높아진다.',
      x: ['금속 원자는 전자가 흐르는 방향과 반대 방향으로 밀려나 쌓인다.', '글에서 전자가 원자를 전자가 흐르는 방향으로 밀어낸다고 했습니다.'],
      o: [['배선 폭을 줄이면서 같은 전류를 흘리면 전자이동에 의한 고장이 빨라질 수 있다.', '폭이 좁아지면 전류 밀도가 높아지고, 전류 밀도가 높을수록 전자이동이 빨라지므로 적절합니다.'],
        ['고온에서 동작하는 칩은 배선의 전자이동 수명을 더 엄격하게 검토해야 한다.', '온도가 높을수록 전자이동이 빨라지므로 적절합니다.'],
        ['전자이동은 배선이 끊어지는 고장과 배선끼리 붙는 고장을 모두 일으킬 수 있다.', '보이드와 힐록 설명과 같으므로 적절합니다.'],
        ['같은 배선에서 흐르는 전류를 줄이면 전자이동의 진행이 느려진다.', '전류가 줄면 전류 밀도가 낮아지므로 적절합니다.']] },
    { t: 'SiC(탄화규소)는 실리콘보다 밴드갭이 약 3배 넓고, 그만큼 절연이 깨지기 전에 견디는 전기장의 세기도 훨씬 크다. 그래서 같은 전압을 견디는 소자를 만들 때 SiC는 실리콘보다 얇은 층으로 충분하고, 층이 얇으면 전류가 흐를 때의 저항이 작아 전력 손실이 줄어든다. 또 SiC는 열전도도가 실리콘보다 높아 소자에서 생긴 열을 빨리 내보낸다. 다만 SiC 단결정은 키우기 어려워 웨이퍼에 결함이 많고 가격이 비싸다.',
      x: ['SiC 단결정은 키우기 쉬워 SiC 웨이퍼는 실리콘 웨이퍼보다 결함이 적다.', '글에서 SiC 단결정은 키우기 어려워 결함이 많다고 했습니다.'],
      o: [['같은 전압을 견디는 소자를 만들 때 SiC 소자는 실리콘 소자보다 전력 손실을 줄일 수 있다.', '얇은 층으로 충분하고 저항이 작아지므로 적절합니다.'],
        ['SiC 소자는 실리콘 소자보다 열을 내보내는 데 유리하다.', '열전도도가 높다고 했으므로 적절합니다.'],
        ['같은 전압을 견디는 소자를 만들 때 SiC는 실리콘보다 얇은 층으로 충분하다.', '글에 쓰인 내용과 같으므로 적절합니다.'],
        ['층 두께가 같다면 SiC 소자는 실리콘 소자보다 더 높은 전압을 견딜 수 있다.', '견디는 전기장의 세기가 훨씬 크므로 적절합니다.']] },
    { t: '트랜지스터의 게이트 산화막에 전압이 오래 걸려 있으면 산화막 안에 결함이 조금씩 생긴다. 결함이 이어져 산화막 양쪽을 잇는 통로가 생기면 큰 전류가 흘러 산화막이 파괴된다. 이처럼 전압을 건 뒤 시간이 지나 파괴되는 현상을 시간 의존 절연 파괴(TDDB)라고 한다. 산화막이 얇을수록, 걸리는 전압과 온도가 높을수록 파괴까지 걸리는 시간이 짧아진다. 그래서 신뢰성 평가에서는 실제보다 높은 전압과 온도를 가해 짧은 시간에 파괴를 일으킨 뒤, 그 결과로 실제 사용 조건에서의 수명을 추정한다.',
      x: ['산화막에 걸리는 전압이 낮을수록 산화막이 더 빨리 파괴된다.', '글에서 전압이 높을수록 파괴까지 걸리는 시간이 짧아진다고 했으므로 반대입니다.'],
      o: [['같은 전압에서 산화막을 얇게 만들면 파괴까지 걸리는 시간이 줄어든다.', '산화막이 얇을수록 시간이 짧아진다고 했으므로 적절합니다.'],
        ['가속 시험의 결과는 실제 사용 조건에서의 수명을 추정하는 데 쓰인다.', '글에 쓰인 내용과 같으므로 적절합니다.'],
        ['TDDB는 전압을 건 직후가 아니라 시간이 지난 뒤에 일어나는 파괴이다.', '결함이 조금씩 쌓여 시간이 지나 파괴된다고 했으므로 적절합니다.'],
        ['고온에서 동작하는 칩은 상온에서 동작하는 칩보다 TDDB 수명이 짧아질 수 있다.', '온도가 높을수록 파괴까지 걸리는 시간이 짧아지므로 적절합니다.']] },
    { t: 'CMP(화학적 기계적 연마)는 웨이퍼 표면을 회전하는 연마 패드에 눌러 대고, 화학 약품과 연마 입자가 섞인 슬러리를 공급해 화학 반응과 기계적 연마로 표면을 평탄하게 만드는 공정이다. 표면이 평탄해야 다음 노광 공정에서 초점이 웨이퍼 전체에 고르게 맞는다. 그런데 패턴이 빽빽한 영역과 듬성한 영역은 깎이는 속도가 달라 표면 높이 차이가 남을 수 있다. 그래서 패턴이 듬성한 곳에 회로 동작과 상관없는 더미 패턴을 넣어 패턴 밀도를 고르게 맞추기도 한다.',
      x: ['CMP는 화학 반응 없이 연마 입자의 기계적 마찰만으로 표면을 깎는다.', '글에서 화학 반응과 기계적 연마를 함께 쓴다고 했습니다.'],
      o: [['더미 패턴은 회로를 동작시키기 위해서가 아니라 연마 결과를 고르게 하려고 넣는다.', '회로 동작과 상관없이 밀도를 맞추려고 넣는다고 했으므로 적절합니다.'],
        ['CMP 후 표면이 고르지 않으면 노광 때 초점이 맞지 않는 영역이 생길 수 있다.', '평탄해야 초점이 고르게 맞는다고 했으므로 적절합니다.'],
        ['웨이퍼 전체의 패턴 밀도가 고를수록 CMP 후 높이 차이가 줄어든다.', '밀도 차이 때문에 깎이는 속도가 달라진다고 했으므로 적절합니다.'],
        ['슬러리에는 연마 입자와 화학 약품이 함께 들어 있다.', '글에 쓰인 내용과 같으므로 적절합니다.']] },
    { t: '소리를 내는 물체가 관찰자에게 다가오면 음파의 마루 사이 간격이 좁아져 관찰자에게 들리는 소리의 진동수가 높아지고, 물체가 멀어지면 간격이 넓어져 진동수가 낮아진다. 이를 도플러 효과라고 한다. 물체가 빠르게 움직일수록 진동수의 변화도 커진다. 도플러 효과는 빛에서도 나타나서, 관찰자에게서 멀어지는 별에서 오는 빛은 파장이 길어지는 쪽으로 치우쳐 관측되는데, 이를 적색 편이라고 한다.',
      x: ['관찰자에게 다가오는 별에서 오는 빛은 파장이 길어지는 쪽으로 관측된다.', '파장이 길어지는 쪽으로 관측되는 것은 멀어지는 별입니다. 다가오면 간격이 좁아지는 쪽입니다.'],
      o: [['다가오던 구급차가 관찰자를 지나쳐 멀어지면 사이렌 소리가 낮게 들린다.', '멀어지면 진동수가 낮아지므로 적절합니다.'],
        ['더 빠르게 다가오는 물체가 내는 소리일수록 더 높게 들린다.', '빠를수록 진동수 변화가 크므로 적절합니다.'],
        ['별빛의 파장 변화를 측정하면 별이 관찰자에게서 멀어지는지 판단할 수 있다.', '멀어지는 별의 빛은 파장이 길어지는 쪽으로 관측되므로 적절합니다.'],
        ['멀어지는 물체의 소리가 관찰자에게 도달할 때 음파의 마루 사이 간격은 넓어진다.', '글에 쓰인 내용과 같으므로 적절합니다.']] }
  ];
  function gLogic(idx) {
    const L = LOGIC[idx === undefined ? rnd(0, LOGIC.length - 1) : idx];
    const mk = (o, why) => ({ h: o[0], key: o[0], why: o[1] });
    return finish({
      type: 'logic', stem: '다음 글을 바탕으로 추론한 내용으로 적절하지 않은 것은?',
      box: P(L.t),
      expl: P('글에 쓰인 관계(무엇이 커지면 무엇이 커지는지, 무엇 때문에 무엇이 생기는지)를 따라가며 보기를 하나씩 대조합니다. 적절하지 않은 보기는 대개 글의 관계를 반대로 뒤집어 놓은 문장입니다.')
    }, [mk(L.x), ...L.o.map(o => mk(o))]);
  }

  /* ---------------- 공개 API ---------------- */
  const TYPES = {
    apply: { name: '응용수리', sec: 'math', target: 90, make: () => pick([gProb, gConc, gWork, gSpeed])() },
    data: { name: '자료해석', sec: 'math', target: 90, make: gData },
    prop: { name: '명제', sec: 'reason', target: 60, make: gProp },
    cond: { name: '조건추리', sec: 'reason', target: 60, make: gCond },
    shape: { name: '도형추리', sec: 'reason', target: 60, make: gShape },
    diag: { name: '도식추리', sec: 'reason', target: 60, make: gDiag },
    word: { name: '단어유추', sec: 'reason', target: 60, make: gWord },
    logic: { name: '논리추론', sec: 'reason', target: 60, make: () => gLogic() }
  };
  function makeSet(type, n) {
    if (type === 'logic') { const idx = shuffle(LOGIC.map((_, i) => i)); return Array.from({ length: n }, (_, i) => gLogic(idx[i % idx.length])); }
    const out = [], seen = new Set();
    for (let g = 0; out.length < n && g < n * 5; g++) { const q = TYPES[type].make(); const k = q.stem + (q.box || '') + q.opts.join(); if (seen.has(k)) continue; seen.add(k); out.push(q); }
    return out;
  }
  const SECTIONS = {
    math: { name: '수리', limit: 30 * 60, plan: [['apply', 2], ['data', 18]] },
    reason: { name: '추리', limit: 30 * 60, plan: [['prop', 3], ['cond', 11], ['shape', 3], ['diag', 4], ['word', 2], ['logic', 7]] }
  };
  const section = key => SECTIONS[key].plan.flatMap(([t, n]) => makeSet(t, n));
  const api = { TYPES, SECTIONS, makeSet, section, LOGIC_COUNT: LOGIC.length };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GEN = api;
})(this);
