// 새 차 100% 기준값
// EPA가 기준이고, 차주가 올린 새 차 화면 값은 보조(EPA가 없거나 국내 화면과 뚜렷이 다를 때만)
// mi: 출고 당시 EPA 마일 그대로(fueleconomy.gov 자료, 하이랜드 19인치 305는 InsideEVs). km 환산은 맨 아래에서, 반올림은 화면에서만
// base: 차주 값(km). mi도 base도 없이 null이면 아직 기준값 없음
// src: 'EPA' = 미국 공인값 환산, '차주' = 차주가 올린 새 차 100% 화면 값
// conf: 'high' = 차주 값 5건 이상이 맞음, 'mid' = 차주 값 몇 건과 맞음
// pending: true면 '확인 중'
window.BASELINES = [
  // 모델 3
  // 2019-11~2021-12를 370 하나로 두던 것을 12-24에 나눔: 370의 근거(364·377)는 모두 2020년 출고, 국내 2021년식 새 차 값은 420(EPA 263마일과 맞음)
  { model: '모델 3', from: '2019-11', to: '2020-12', era: '초기형', trim: '스탠다드 레인지 플러스', wheel: 18, base: 370, src: '차주', conf: 'mid' },
  { model: '모델 3', from: '2021-01', to: '2021-12', era: '리프레시', trim: '스탠다드 레인지 플러스', wheel: 18, mi: 263, src: 'EPA', conf: 'mid' },
  { model: '모델 3', from: '2019-11', to: '2019-12', era: '초기형', trim: '롱레인지', wheel: 18, mi: 310, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2020-01', to: '2020-12', era: '초기형', trim: '롱레인지', wheel: 18, mi: 322, src: 'EPA', conf: 'mid', bat: '니켈계' },
  // EPA는 20인치 299마일(481km)인데 차주 화면은 495·500·509라 차주 값(가운데)을 씀
  { model: '모델 3', from: '2019-11', to: '2020-12', era: '초기형', trim: '퍼포먼스', wheel: 20, base: 500, src: '차주', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2021-01', to: '2021-12', era: '리프레시', trim: '롱레인지', wheel: 18, mi: 353, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 3', from: '2022-01', to: '2023-09', era: '리프레시', trim: '롱레인지', wheel: 18, mi: 358, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 3', from: '2021-01', to: '2023-09', era: '리프레시', trim: '퍼포먼스', wheel: 20, base: null, bat: '니켈계' },
  { model: '모델 3', from: '2022-01', to: '2023-09', era: '리프레시', trim: 'RWD', wheel: 18, mi: 272, src: 'EPA', conf: 'high', bat: 'LFP' },
  { model: '모델 3', from: '2023-10', to: '2025-02', era: '하이랜드', trim: 'RWD', wheel: 18, mi: 272, src: 'EPA', conf: 'high', bat: 'LFP' },
  // 12-24에 나눔(예전에는 2025-03~2026-10이 459, 2026-11부터 496). 카페 글에서 2026년 2~6월 출고차는 처음 460대였다가 2026년 7월 업데이트(2026.20.x) 뒤 490~497로 바뀌었고, 2025년 12월까지 출고차는 가을에도 450 안팎 그대로
  // 2026년 1월 출고는 글이 없어 확인 중. 업데이트 뒤 값이 기준이라 업데이트 전에 적은 숫자를 넣으면 낮게 나옴
  { model: '모델 3', from: '2025-03', to: '2025-12', era: '하이랜드', trim: 'RWD', wheel: 18, base: 459, src: '차주', conf: 'high', bat: 'LFP' },
  { model: '모델 3', from: '2026-01', to: '2026-01', era: '하이랜드', trim: 'RWD', wheel: 18, base: null, pending: true, bat: 'LFP' },
  { model: '모델 3', from: '2026-02', to: '2026-10', era: '하이랜드', trim: 'RWD', wheel: 18, base: 496, src: '차주', conf: 'mid', bat: 'LFP' },
  { model: '모델 3', from: '2026-11', to: '2099-12', era: '하이랜드', trim: 'RWD', wheel: null, base: 496, src: '차주', conf: 'mid' },
  { model: '모델 3', from: '2023-10', to: '2025-12', era: '하이랜드', trim: '롱레인지', wheel: 18, mi: 342, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 3', from: '2023-10', to: '2025-12', era: '하이랜드', trim: '롱레인지', wheel: 19, mi: 305, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2026-01', to: '2099-12', era: '하이랜드', trim: '롱레인지', wheel: 18, base: 621, src: '차주', conf: 'mid', bat: '니켈계' },
  // 2026년식은 EPA가 309·314(2027년식 316)로 갈림. 국내 차주 '약 500' 1건과 가까운 309를 씀
  { model: '모델 3', from: '2024-01', to: '2024-12', era: '하이랜드', trim: '퍼포먼스', wheel: 20, mi: 303, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2025-01', to: '2025-12', era: '하이랜드', trim: '퍼포먼스', wheel: 20, mi: 298, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2026-01', to: '2099-12', era: '하이랜드', trim: '퍼포먼스', wheel: 20, mi: 309, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2025-12', to: '2099-12', era: '하이랜드', trim: '프리미엄 롱레인지 RWD', wheel: null, base: null, bat: '니켈계' },
  // 모델 Y
  { model: '모델 Y', from: '2021-01', to: '2022-12', era: '구형', trim: '스탠다드 레인지', wheel: 19, mi: 244, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 Y', from: '2021-01', to: '2021-12', era: '구형', trim: '롱레인지', wheel: 19, mi: 326, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 Y', from: '2022-01', to: '2023-12', era: '구형', trim: '롱레인지', wheel: 19, mi: 330, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 Y', from: '2021-01', to: '2023-12', era: '구형', trim: '퍼포먼스', wheel: 21, mi: 303, src: 'EPA', conf: 'mid', bat: '니켈계' },
  // 2024-01 미국 EPA 시험법 변경: 2024 출고분 화면 기준은 확인 중
  { model: '모델 Y', from: '2024-01', to: '2025-01', era: '구형', trim: '롱레인지', wheel: 19, base: null, pending: true, bat: '니켈계' },
  { model: '모델 Y', from: '2024-01', to: '2025-01', era: '구형', trim: '퍼포먼스', wheel: 21, base: null, pending: true, bat: '니켈계' },
  { model: '모델 Y', from: '2023-01', to: '2025-01', era: '구형', trim: 'RWD', wheel: 19, base: 394, src: '차주', conf: 'high', bat: 'LFP' },
  { model: '모델 Y', from: '2023-01', to: '2025-01', era: '구형', trim: 'RWD', wheel: 20, base: 364, src: '차주', conf: 'mid', bat: 'LFP' },
  { model: '모델 Y', from: '2025-02', to: '2099-12', era: '주니퍼', trim: 'RWD', wheel: 19, base: 434, src: '차주', conf: 'high', bat: 'LFP' },
  // 주니퍼 롱레인지: 예전에는 2025-02부터 계속 19인치 327마일(526)·20인치 488. 차주 새 차 값이 2025-05~06 출고 520~526, 2025-09부터 557~560(557.6·560·557의 가운데 558)이라 12-24에 나눔
  // 바뀐 달을 모르는 2025-07~08과, 값이 없는 2025-07 이후 20인치는 확인 중
  { model: '모델 Y', from: '2025-02', to: '2025-06', era: '주니퍼', trim: '롱레인지', wheel: 19, mi: 327, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 Y', from: '2025-07', to: '2025-08', era: '주니퍼', trim: '롱레인지', wheel: 19, base: null, pending: true, bat: '니켈계' },
  { model: '모델 Y', from: '2025-09', to: '2099-12', era: '주니퍼', trim: '롱레인지', wheel: 19, base: 558, src: '차주', conf: 'mid', bat: '니켈계' },
  { model: '모델 Y', from: '2025-02', to: '2025-06', era: '주니퍼', trim: '롱레인지', wheel: 20, base: 488, src: '차주', conf: 'mid', bat: '니켈계' },
  { model: '모델 Y', from: '2025-07', to: '2099-12', era: '주니퍼', trim: '롱레인지', wheel: 20, base: null, pending: true, bat: '니켈계' },
  { model: '모델 Y', from: '2025-09', to: '2099-12', era: '주니퍼', trim: '퍼포먼스', wheel: 21, base: null, bat: '니켈계' },
  // 모델 S·X: 신형 X 롱레인지 20인치만 확인, 나머지 확인 중
  { model: '모델 S', from: '2016-01', to: '2099-12', era: '', trim: '전체', wheel: null, base: null, pending: true, bat: '니켈계' },
  { model: '모델 X', from: '2016-01', to: '2023-06', era: '구형', trim: '전체', wheel: null, base: null, pending: true, bat: '니켈계' },
  { model: '모델 X', from: '2023-07', to: '2023-12', era: '신형', trim: '롱레인지', wheel: 20, mi: 348, src: 'EPA', conf: 'high', bat: '니켈계' },
  // 2024·2025년식 EPA는 335·329마일로 내려갔지만 국내 2024-09 출고 화면은 560 그대로라 차주 값을 씀
  { model: '모델 X', from: '2024-01', to: '2025-12', era: '신형', trim: '롱레인지', wheel: 20, base: 560, src: '차주', conf: 'mid', bat: '니켈계' },
  { model: '모델 X', from: '2026-01', to: '2099-12', era: '신형', trim: '롱레인지', wheel: 20, mi: 352, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 X', from: '2023-07', to: '2099-12', era: '신형', trim: '플래드', wheel: null, base: null, pending: true, bat: '니켈계' },
];
window.BASELINES.forEach(r => { if (r.mi) r.base = r.mi * 1.609344; });
