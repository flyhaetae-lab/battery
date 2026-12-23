(() => {
  const rows = window.BASELINES;
  const $ = (id) => document.getElementById(id);
  const models = [...new Set(rows.map(r => r.model))];
  const fill = (sel, items, label = x => x) => {
    sel.innerHTML = items.map(v => `<option value="${v}">${label(v)}</option>`).join('');
  };
  fill($('model'), models);
  fill($('rModel'), [...models, '그 밖의 차']);

  function candidates() {
    const m = $('model').value, ym = $('month').value;
    return rows.filter(r => r.model === m && (!ym || (r.from <= ym && ym <= r.to)));
  }
  function refreshTrims() {
    const trims = [...new Set(candidates().map(r => r.trim))];
    const prev = $('trim').value;
    fill($('trim'), trims.length ? trims : ['이 연월엔 기록 없음']);
    if (trims.includes(prev)) $('trim').value = prev;
    refreshWheels();
  }
  function refreshWheels() {
    const wheels = candidates().filter(r => r.trim === $('trim').value).map(r => r.wheel);
    const prev = $('wheel').value;
    fill($('wheel'), wheels.length ? wheels.map(w => w ?? '') : [''], w => w ? String(w) : "전체");
    if (wheels.map(String).includes(prev)) $('wheel').value = prev;
    update();
  }
  function current() {
    const w = $('wheel').value;
    return candidates().find(r => r.trim === $('trim').value && String(r.wheel ?? '') === w);
  }
  const SRC = { EPA: '출고 당시 미국 EPA 값', '차주': '차주들이 올린 새 차 값' };

  function update() {
    const r = current();
    const box = $('resultBox'), note = $('resultNote');
    box.classList.add('empty');
    $('soh').textContent = '–';
    $('loss').textContent = '';
    if (!r || !r.base) {
      note.textContent = !r ? '차종과 출고 연월을 다시 골라 주세요.' : r.pending ? '이 차는 기준값 확인 중이에요.' : '이 차는 아직 기준값이 없어요.';
      return;
    }
    const base = `새 차 100% ${r.base}km 기준 · ${SRC[r.src]}`;
    const p = parseFloat($('pct').value), k = parseFloat($('km').value);
    if (!(p >= 20 && p <= 100 && k > 0)) { note.textContent = base; return; }
    const full = k / (p / 100);
    const soh = full / r.base * 100;
    box.classList.remove('empty');
    $('soh').textContent = soh > 105 ? '100+' : soh.toFixed(0);
    if (soh <= 100) $('loss').textContent = `· 열화 약 ${(100 - soh).toFixed(0)}%`;
    let extra = p < 100 ? ` · 100%로 치면 ${Math.round(full)}km` : '';
    if (soh > 105) extra += ' · 기준보다 커요. 연월·트림·휠을 확인해 주세요.';
    else if (soh < 60) extra += ' · 너무 낮아요. 숫자를 확인해 주세요.';
    note.textContent = base + extra;
  }

  $('model').addEventListener('change', refreshTrims);
  $('month').addEventListener('change', refreshTrims);
  $('trim').addEventListener('change', refreshWheels);
  $('wheel').addEventListener('change', update);
  ['pct', 'km'].forEach(id => $(id).addEventListener('input', update));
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
