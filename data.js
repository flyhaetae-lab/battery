// 새 차 100% 화면 기준값 (출처: 트림별_새차기준값표_v1, 2026-12-23)
// base: 새 차 100% 화면 km. null이면 아직 기준값 없음(제보 받는 중).
// src: 'EPA' = 미국 공인값 환산(국내 차 화면이 이 값 근처), '역산' = 차주 글에서 거꾸로 계산한 중앙값
// conf: 'high' = 차주 역산 표본과 맞음, 'mid' = 표본 적음, 'low' = 표본 없음(EPA로 추정)
window.BASELINES = [
  // 모델 3
  { model: '모델 3', from: '2019-11', to: '2020-12', era: '초기형', trim: '스탠다드 레인지 플러스', wheel: 18, base: 402, src: 'EPA', conf: 'low', n: 1 },
  { model: '모델 3', from: '2019-11', to: '2020-12', era: '초기형', trim: '롱레인지', wheel: 18, base: 509, src: 'EPA', conf: 'high', n: 5 },
  { model: '모델 3', from: '2019-11', to: '2020-12', era: '초기형', trim: '퍼포먼스', wheel: 20, base: 499, src: 'EPA', conf: 'mid', n: 2 },
  { model: '모델 3', from: '2021-01', to: '2021-12', era: '2021 리프레시', trim: '스탠다드 레인지 플러스', wheel: 18, base: 423, src: 'EPA', conf: 'low', n: 2 },
  { model: '모델 3', from: '2021-01', to: '2021-12', era: '2021 리프레시', trim: '롱레인지', wheel: 18, base: 568, src: 'EPA', conf: 'high', n: 10 },
  { model: '모델 3', from: '2021-01', to: '2021-12', era: '2021 리프레시', trim: '퍼포먼스', wheel: 20, base: 507, src: 'EPA', conf: 'low', n: 0 },
  { model: '모델 3', from: '2022-01', to: '2023-09', era: '2022~2023', trim: 'RWD (LFP)', wheel: 18, base: 438, src: 'EPA', conf: 'high', n: 3 },
  { model: '모델 3', from: '2022-01', to: '2023-09', era: '2022~2023', trim: '롱레인지', wheel: 18, base: 576, src: 'EPA', conf: 'mid', n: 6 },
  { model: '모델 3', from: '2022-01', to: '2023-09', era: '2022~2023', trim: '퍼포먼스', wheel: 20, base: 507, src: 'EPA', conf: 'low', n: 0 },
  { model: '모델 3', from: '2023-10', to: '2099-12', era: '하이랜드', trim: 'RWD (LFP)', wheel: 18, base: 438, src: 'EPA', conf: 'low', n: 0 },
  { model: '모델 3', from: '2023-10', to: '2099-12', era: '하이랜드', trim: '롱레인지 AWD', wheel: 18, base: 550, src: 'EPA', conf: 'high', n: 5 },
  { model: '모델 3', from: '2023-10', to: '2099-12', era: '하이랜드', trim: '롱레인지 AWD', wheel: 19, base: 491, src: 'EPA', conf: 'mid', n: 1 },
  { model: '모델 3', from: '2024-01', to: '2099-12', era: '하이랜드', trim: '퍼포먼스', wheel: 20, base: 482, src: 'EPA', conf: 'low', n: 0 },
  { model: '모델 3', from: '2025-12', to: '2099-12', era: '하이랜드', trim: '프리미엄 롱레인지 RWD', wheel: null, base: null, src: null, conf: null, n: 0 },
  // 모델 Y
  { model: '모델 Y', from: '2021-01', to: '2022-12', era: '초기형', trim: '스탠다드 레인지', wheel: 19, base: 393, src: 'EPA', conf: 'mid', n: 3 },
  { model: '모델 Y', from: '2021-01', to: '2021-12', era: '초기형', trim: '롱레인지', wheel: 19, base: 525, src: 'EPA', conf: 'high', n: 12 },
  { model: '모델 Y', from: '2022-01', to: '2022-12', era: '초기형', trim: '롱레인지', wheel: 19, base: 531, src: 'EPA', conf: 'high', n: 12 },
  { model: '모델 Y', from: '2021-01', to: '2022-12', era: '초기형', trim: '퍼포먼스', wheel: 21, base: 488, src: 'EPA', conf: 'mid', n: 3 },
  { model: '모델 Y', from: '2023-01', to: '2025-01', era: '2023~2024', trim: 'RWD (LFP)', wheel: 19, base: 402, src: '역산', conf: 'high', n: 9 },
  { model: '모델 Y', from: '2023-01', to: '2025-01', era: '2023~2024', trim: '롱레인지', wheel: 19, base: 531, src: 'EPA', conf: 'low', n: 1 },
  { model: '모델 Y', from: '2023-01', to: '2025-01', era: '2023~2024', trim: '퍼포먼스', wheel: 21, base: 488, src: 'EPA', conf: 'low', n: 1 },
  { model: '모델 Y', from: '2025-02', to: '2099-12', era: '주니퍼', trim: 'RWD (LFP)', wheel: 19, base: null, src: null, conf: null, n: 0 },
  { model: '모델 Y', from: '2025-02', to: '2099-12', era: '주니퍼', trim: '롱레인지 AWD', wheel: 19, base: 526, src: 'EPA', conf: 'mid', n: 1 },
  { model: '모델 Y', from: '2025-09', to: '2099-12', era: '주니퍼', trim: '퍼포먼스', wheel: 21, base: 492, src: 'EPA', conf: 'low', n: 0 },
  // 모델 S·X
  { model: '모델 S', from: '2016-01', to: '2021-12', era: '구형', trim: '롱레인지 / 퍼포먼스', wheel: null, base: null, src: null, conf: null, n: 0 },
  { model: '모델 S', from: '2023-07', to: '2099-12', era: '신형', trim: '롱레인지', wheel: 19, base: 652, src: 'EPA', conf: 'low', n: 0 },
  { model: '모델 S', from: '2023-07', to: '2099-12', era: '신형', trim: '플래드', wheel: 19, base: 637, src: 'EPA', conf: 'low', n: 0 },
  { model: '모델 S', from: '2023-07', to: '2099-12', era: '신형', trim: '플래드', wheel: 21, base: 560, src: 'EPA', conf: 'low', n: 0 },
  { model: '모델 X', from: '2016-01', to: '2021-12', era: '구형', trim: '롱레인지 / 퍼포먼스', wheel: null, base: null, src: null, conf: null, n: 0 },
  { model: '모델 X', from: '2023-07', to: '2099-12', era: '신형', trim: '롱레인지', wheel: 20, base: 565, src: 'EPA', conf: 'mid', n: 2 },
  { model: '모델 X', from: '2023-07', to: '2099-12', era: '신형', trim: '플래드', wheel: 20, base: 539, src: 'EPA', conf: 'low', n: 0 },
];
