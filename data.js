// 새 차 100% 화면 기준값 (출처: 트림별_새차기준값표_v2_합본집계 '쓸 기준' 칸, 2026-12-23)
// base: 새 차 100% 화면 km. null이면 아직 기준값 없음.
// src: 'EPA' = 미국 공인값 환산, '차주' = 국내·해외 차주가 올린 새 차 100% 화면 값
// conf: 'high' = 차주 값 5건 이상이 맞음, 'mid' = 차주 값 몇 건과 맞음
// pending: true면 '확인 중'(화면≈EPA 관계를 아직 확인하는 차종)
window.BASELINES = [
  // 모델 3
  { model: '모델 3', from: '2019-11', to: '2021-12', era: '초기형', trim: '스탠다드 레인지 플러스', wheel: 18, base: 370, src: '차주', conf: 'mid' },
  { model: '모델 3', from: '2019-11', to: '2020-12', era: '초기형', trim: '롱레인지', wheel: 18, base: 500, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2019-11', to: '2020-12', era: '초기형', trim: '퍼포먼스', wheel: 20, base: 505, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2021-01', to: '2023-09', era: '리프레시', trim: '롱레인지', wheel: 18, base: 565, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 3', from: '2021-01', to: '2023-09', era: '리프레시', trim: '퍼포먼스', wheel: 20, base: null, bat: '니켈계' },
  { model: '모델 3', from: '2022-01', to: '2023-09', era: '리프레시', trim: 'RWD', wheel: 18, base: 438, src: 'EPA', conf: 'high', bat: 'LFP' },
  { model: '모델 3', from: '2023-10', to: '2025-02', era: '하이랜드', trim: 'RWD', wheel: 18, base: 438, src: 'EPA', conf: 'high', bat: 'LFP' },
  { model: '모델 3', from: '2025-03', to: '2026-10', era: '하이랜드', trim: 'RWD', wheel: 18, base: 459, src: '차주', conf: 'high', bat: 'LFP' },
  { model: '모델 3', from: '2026-11', to: '2099-12', era: '하이랜드', trim: 'RWD', wheel: null, base: 496, src: '차주', conf: 'mid' },
  { model: '모델 3', from: '2023-10', to: '2025-12', era: '하이랜드', trim: '롱레인지', wheel: 18, base: 550, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 3', from: '2023-10', to: '2025-12', era: '하이랜드', trim: '롱레인지', wheel: 19, base: 490, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2026-01', to: '2099-12', era: '하이랜드', trim: '롱레인지', wheel: 18, base: 621, src: '차주', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2024-01', to: '2099-12', era: '하이랜드', trim: '퍼포먼스', wheel: 20, base: 485, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 3', from: '2025-12', to: '2099-12', era: '하이랜드', trim: '프리미엄 롱레인지 RWD', wheel: null, base: null, bat: '니켈계' },
  // 모델 Y
  { model: '모델 Y', from: '2021-01', to: '2022-12', era: '구형', trim: '스탠다드 레인지', wheel: 19, base: 393, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 Y', from: '2021-01', to: '2021-12', era: '구형', trim: '롱레인지', wheel: 19, base: 525, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 Y', from: '2022-01', to: '2023-12', era: '구형', trim: '롱레인지', wheel: 19, base: 531, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 Y', from: '2021-01', to: '2023-12', era: '구형', trim: '퍼포먼스', wheel: 21, base: 480, src: 'EPA', conf: 'mid', bat: '니켈계' },
  // 2024-01 미국 EPA 시험법 변경: 2024 출고분 화면 기준은 확인 중
  { model: '모델 Y', from: '2024-01', to: '2025-01', era: '구형', trim: '롱레인지', wheel: 19, base: null, pending: true, bat: '니켈계' },
  { model: '모델 Y', from: '2024-01', to: '2025-01', era: '구형', trim: '퍼포먼스', wheel: 21, base: null, pending: true, bat: '니켈계' },
  { model: '모델 Y', from: '2023-01', to: '2025-01', era: '구형', trim: 'RWD', wheel: 19, base: 394, src: '차주', conf: 'high', bat: 'LFP' },
  { model: '모델 Y', from: '2023-01', to: '2025-01', era: '구형', trim: 'RWD', wheel: 20, base: 364, src: '차주', conf: 'mid', bat: 'LFP' },
  { model: '모델 Y', from: '2025-02', to: '2099-12', era: '주니퍼', trim: 'RWD', wheel: 19, base: 434, src: '차주', conf: 'high', bat: 'LFP' },
  { model: '모델 Y', from: '2025-02', to: '2099-12', era: '주니퍼', trim: '롱레인지', wheel: 19, base: 526, src: 'EPA', conf: 'mid', bat: '니켈계' },
  { model: '모델 Y', from: '2025-02', to: '2099-12', era: '주니퍼', trim: '롱레인지', wheel: 20, base: 488, src: '차주', conf: 'mid', bat: '니켈계' },
  { model: '모델 Y', from: '2025-09', to: '2099-12', era: '주니퍼', trim: '퍼포먼스', wheel: 21, base: null, bat: '니켈계' },
  // 모델 S·X: 신형 X 롱레인지 20인치만 확인(화면=EPA 560, 차주 10건), 나머지 확인 중
  { model: '모델 S', from: '2016-01', to: '2099-12', era: '', trim: '전체', wheel: null, base: null, pending: true, bat: '니켈계' },
  { model: '모델 X', from: '2016-01', to: '2023-06', era: '구형', trim: '전체', wheel: null, base: null, pending: true, bat: '니켈계' },
  { model: '모델 X', from: '2023-07', to: '2099-12', era: '신형', trim: '롱레인지', wheel: 20, base: 560, src: 'EPA', conf: 'high', bat: '니켈계' },
  { model: '모델 X', from: '2023-07', to: '2099-12', era: '신형', trim: '플래드', wheel: null, base: null, pending: true, bat: '니켈계' },
];
