(() => {
  const rows = window.BASELINES;
  const $ = (id) => document.getElementById(id);
  const models = [...new Set(rows.map(r => r.model))];
  const PICK = '선택';
  const fill = (sel, items, label = x => x, blank = true) => {
    sel.innerHTML = (blank ? `<option value="">${PICK}</option>` : '') + items.map(v => `<option value="${v}">${label(v)}</option>`).join('');
  };
  fill($('model'), models);
  fill($('rModel'), [...models, '그 밖의 차']);

  // 방문 통계(GoatCounter). config.js에 사이트 코드가 없으면 아무것도 안 보냄
  // 버튼 누름에도 유입 꼬리표(?ref=)를 붙여 '어디서 온 사람이 어디까지 눌렀는지' 봄
  const from = new URLSearchParams(location.search).get('ref') || document.referrer;
  const track = (path, title) => { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path, title: title || path, event: true, referrer: from }); } catch (e) {} };

  $('video').addEventListener('click', () => track('open-video', '사용법 영상 누름'));
  const fmt = v => `${v.slice(0, 4)}년 ${Number(v.slice(5, 7))}월`;
  const byModel = () => rows.filter(r => r.model === $('model').value);
  const byTrim = () => byModel().filter(r => r.trim === $('trim').value);
  const byWheel = () => {
    const w = $('wheel').value;
    return byTrim().filter(r => r.wheel == null || w === '' || String(r.wheel) === w);
  };
  const NOW = (d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)(new Date());

  // 출고 연월: 연도·월 드롭다운 두 개. 값은 숨은 칸에 'YYYY-MM'으로 모음(브라우저마다 모양이 다른 type=month 대신)
  function ymPick(ySel, mSel, out, onChange) {
    let lo = '', hi = '';
    const two = n => String(n).padStart(2, '0');
    const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    function months() {
      const y = ySel.value, prev = mSel.value;
      const ms = !y ? [] : seq(y === lo.slice(0, 4) ? +lo.slice(5) : 1, y === hi.slice(0, 4) ? +hi.slice(5) : 12).map(two);
      fill(mSel, ms, v => `${+v}월`); mSel.options[0].text = '월';
      mSel.disabled = !ms.length;
      if (ms.includes(prev)) mSel.value = prev; else if (ms.length === 1) mSel.value = ms[0];
      out.value = y && mSel.value ? `${y}-${mSel.value}` : '';
    }
    ySel.addEventListener('change', () => { months(); onChange(); });
    mSel.addEventListener('change', () => { months(); onChange(); });
    return (l, h) => {
      lo = l; hi = h;
      const prev = ySel.value, ys = l ? seq(+l.slice(0, 4), +h.slice(0, 4)).map(String) : [];
      fill(ySel, ys, v => `${v}년`); ySel.options[0].text = '연도';
      ySel.disabled = !ys.length;
      if (ys.includes(prev)) ySel.value = prev; else if (ys.length === 1) ySel.value = ys[0];
      months();
    };
  }
  const setMonths = ymPick($('year'), $('mon'), $('month'), () => { capKm(); update(); });

  // 차종 → 트림 → 휠 → 출고 연월. 앞 칸을 고르기 전에는 뒤 칸을 잠가 둠. 고를 게 하나뿐이면 저절로 고름
  function refreshTrims() {
    const trims = $('model').value ? [...new Set(byModel().map(r => r.trim))] : [];
    const prev = $('trim').value;
    fill($('trim'), trims);
    $('trim').disabled = !trims.length;
    if (trims.includes(prev)) $('trim').value = prev; else if (trims.length === 1) $('trim').value = trims[0];
    refreshWheels();
  }
  function refreshWheels() {
    const on = !!$('trim').value;
    const ws = on ? [...new Set(byTrim().map(r => r.wheel).filter(w => w != null))].sort((a, b) => a - b).map(String) : [];
    const prev = $('wheel').value;
    if (on && !ws.length) { fill($('wheel'), [''], () => '전체', false); $('wheel').disabled = true; }
    else {
      fill($('wheel'), ws);
      $('wheel').disabled = !ws.length;
      if (ws.includes(prev)) $('wheel').value = prev; else if (ws.length === 1) $('wheel').value = ws[0];
    }
    refreshMonth();
  }
  const wheelOk = () => !!$('trim').value && ($('wheel').disabled ? true : !!$('wheel').value);
  function refreshMonth() {
    const rs = wheelOk() ? byWheel() : [];
    if (!rs.length) { setMonths('', ''); $('monthHint').textContent = ''; return update(); }
    const lo = rs.map(r => r.from).sort()[0];
    const hiRaw = rs.map(r => r.to).sort().slice(-1)[0];
    const hi = hiRaw > NOW ? NOW : hiRaw;
    setMonths(lo, hi);
    $('monthHint').textContent = `이 트림은 ${fmt(lo)} ~ ${hiRaw > NOW ? '지금' : fmt(hi)} 출고분이 있어요.`;
    capKm(); update();
  }
  function current() {
    const v = $('month').value;
    return v ? byWheel().find(r => r.from <= v && v <= r.to) : undefined;
  }

  // 잔량: 숫자 칸 ↔ ±. 거리: 숫자 칸 ↔ ± (1km씩, 꾹 누르면 빠르게)
  let kmMax = 700;
  const lim = { pct: [1, () => 100], km: [0, () => kmMax] };
  const clamp = (id, v) => Math.max(lim[id][0], Math.min(lim[id][1](), v));
  function setVal(id, v) { $(id).value = v; if (id === 'pct') capKm(); update(); }
  $('pct').addEventListener('input', () => { capKm(); update(); });
  ['pct', 'km'].forEach(id => $(id).addEventListener('change', () => {
    const v = Math.trunc(parseFloat($(id).value));
    if (isNaN(v)) return update();
    if (id === 'pct' && v < 1) note('배터리 잔량은 1%부터 넣을 수 있어요.');
    if (v > lim[id][1]()) note(id === 'pct' ? '배터리 잔량은 100%까지만 넣을 수 있어요.' : `이 차는 잔량 ${$('pct').value}%일 때 ${kmMax}km를 넘을 수 없어서 ${kmMax}km로 맞췄어요.`);
    setVal(id, clamp(id, v));
    if (id === 'pct') tooFar();
  }));
  $('km').addEventListener('input', update);
  $('odo').addEventListener('input', update);
  ['pct', 'km', 'odo'].forEach(id => $(id).addEventListener('keydown', e => { // 키보드의 '완료'·엔터: 다 넣었으면 결과, 아니면 다음 빈칸
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault(); $(id).blur();
    if (!$('go').disabled) $('go').click(); else if (id === 'pct') $('km').focus(); else $('pct').focus();
  }));
  // 주행 가능 거리 상한: 새 차 기준 × 잔량 × 110%. 이보다 크면 물리적으로 말이 안 되는 값으로 보고 거리 칸에서 막음
  // 잔량이나 차를 고칠 때는 이미 넣은 거리를 건드리지 않고 알려만 줌(잔량 '80'의 '8'만 쳤을 때 거리가 47km로 바뀌던 오류, 12-25)
  function capKm() {
    const r = current(), p = parseInt($('pct').value, 10);
    kmMax = (r && r.base && p >= 1 && p <= 100) ? Math.round(r.base * p / 100 * 1.1) : 700;
  }
  function tooFar() {
    if (parseFloat($('km').value) > kmMax) note(`이 차는 잔량 ${$('pct').value}%일 때 ${kmMax}km를 넘을 수 없어요. 숫자를 확인해 주세요.`);
  }
  let noteT;
  function note(t) { $('kmCap').textContent = t; clearTimeout(noteT); noteT = setTimeout(() => { $('kmCap').textContent = ''; }, 4000); }
  document.querySelectorAll('.step').forEach(b => {
    let t1, t2;
    const stop = () => { clearTimeout(t1); clearInterval(t2); };
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      const id = b.dataset.t;
      const f = () => {
        const cur = parseInt($(id).value, 10);
        const p = parseInt($('pct').value, 10), r = current();
        const start = id === 'pct' ? 80 : (r && r.base && p > 0) ? Math.round(r.base * p / 100) : 300; // 빈 칸이면 흔한 값에서 시작
        const base = isNaN(cur) ? start : cur + Number(b.dataset.d);
        setVal(id, clamp(id, base));
      };
      f();
      t1 = setTimeout(() => { t2 = setInterval(f, 70); }, 400);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
  });

  // "?" 누르면 안내 펼치기
  document.querySelectorAll('.q').forEach(b => b.addEventListener('click', () => {
    const box = $(b.getAttribute('aria-controls')), open = box.hidden;
    box.hidden = !open; b.setAttribute('aria-expanded', String(open));
    if (open) track('help-' + b.getAttribute('aria-controls'), '안내 펼침');
  }));
  $('manual').addEventListener('click', () => track('manual-link', '테슬라 설명서 열기'));

  // 버튼: 빠진 칸이 있으면 흐리게 두고 다음에 넣을 칸을 알려 줌
  function carMissing() {
    if (!$('model').value) return '차종을 골라 주세요';
    if (!$('trim').value) return '트림을 골라 주세요';
    if (!wheelOk()) return '휠을 골라 주세요';
    if (!$('year').value) return '출고 연도를 골라 주세요';
    if (!$('month').value) return '출고 월을 골라 주세요';
    const r = current();
    if (!r) return '이 연월에는 이 트림이 없어요';
    if (!r.base) return r.pending ? '기준값을 확인하고 있는 차예요' : '아직 기준값이 없는 차예요';
    return '';
  }
  function numMissing() {
    const p = parseFloat($('pct').value), k = parseFloat($('km').value);
    if (!(p >= 1 && p <= 100)) return '배터리 잔량을 넣어 주세요';
    if (!(k > 0)) return '주행 가능 거리를 넣어 주세요';
    return '';
  }
  const carName = () => `${$('model').value} ${$('trim').value}${$('wheel').value ? ' ' + $('wheel').value + '인치' : ''}`;
  function update() {
    const c = carMissing(), n = numMissing();
    $('next').disabled = !!c; $('next').textContent = c || '다음';
    $('go').disabled = !!(c || n); $('go').textContent = n || '배터리 상태 보기';
  }
  // 두 단계: 내 차 고르기 → 숫자 넣기
  function step(two) {
    $('stepCar').hidden = two; $('calc').hidden = !two;
    hideResult();
    if (two) $('carName').textContent = `${carName()} · ${fmt($('month').value)}`;
    window.scrollTo(0, 0);
  }
  // 두 번째 화면도 '뒤로'로 나갈 수 있게 기록을 남김(예전에는 뒤로를 누르면 페이지를 떠났음)
  const st = () => history.state || {};
  history.replaceState(null, '');
  $('next').addEventListener('click', () => { track('click-next', '차 고르고 다음'); capKm(); step(true); tooFar(); history.pushState({ two: 1 }, ''); $('back').focus({ preventScroll: true }); });
  $('back').addEventListener('click', () => { step(false); $('model').focus({ preventScroll: true }); if (st().two) history.go(st().result ? -2 : -1); });

  const SRC = { EPA: '미국 EPA 값', '차주': '차주들이 올린 값' };
  // 결과는 둘로 나눔: 새 차와 비교한 예측 % / 비슷한 거리 탄 차와 비교. 나머지는 '자세히'
  function render() {
    const r = current(), box = $('resultCard');
    const p = parseFloat($('pct').value), k = parseFloat($('km').value);
    const ok = r && r.base && !numMissing();
    box.classList.toggle('empty', !ok); $('more').hidden = !ok; $('rank').textContent = ''; $('acc').textContent = ''; box.classList.remove('pair', 'few'); $('odoAsk').hidden = true;
    if (!ok) { $('verdict').textContent = numMissing() || carMissing(); $('soh').textContent = '–'; return; }
    const full = k / (p / 100), soh = full / r.base * 100;
    $('soh').textContent = soh > 105 ? '100+' : soh.toFixed(0);
    const facts = [['새 차 100%', `${Math.round(r.base)}km (${SRC[r.src]})`], ['지금 100%로 치면', `${Math.round(full)}km`]];
    if (soh <= 100) facts.push(['열화', `약 ${(100 - soh).toFixed(0)}%`]);
    if (soh > 103 || soh < 60) {
      $('verdict').textContent = '숫자를 다시 확인해 주세요';
      $('rank').textContent = soh > 103 ? '새 차보다 크게 나왔어요. 트림·휠·연월도 확인해 주세요.' : '너무 낮게 나왔어요. 잔량과 거리를 확인해 주세요.';
    } else {
      const c = compare(r, soh / 100);
      // 근거: 12-24 적대 검수. 니켈계는 공식 테스트와 맞춰 본 차 10대 중 8대쯤이 3%p 안(국내 53건 중 41건), 인산철과 종류 모르는 트림은 사례 부족
      $('acc').textContent = r.bat === '니켈계' ? '10대 중 8대쯤은 공식 테스트와 3%p 안이에요' : '공식 테스트와 맞춰 본 사례가 적은 차예요';
      $('verdict').textContent = '새 차와 비교하면';
      $('rank').textContent = c.text;
      if (c.group) { box.classList.add('pair'); box.classList.toggle('few', !!c.few); $('group').textContent = c.group; box.dataset.rank = c.rank || 0; facts.push(['적산 거리', `${Number($('odo').value).toLocaleString('ko-KR')}km`]); }
      else if (c.ask) { $('odoAsk').hidden = false; $('odo2').value = $('odo').value; } // 적산 거리 없이 봤으면 팝업에서 바로 넣게
      if (c.med) facts.push(['비슷한 거리의 보통 값', `${(c.med * 100).toFixed(0)}%`]);
    }
    if (p < 50) facts.push(['참고', '잔량이 낮아 오차가 커요']);
    $('facts').innerHTML = facts.map(([a, b]) => `<li><span>${a}</span>${b}</li>`).join('');
  }
  // 비슷한 적산 거리 사례와 비교: 같은 배터리 종류, ±20,000km. 100대가 넘을 때만 보여 줌(12-24 사용자 결정)
  const NEED = 100;
  function compare(r, me) {
    const odo = parseFloat($('odo').value);
    if (!r.bat) return { text: '배터리 종류가 확실하지 않은 트림이라 다른 차와 비교는 없어요.' };
    if (!(odo > 0)) return { ask: true, text: '적산 거리를 넣으면 다른 차와 비교해요.' };
    const pool = ((window.CASES || {})[r.bat] || []).filter(([k]) => Math.abs(k - odo) <= 20000), n = pool.length;
    if (n <= NEED) return { few: true, group: '아직 자료가 모자라요', text: `차주들이 올린 값이 지금 ${n}대예요\n${NEED}대가 넘으면 보여 드려요` };
    const better = pool.filter(([, q]) => q > me).length, worse = pool.filter(([, q]) => q < me).length;
    const rank = Math.min(100, Math.max(1, Math.round(better / n * 100) + 1)); // 막대의 점 자리에만 씀
    // 등수 대신 묶음으로
    const group = better / n <= .1 ? '앞에서 10% 안쪽' : better / n <= .3 ? '앞에서 30% 안쪽'
      : worse / n <= .1 ? '뒤에서 10% 안쪽' : worse / n <= .3 ? '뒤에서 30% 안쪽' : '가운데쯤';
    const med = pool.map(([, q]) => q).sort((a, b) => a - b)[Math.floor(n / 2)];
    return { med, rank, group, text: `차주들이 인터넷에 올린 ${n}대 값과 비교했어요` };
  }
  // 결과 팝업: 숫자가 0부터 차오르고, 다 차면 판정과 비교가 나옴
  const behind = () => [...$('result').parentElement.children].filter(x => x !== $('result'));
  let run = 0;
  function countUp(rankOnly) { // rankOnly: %는 그대로 두고 막대만 움직임
    const me = ++run;
    const el = $('soh'), card = $('resultCard'), end = el.textContent, to = parseInt(end, 10);
    const rank = card.classList.contains('pair') ? Number(card.dataset.rank) : 0;
    const place = v => { if (rank) $('me').style.left = `${v}%`; }; // 막대: 왼쪽이 앞, 오른쪽이 뒤
    card.classList.remove('done');
    el.style.minWidth = ''; el.style.minWidth = `${el.offsetWidth}px`; // 자릿수가 늘 때 흔들리지 않게
    let over = false;
    const finish = () => { if (over || me !== run) return; over = true; el.textContent = end; place(rank); card.classList.add('done'); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !(to > 0)) return finish();
    const t0 = performance.now(), ms = 900;
    if (!rankOnly) el.textContent = '0';
    place(1);
    (function tick(t) {
      if (over || me !== run) return;
      const x = Math.min(1, Math.max(0, (t - t0) / ms));
      if (x >= 1) return finish();
      const e = 1 - Math.pow(1 - x, 3);
      if (!rankOnly) el.textContent = Math.round(to * e);
      place(Math.max(1, Math.round(rank * e)));
      requestAnimationFrame(tick);
    })(t0);
    setTimeout(finish, ms + 200);
  }
  // 팝업 안에서 적산 거리를 넣으면 그 자리에서 비교가 나옴
  $('odoAsk').addEventListener('submit', e => {
    e.preventDefault();
    if (!(parseFloat($('odo2').value) > 0)) { $('odo2').focus(); return; }
    $('odo').value = $('odo2').value; $('odo2').blur(); // 키보드를 내려 결과가 다 보이게
    render(); update();
    $('resultCard').scrollTop = 0; $('resultCard').focus({ preventScroll: true });
    countUp(true);
    track('result-with-odo', '적산 거리 넣고 결과 보기');
  });
  // 휴대폰 키보드가 올라오면 팝업을 남은 화면에 맞추고, 넣는 칸이 보이게 함
  const vv = window.visualViewport;
  function fitSheet() {
    const box = $('result').style;
    if ($('result').hidden || !vv || vv.scale > 1.01) { box.top = box.height = box.bottom = ''; return; }
    box.top = `${vv.offsetTop}px`; box.height = `${vv.height}px`; box.bottom = 'auto';
    if (document.activeElement === $('odo2')) $('odoAsk').scrollIntoView({ block: 'nearest' });
  }
  if (vv) { vv.addEventListener('resize', fitSheet); vv.addEventListener('scroll', fitSheet); }
  $('odo2').addEventListener('focus', () => setTimeout(fitSheet, 300));
  function hideResult() {
    $('result').hidden = true; document.body.classList.remove('locked');
    behind().forEach(x => { x.inert = false; });
  }
  function closeResult() { if ($('result').hidden) return; hideResult(); $('go').focus({ preventScroll: true }); if (st().result) history.back(); }
  window.addEventListener('popstate', () => {
    if (!$('result').hidden) hideResult();
    if (!$('check').hidden) { $('check').hidden = true; if (!st().two) history.pushState({ two: 1 }, ''); return; } // 확인 창에서 뒤로: 창만 닫음
    const two = !!st().two;
    if (two === $('calc').hidden && !(two && carMissing())) step(two);
  });
  $('closeResult').addEventListener('click', closeResult);
  $('result').addEventListener('click', e => { if (e.target.id === 'result') closeResult(); });
  // 많이 찾는 차를 알려고 차종·트림·출고 연도만 셈. 잔량·거리·적산 거리·결과는 보내지 않음
  function trackCar() {
    const car = `${$('model').value}·${$('trim').value}·${$('year').value}`;
    setTimeout(() => track('car-' + car, '결과를 본 차'), 1200); // 통계 서버가 1초에 4건까지만 받아서 조금 뒤에 보냄
  }
  function reveal(kind) {
    $('more').open = false; render();
    $('result').hidden = false; document.body.classList.add('locked'); fitSheet();
    behind().forEach(x => { x.inert = true; });
    history.pushState({ two: 1, result: 1 }, ''); // 휴대폰 '뒤로'를 누르면 페이지를 떠나지 않고 결과만 닫힘
    $('resultCard').focus({ preventScroll: true });
    countUp();
    track('result-' + kind, '결과 보기');
    trackCar();
    if ($('odo').value) track('result-with-odo', '적산 거리 넣고 결과 보기');
  }
  // 결과가 이상하면(103% 넘거나 60% 아래) 한 번 더 확인
  function go() {
    track('click-go', '배터리 상태 보기 누름');
    const r = current(), p = parseFloat($('pct').value), k = parseFloat($('km').value);
    if (r && r.base && p >= 1 && p <= 100 && k > 0) {
      const soh = k / (p / 100) / r.base * 100;
      if (soh > 103 || soh < 60) {
        $('checkWhy').textContent = soh > 103
          ? `이대로면 배터리 상태가 ${soh.toFixed(0)}%로 새 차보다 좋게 나와요. 트림·휠·출고 연월이나 숫자를 잘못 넣었을 수 있어요.`
          : `이대로면 배터리 상태가 ${soh.toFixed(0)}%로 아주 낮게 나와요. 잔량과 거리를 바꿔 넣었거나 숫자를 잘못 넣었을 수 있어요.`;
        const esc = v => String(v).replace(/[<>&]/g, '');
        $('checkEcho').innerHTML = [['차', carName()], ['출고 연월', fmt($('month').value)], ['배터리 잔량', `${p}%`], ['주행 가능 거리', `${k}km`]]
          .map(([a, b]) => `<li><span>${a}</span>${esc(b)}</li>`).join('');
        $('check').hidden = false; $('fix').focus();
        track('check-popup', '입력 확인 창');
        return;
      }
    }
    reveal('ok');
  }
  $('go').addEventListener('click', go);
  $('more').addEventListener('toggle', () => { if ($('more').open) track('open-more', '자세히 펼침'); });
  $('openReport').addEventListener('click', () => {
    const open = $('reportBody').hidden;
    $('reportBody').hidden = !open; $('openReport').setAttribute('aria-expanded', String(open));
    if (open) { track('open-report', '제보 칸 펼침'); $('openReport').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  $('fix').addEventListener('click', () => { $('check').hidden = true; track('check-fix', '확인 창: 고치기'); $('km').focus(); $('km').select(); });
  $('anyway').addEventListener('click', () => { $('check').hidden = true; reveal('anyway'); });
  $('check').addEventListener('click', e => { if (e.target.id === 'check') $('check').hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('check').hidden = true; closeResult(); } });

  // 처음으로: 어느 화면에서든 넣은 것을 모두 지우고 첫 화면으로
  function resetAll() {
    track('click-reset', '처음으로');
    const popped = st().result ? 2 : st().two ? 1 : 0;
    $('check').hidden = true;
    ['model', 'trim', 'wheel', 'year', 'mon', 'pct', 'km', 'odo', 'odo2'].forEach(id => { $(id).value = ''; });
    $('form').reset(); $('formMsg').textContent = $('submit').disabled ? $('formMsg').textContent : '';
    clearTimeout(noteT); $('kmCap').textContent = '';
    $('reportBody').hidden = true; $('openReport').setAttribute('aria-expanded', 'false');
    document.querySelectorAll('.q').forEach(b => { $(b.getAttribute('aria-controls')).hidden = true; b.setAttribute('aria-expanded', 'false'); });
    document.querySelectorAll('details').forEach(d => { d.open = false; });
    refreshTrims(); capKm(); step(false);
    $('model').focus({ preventScroll: true });
    if (popped) { // 뒤로 가기 기록을 치우면 브라우저가 예전 스크롤 자리로 돌려놓아서 한 번 더 올림
      window.addEventListener('popstate', () => setTimeout(() => window.scrollTo(0, 0)), { once: true });
      history.go(-popped);
    }
  }
  document.querySelectorAll('.home').forEach(b => b.addEventListener('click', resetAll));

  $('model').addEventListener('change', refreshTrims);
  $('trim').addEventListener('change', refreshWheels);
  $('wheel').addEventListener('change', refreshMonth);
  refreshTrims();
  // 버튼이 화면 아래에 붙어 있을 때만 뒤 배경을 깔아 줌
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => {
    $('dock').classList.toggle('stuck', !e.isIntersecting && e.boundingClientRect.top > 0);
  }).observe($('dockEnd'));

  // ---------- 제보 ----------
  const cfg = window.SAAI_CONFIG || {};
  const ready = cfg.supabaseUrl && cfg.supabaseKey && window.supabase;
  const sb = ready ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey) : null;
  const form = $('form'), msg = $('formMsg'), btn = $('submit');
  if (!sb) { btn.disabled = true; msg.textContent = '보내기는 준비 중이에요.'; }
  else { form.hidden = false; $('reportLead').textContent = '차주들 숫자를 모아 기준값을 더 정확하게 만들 거예요. 사진은 없어도 돼요.'; }

  // 사진을 다시 그려 위치 정보(EXIF)를 지우고 긴 변 1600px JPEG로 줄임
  async function clean(file) {
    if (!file.type.startsWith('image/')) throw new Error('사진 파일만 올릴 수 있어요.');
    if (file.size > 15 * 1024 * 1024) throw new Error('사진 한 장이 15MB를 넘어요.');
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw new Error('이 사진은 열 수 없어요. 다른 사진을 고르거나 사진 없이 보내 주세요.'); });
    const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
    if (!blob || blob.size > 3 * 1024 * 1024) throw new Error('사진이 너무 커요.');
    return blob;
  }
  const setReportMonths = ymPick($('rYear'), $('rMon'), $('rMonth'), () => {});
  setReportMonths('2016-01', NOW);
  form.addEventListener('reset', () => setTimeout(() => setReportMonths('2016-01', NOW)));
  const num = v => (v === '' || v == null) ? null : Number(v);

  // 결과 화면 사진을 고르면 검사 종류를 테슬라 테스트로 맞춰 둠
  form.photo.addEventListener('change', () => { if (form.photo.files.length && !form.test_kind.value) form.test_kind.value = 'tesla'; });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sb || btn.disabled) return;
    const fd = new FormData(form);
    if (fd.get('website')) return; // 봇
    let last = 0; try { last = Number(localStorage.getItem('saai_last') || 0); } catch (err) {} // 저장을 막아 둔 브라우저
    if (Date.now() - last < 60_000) { msg.textContent = '조금 뒤에 다시 보내 주세요.'; return; }
    if (!fd.get('agree')) { msg.textContent = '맨 아래 동의에 체크해 주세요.'; return; }
    if (!fd.get('model') || !fd.get('delivered') || !fd.get('trim').trim()) { msg.textContent = '차종·출고 연월·트림은 꼭 넣어 주세요.'; return; }
    // 잔량과 거리로 받아 100% 거리로 바꿔 저장(DB 열은 그대로)
    const pct = num(fd.get('now_pct')), km = num(fd.get('now_km'));
    if ((pct == null) !== (km == null)) { msg.textContent = '지금 잔량과 주행 가능 거리를 둘 다 넣어 주세요.'; return; }
    if (pct != null && !(pct >= 1 && pct <= 100)) { msg.textContent = '잔량은 1~100% 사이로 넣어 주세요.'; return; }
    const nowFull = pct == null ? null : Math.round(km / pct * 1000) / 10;
    if (nowFull != null && !(nowFull >= 100 && nowFull <= 900)) { msg.textContent = '잔량과 주행 가능 거리를 다시 확인해 주세요.'; return; }
    if (!fd.get('new_full_km') && nowFull == null) { msg.textContent = '지금 잔량과 주행 가능 거리를 넣어 주세요.'; return; }
    // 저장소가 받는 범위와 같게. 사진을 올리기 전에 걸러야 짝 없는 사진이 안 남음
    const out = (name, lo, hi) => { const v = num(fd.get(name)); return v != null && !(v >= lo && v <= hi); };
    if (out('odometer_km', 0, 1000000)) { msg.textContent = '적산 거리를 다시 확인해 주세요.'; return; }
    if (out('new_full_km', 150, 900)) { msg.textContent = '출고 때 100% 화면 km를 다시 확인해 주세요. 모르면 비워 두세요.'; return; }
    if (out('test_pct', 50, 110)) { msg.textContent = '검사 결과는 50~110% 사이로 넣어 주세요.'; return; }
    const files = [...form.photo.files].slice(0, 1);

    btn.disabled = true; msg.textContent = '보내는 중…';
    try {
      const id = crypto.randomUUID();
      const paths = [];
      for (const [i, f] of files.entries()) {
        const blob = await clean(f);
        const path = `${id}/${i + 1}.jpg`;
        const { error } = await sb.storage.from(cfg.photoBucket).upload(path, blob, { contentType: 'image/jpeg' });
        if (error) throw error;
        paths.push(path);
      }
      const { error } = await sb.from('battery_reports').insert({
        id,
        model: fd.get('model'),
        delivered: fd.get('delivered'),
        trim_name: fd.get('trim').trim(),
        wheel: num(fd.get('wheel')),
        new_full_km: num(fd.get('new_full_km')),
        now_full_km: nowFull,
        odometer_km: num(fd.get('odometer_km')),
        test_kind: fd.get('test_kind') || null,
        test_pct: num(fd.get('test_pct')),
        photo_paths: paths,
      });
      if (error) throw error;
      try { localStorage.setItem('saai_last', String(Date.now())); } catch (err) {}
      form.reset();
      msg.textContent = '받았어요. 고맙습니다.';
      track('report-sent', '제보 보냄');
    } catch (err) {
      msg.textContent = (err && err.message && /[가-힣]/.test(err.message)) ? err.message
        : /^2[23]/.test((err && err.code) || '') ? '보내지 못했어요. 숫자를 확인하고 다시 시도해 주세요.' : '보내지 못했어요. 인터넷 연결을 확인하고 잠시 뒤 다시 눌러 주세요.';
    } finally {
      btn.disabled = false;
    }
  });
})();
