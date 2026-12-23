(() => {
  const rows = window.BASELINES;
  const $ = (id) => document.getElementById(id);
  const models = [...new Set(rows.map(r => r.model))];
  const fill = (sel, items, label = x => x) => {
    sel.innerHTML = items.map(v => `<option value="${v}">${label(v)}</option>`).join('');
  };
  fill($('model'), models);
  fill($('rModel'), [...models, '그 밖의 차']);

  const ym = d => d.slice(0, 7);
  const fmt = v => `${v.slice(0, 4)}년 ${Number(v.slice(5, 7))}월`;
  const byModel = () => rows.filter(r => r.model === $('model').value);
  const byTrim = () => byModel().filter(r => r.trim === $('trim').value);
  const byWheel = () => {
    const w = $('wheel').value;
    return byTrim().filter(r => r.wheel == null || w === '' || String(r.wheel) === w);
  };
  const NOW = '2026-12';

  function refreshTrims() {
    const trims = [...new Set(byModel().map(r => r.trim))];
    const prev = $('trim').value;
    fill($('trim'), trims);
    if (trims.includes(prev)) $('trim').value = prev;
    refreshWheels();
  }
  function refreshWheels() {
    const ws = [...new Set(byTrim().map(r => r.wheel).filter(w => w != null))].sort((a, b) => a - b);
    const prev = $('wheel').value;
    fill($('wheel'), ws.length ? ws.map(String) : [''], w => w || '전체');
    if (ws.map(String).includes(prev)) $('wheel').value = prev;
    refreshMonth();
  }
  function refreshMonth() {
    const rs = byWheel();
    const m = $('month');
    if (!rs.length) { m.min = m.max = ''; $('monthHint').textContent = ''; return; }
    const lo = rs.map(r => r.from).sort()[0];
    const hiRaw = rs.map(r => r.to).sort().slice(-1)[0];
    const hi = hiRaw > NOW ? NOW : hiRaw;
    m.min = lo; m.max = hi;
    if (!m.value || m.value < lo || m.value > hi) m.value = hi;
    setTimeout(capKm, 0);
    $('monthHint').textContent = `이 트림은 ${fmt(lo)} ~ ${hiRaw > NOW ? '지금' : fmt(hi)} 출고분이 있어요.`;
  }
  function current() {
    const v = $('month').value;
    return byWheel().find(r => r.from <= v && v <= r.to);
  }

  // 숫자 칸 ↔ 슬라이더 ↔ ± 버튼
  function link(id, lo, hiArg) {
    const n = $(id), r = $(id + 'R');
    const hi = () => typeof hiArg === 'function' ? hiArg() : hiArg;
    const clamp = v => Math.max(lo, Math.min(hi(), v));
    n.addEventListener('input', () => { const v = parseInt(n.value, 10); if (!isNaN(v)) r.value = clamp(v); });
    n.addEventListener('change', () => { const v = parseInt(n.value, 10); if (!isNaN(v)) { if (v > hi()) note(id === 'pct' ? '배터리 잔량은 100%까지만 넣을 수 있어요.' : `이 차는 잔량 ${$('pct').value}%일 때 ${hi()}km를 넘을 수 없어서 ${hi()}km로 맞췄어요.`); n.value = clamp(v); r.value = n.value; } });
    r.addEventListener('input', () => { n.value = r.value; });
    return v => { const x = clamp((parseInt(n.value, 10) || 0) + v); n.value = x; r.value = x; };
  }
  // 주행 가능 거리 상한: 새 차 기준 × 잔량 × 110%. 이보다 크면 물리적으로 말이 안 되는 값으로 보고 막음
  let kmMax = 700;
  function capKm() {
    const r = current(), p = parseInt($('pct').value, 10);
    kmMax = (r && r.base && p >= 1 && p <= 100) ? Math.round(r.base * p / 100 * 1.1) : 700;
    $('kmR').max = kmMax;
    const k = parseInt($('km').value, 10);
    if (k > kmMax) { $('km').value = kmMax; $('kmR').value = kmMax; note(`이 차는 잔량 ${p}%일 때 ${kmMax}km를 넘을 수 없어서 ${kmMax}km로 맞췄어요.`); }
  }
  let noteT;
  function note(t) { $('kmCap').textContent = t; clearTimeout(noteT); noteT = setTimeout(() => { $('kmCap').textContent = ''; }, 4000); }
  const bump = { pct: link('pct', 1, 100), km: link('km', 0, () => kmMax) };
  ['pct', 'pctR'].forEach(id => $(id).addEventListener('input', capKm));
  $('km').addEventListener('change', capKm);
  $('month').addEventListener('change', capKm);
  document.querySelectorAll('.step').forEach(b => {
    let t1, t2;
    const stop = () => { clearTimeout(t1); clearInterval(t2); };
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      const f = () => { bump[b.dataset.t](Number(b.dataset.d)); if (b.dataset.t === 'pct') capKm(); };
      f();
      t1 = setTimeout(() => { t2 = setInterval(f, 70); }, 400); // 꾹 누르면 빠르게
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
  });

  const SRC = { EPA: '출고 당시 미국 EPA 값', '차주': '차주들이 올린 새 차 값' };
  function show() {
    const r = current();
    const card = document.querySelector('.sheet-card'), note = $('resultNote');
    card.classList.add('empty'); $('soh').textContent = '–'; $('loss').textContent = ''; lastSoh = null;
    const p = parseFloat($('pct').value), k = parseFloat($('km').value);
    if (!r || !r.base) {
      note.textContent = !r ? '이 출고 연월에는 고른 트림이 없어요. 연월을 다시 골라 주세요.' : r.pending ? '이 차는 기준값을 확인하고 있어요.' : '이 차는 아직 기준값이 없어요.';
    } else if (!(p >= 10 && p <= 100 && k > 0)) {
      note.textContent = '배터리 잔량과 주행 가능 거리를 넣어 주세요.';
    } else {
      const full = k / (p / 100), soh = full / r.base * 100;
      card.classList.remove('empty');
      lastSoh = soh;
      $('soh').textContent = soh > 105 ? '100+' : soh.toFixed(0);
      if (soh <= 100) $('loss').textContent = `· 열화 약 ${(100 - soh).toFixed(0)}%`;
      let t = `새 차 100% ${r.base}km 기준(${SRC[r.src]})`;
      if (p < 100) t += ` · 100%로 치면 ${Math.round(full)}km`;
      if (soh > 105) t += ' · 기준보다 커요. 트림·휠·연월을 확인해 주세요.';
      else if (soh < 60) t += ' · 너무 낮아요. 숫자를 확인해 주세요.';
      note.textContent = t;
    }
    rankIt(r);
    $('sheet').hidden = false;
    $('close').focus();
  }
  // 비슷한 적산 거리 사례와 비교: 같은 배터리 종류, ±20,000km(모자라면 ±30,000km), 20건 미만이면 비교 안 함
  let lastSoh = null;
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
  const hide = () => { $('sheet').hidden = true; $('go').focus(); };
  // 결과가 이상하면(103% 넘거나 60% 아래) 한 번 더 확인
  function go() {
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
        return;
      }
    }
    show();
  }
  $('go').addEventListener('click', go);
  $('fix').addEventListener('click', () => { $('check').hidden = true; $('km').focus(); $('km').select(); });
  $('anyway').addEventListener('click', () => { $('check').hidden = true; show(); });
  $('check').addEventListener('click', e => { if (e.target.id === 'check') $('check').hidden = true; });
  $('close').addEventListener('click', hide);
  $('sheet').addEventListener('click', e => { if (e.target.id === 'sheet') hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden) hide(); });

  $('model').addEventListener('change', refreshTrims);
  $('trim').addEventListener('change', refreshWheels);
  $('wheel').addEventListener('change', refreshMonth);
  refreshTrims();

  // ---------- 제보 ----------
  const cfg = window.SAAI_CONFIG || {};
  const ready = cfg.supabaseUrl && cfg.supabaseKey && window.supabase;
  const sb = ready ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey) : null;
  const form = $('form'), msg = $('formMsg'), btn = $('submit');
  if (!sb) { btn.disabled = true; msg.textContent = '보내기는 준비 중이에요.'; }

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
    if (!fd.get('delivered') || !fd.get('trim')) { msg.textContent = '차종·출고 연월·트림은 꼭 넣어 주세요.'; return; }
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
    } catch (err) {
      msg.textContent = (err && err.message && /[가-힣]/.test(err.message)) ? err.message : '보내지 못했어요. 숫자를 확인하고 다시 시도해 주세요.';
    } finally {
      btn.disabled = false;
    }
  });
})();
