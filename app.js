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
  const track = (path, title) => { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path, title: title || path, event: true }); } catch (e) {} };

  const fmt = v => `${v.slice(0, 4)}년 ${Number(v.slice(5, 7))}월`;
  const byModel = () => rows.filter(r => r.model === $('model').value);
  const byTrim = () => byModel().filter(r => r.trim === $('trim').value);
  const byWheel = () => {
    const w = $('wheel').value;
    return byTrim().filter(r => r.wheel == null || w === '' || String(r.wheel) === w);
  };
  const NOW = '2026-12';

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
    const m = $('month');
    const rs = wheelOk() ? byWheel() : [];
    if (!rs.length) { m.disabled = true; m.value = ''; m.min = m.max = ''; $('monthHint').textContent = ''; return update(); }
    const lo = rs.map(r => r.from).sort()[0];
    const hiRaw = rs.map(r => r.to).sort().slice(-1)[0];
    const hi = hiRaw > NOW ? NOW : hiRaw;
    m.disabled = false; m.min = lo; m.max = hi;
    if (m.value && (m.value < lo || m.value > hi)) m.value = '';
    $('monthHint').textContent = `이 트림은 ${fmt(lo)} ~ ${hiRaw > NOW ? '지금' : fmt(hi)} 출고분이 있어요.`;
    capKm(); update();
  }
  function current() {
    const v = $('month').value;
    return v ? byWheel().find(r => r.from <= v && v <= r.to) : undefined;
  }

  // 잔량: 숫자 칸 ↔ 슬라이더 ↔ ±. 거리: 숫자 칸 ↔ ± (1km씩, 꾹 누르면 빠르게)
  let kmMax = 700;
  const lim = { pct: [1, () => 100], km: [0, () => kmMax] };
  const clamp = (id, v) => Math.max(lim[id][0], Math.min(lim[id][1](), v));
  function setVal(id, v) { $(id).value = v; if (id === 'pct') { $('pctR').value = v; $('pctR').classList.remove('untouched'); capKm(); } update(); }
  $('pct').addEventListener('input', () => { const v = parseInt($('pct').value, 10); if (!isNaN(v)) { $('pctR').value = clamp('pct', v); $('pctR').classList.remove('untouched'); } capKm(); update(); });
  $('pctR').addEventListener('input', () => setVal('pct', $('pctR').value));
  ['pct', 'km'].forEach(id => $(id).addEventListener('change', () => {
    const v = parseInt($(id).value, 10);
    if (isNaN(v)) return update();
    if (v > lim[id][1]()) note(id === 'pct' ? '배터리 잔량은 100%까지만 넣을 수 있어요.' : `이 차는 잔량 ${$('pct').value}%일 때 ${kmMax}km를 넘을 수 없어서 ${kmMax}km로 맞췄어요.`);
    setVal(id, clamp(id, v));
  }));
  $('km').addEventListener('input', update);
  $('odo').addEventListener('input', update);
  // 주행 가능 거리 상한: 새 차 기준 × 잔량 × 110%. 이보다 크면 물리적으로 말이 안 되는 값으로 보고 막음
  function capKm() {
    const r = current(), p = parseInt($('pct').value, 10);
    kmMax = (r && r.base && p >= 1 && p <= 100) ? Math.round(r.base * p / 100 * 1.1) : 700;
    const k = parseInt($('km').value, 10);
    if (k > kmMax) { $('km').value = kmMax; note(`이 차는 잔량 ${p}%일 때 ${kmMax}km를 넘을 수 없어서 ${kmMax}km로 맞췄어요.`); }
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
  function missing() {
    if (!$('model').value) return '차종을 골라 주세요';
    if (!$('trim').value) return '트림을 골라 주세요';
    if (!wheelOk()) return '휠을 골라 주세요';
    if (!$('month').value) return '출고 연월을 골라 주세요';
    const p = parseFloat($('pct').value), k = parseFloat($('km').value);
    if (!(p >= 1 && p <= 100)) return '배터리 잔량을 넣어 주세요';
    if (!(k > 0)) return '주행 가능 거리를 넣어 주세요';
    return '';
  }
  let shown = false;
  function update() {
    const m = missing();
    $('go').disabled = !!m;
    $('go').textContent = m || '배터리 상태 보기';
    if (shown) render();
  }

  const SRC = { EPA: '출고 당시 미국 EPA 값', '차주': '차주들이 올린 새 차 값' };
  let lastSoh = null;
  function render() {
    const r = current(), box = $('result'), nt = $('resultNote');
    box.classList.add('empty'); $('soh').textContent = '–'; $('loss').textContent = ''; lastSoh = null;
    const p = parseFloat($('pct').value), k = parseFloat($('km').value);
    if (!r || !r.base) {
      nt.textContent = !$('month').value ? '차를 끝까지 골라 주세요.' : !r ? '이 출고 연월에는 고른 트림이 없어요. 연월을 다시 골라 주세요.' : r.pending ? '이 차는 기준값을 확인하고 있어요.' : '이 차는 아직 기준값이 없어요.';
    } else if (!(p >= 1 && p <= 100 && k > 0)) {
      nt.textContent = '배터리 잔량과 주행 가능 거리를 넣어 주세요.';
    } else {
      const full = k / (p / 100), soh = full / r.base * 100;
      box.classList.remove('empty');
      lastSoh = soh;
      $('soh').textContent = soh > 105 ? '100+' : soh.toFixed(0);
      if (soh <= 100) $('loss').textContent = `· 열화 약 ${(100 - soh).toFixed(0)}%`;
      let t = `새 차 100% ${r.base}km 기준(${SRC[r.src]})`;
      if (p < 100) t += ` · 100%로 치면 ${Math.round(full)}km`;
      if (soh > 103) t += ' · 기준보다 커요. 트림·휠·연월을 확인해 주세요.';
      else if (soh < 60) t += ' · 너무 낮아요. 숫자를 확인해 주세요.';
      else if (p < 50) t += ' · 잔량이 낮을수록 오차가 커요.';
      nt.textContent = t;
    }
    rankIt(r);
  }
  // 비슷한 적산 거리 사례와 비교: 같은 배터리 종류, ±20,000km(모자라면 ±30,000km), 20건 미만이면 비교 안 함
  function rankIt(r) {
    const box = $('rank'); box.hidden = true; box.innerHTML = '';
    const odo = parseFloat($('odo').value);
    if (!(odo > 0) || lastSoh == null || !r || !r.bat) {
      if (odo > 0 && r && r.base && !r.bat) { box.hidden = false; box.innerHTML = '<p class="caption">이 트림은 배터리 종류가 확실하지 않아 다른 차와 비교하지 않아요.</p>'; }
      return;
    }
    const all = (window.CASES || {})[r.bat] || [];
    let win = 20000, pool = all.filter(([k]) => Math.abs(k - odo) <= win);
    if (pool.length < 20) { win = 30000; pool = all.filter(([k]) => Math.abs(k - odo) <= win); }
    box.hidden = false;
    const kind = r.bat === 'LFP' ? 'LFP(인산철)' : '니켈계';
    const man = v => String(Math.round(v / 1000) / 10);
    const range = `${man(Math.max(0, odo - win))}~${man(odo + win)}만 km`;
    if (pool.length < 20) {
      box.innerHTML = `<p class="big">비교 자료 부족</p><p class="caption">${kind} 배터리로 ${range}를 탄 사례가 ${pool.length}건뿐이라 등수를 매기지 않아요.</p>`;
      return;
    }
    const me = lastSoh / 100;
    const better = pool.filter(([, q]) => q > me).length;
    const rank = better + 1;
    const per100 = Math.min(100, Math.max(1, Math.round(better / pool.length * 100) + 1));
    const med = [...pool.map(([, q]) => q)].sort((a, b) => a - b)[Math.floor(pool.length / 2)];
    const word = per100 <= 10 ? '아주 좋은 편' : per100 <= 40 ? '좋은 편' : per100 <= 60 ? '보통' : per100 <= 90 ? '아쉬운 편' : '많이 떨어진 편';
    box.innerHTML = `<p class="caption">${range}를 탄 ${kind} 차 ${pool.length}대 중</p>` +
      `<p class="big">${rank}등 · 100대로 치면 ${per100}등</p>` +
      `<p class="caption">${word}이에요. 이 구간 가운데 값은 ${(med * 100).toFixed(0)}%예요. 비교한 숫자는 차주들이 카페·레딧에 올린 100% 화면 km를 출고 때 값이나 출고 당시 EPA로 나눈 거예요.</p>`;
  }
  function reveal(kind) {
    shown = true; render();
    $('result').hidden = false;
    $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    track('result-' + kind, '결과 보기');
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
        $('checkEcho').innerHTML = [['차', `${$('model').value} ${$('trim').value}${$('wheel').value ? ' ' + $('wheel').value + '인치' : ''}`], ['출고 연월', fmt($('month').value)], ['배터리 잔량', `${p}%`], ['주행 가능 거리', `${k}km`]]
          .map(([a, b]) => `<li><span>${a}</span>${esc(b)}</li>`).join('');
        $('check').hidden = false; $('fix').focus();
        track('check-popup', '입력 확인 창');
        return;
      }
    }
    reveal('ok');
  }
  $('go').addEventListener('click', go);
  $('fix').addEventListener('click', () => { $('check').hidden = true; track('check-fix', '확인 창: 고치기'); $('km').focus(); $('km').select(); });
  $('anyway').addEventListener('click', () => { $('check').hidden = true; reveal('anyway'); });
  $('check').addEventListener('click', e => { if (e.target.id === 'check') $('check').hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('check').hidden = true; });

  $('model').addEventListener('change', refreshTrims);
  $('trim').addEventListener('change', refreshWheels);
  $('wheel').addEventListener('change', refreshMonth);
  $('month').addEventListener('change', () => { capKm(); update(); });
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
  else { form.hidden = false; $('reportLead').textContent = '출고 때 100% 화면 숫자를 모아 기준값을 더 정확하게 만들 거예요. 아는 칸만 채워 주세요.'; }

  // 사진을 다시 그려 위치 정보(EXIF)를 지우고 긴 변 1600px JPEG로 줄임
  async function clean(file) {
    if (!file.type.startsWith('image/')) throw new Error('사진 파일만 올릴 수 있어요.');
    if (file.size > 15 * 1024 * 1024) throw new Error('사진 한 장이 15MB를 넘어요.');
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
    if (blob.size > 3 * 1024 * 1024) throw new Error('사진이 너무 커요.');
    return blob;
  }
  const num = v => (v === '' || v == null) ? null : Number(v);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sb) return;
    const fd = new FormData(form);
    if (fd.get('website')) return; // 봇
    const last = Number(localStorage.getItem('saai_last') || 0);
    if (Date.now() - last < 60_000) { msg.textContent = '조금 뒤에 다시 보내 주세요.'; return; }
    if (!fd.get('agree')) { msg.textContent = '맨 아래 동의에 체크해 주세요.'; return; }
    if (!fd.get('model') || !fd.get('delivered') || !fd.get('trim').trim()) { msg.textContent = '차종·출고 연월·트림은 꼭 넣어 주세요.'; return; }
    if (!fd.get('new_full_km') && !fd.get('now_full_km')) { msg.textContent = '100% 화면 km를 하나 이상 넣어 주세요.'; return; }
    const files = [...form.photos.files].slice(0, 2);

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
        now_full_km: num(fd.get('now_full_km')),
        odometer_km: num(fd.get('odometer_km')),
        test_kind: fd.get('test_kind') || null,
        test_pct: num(fd.get('test_pct')),
        photo_paths: paths,
      });
      if (error) throw error;
      localStorage.setItem('saai_last', String(Date.now()));
      form.reset();
      msg.textContent = '받았어요. 고맙습니다.';
      track('report-sent', '제보 보냄');
    } catch (err) {
      msg.textContent = (err && err.message && /[가-힣]/.test(err.message)) ? err.message : '보내지 못했어요. 숫자를 확인하고 다시 시도해 주세요.';
    } finally {
      btn.disabled = false;
    }
  });
})();
