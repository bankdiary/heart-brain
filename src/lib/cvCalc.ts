export const YEARS = 10;
export const MAN = 10000;
export const SP_RATE = 0.05; // 산정특례: 급여 진료비의 5%
export const IN_RATE = 0.2; // 일반 입원: 급여 진료비의 20%
export const SP_DAYS = 30; // 심뇌혈관 산정특례는 한 번 입원에 최대 30일

export type DiseaseGroup = 'brain' | 'heart';
export type DiseaseId = 'infarct' | 'ich' | 'ami' | 'angina';
export type Phase = 'first' | 'recur';
export type TreatmentItemKey = 'acute' | 'tpa' | 'evt' | 'crani' | 'pci1' | 'pci2' | 'cabg' | 'rehab';
export type AcuteOptionKey = 'none' | 'tpa' | 'evt' | 'crani' | 'pci1' | 'pci2' | 'cabg';
export type DxKey = 'dxCere' | 'dxStroke' | 'dxHem' | 'dxIHD' | 'dxAMI';
export type InsKey =
  | DxKey
  | 'surgCere'
  | 'surgHeart'
  | 'thrombo'
  | 'major2'
  | 'careIns';

export interface CapTier {
  id: string;
  label: string;
  cap: number;
}

export interface DxCoverage {
  key: DxKey;
  label: string;
  range: string;
  group: DiseaseGroup;
}

export interface TreatmentTemplate {
  name: string;
  kind: 'acute' | 'tpa' | 'evt' | 'crani' | 'pci' | 'cabg' | 'rehab';
  surg?: boolean;
  interv?: boolean;
  g?: number;
  n?: number;
  days?: number;
  icu?: number;
  monthly?: number;
  monthlyN?: number;
  months?: number;
  src: string;
}

export interface PhaseSelection {
  acute: AcuteOptionKey[];
  rehab: number;
}

export interface DiseaseSpec {
  id: DiseaseId;
  name: string;
  code: string;
  group: DiseaseGroup;
  base: number;
  baseYear: number;
  baseSrc: string;
  days: number;
  icu: number;
  dxKeys: DxKey[];
  opts: AcuteOptionKey[];
  multi: boolean;
  rehab: boolean;
  months: [number, number];
  first: PhaseSelection;
  recur: PhaseSelection;
}

export interface SilsonPlan {
  gen: number;
  label: string;
  rg: number;
  rn: number;
  limA: number;
  limN: number;
  perVisit: number;
  dedG: number;
  dedN: number;
  outRate: boolean;
  stopA: number;
  stopN: number;
  split: boolean;
}

export interface TreatmentCard {
  id: string;
  item: TreatmentItemKey;
  phase: Phase;
  name: string;
  kind: TreatmentTemplate['kind'];
  surg: boolean;
  interv: boolean;
  g: number;
  n: number;
  days: number;
  icu: number;
  src: string;
  sp?: boolean;
  spTouched?: boolean;
  monthly?: number;
  monthlyN?: number;
  months?: number;
}

export interface IntegConfig {
  total: number;
  limit: number;
  surg: number;
  interv: number;
  thrombo: number;
  icu: number;
}

export interface InsuranceInput {
  dxCere?: number;
  dxStroke?: number;
  dxHem?: number;
  dxIHD?: number;
  dxAMI?: number;
  surgCere?: number;
  surgHeart?: number;
  thrombo?: number;
  thromboMode?: 'first' | 'yearly';
  major2?: number;
  careIns?: number;
  integ?: IntegConfig | null;
}

export interface CalcInput {
  disease: DiseaseId;
  recur: boolean;
  recurYear: number;
  cap: number;
  monthly: number;
  m1: number;
  m2: number;
  careDaily: number;
  cards: TreatmentCard[];
  silson: SilsonPlan | null;
  ins: InsuranceInput;
}

export interface PayoutItem {
  key: string;
  label: string;
  amt: number;
}

export interface MissItem {
  key: string;
  label: string;
  why: 'none' | 'used' | 'scope' | 'evtOnly';
  year?: number;
  range?: string;
}

export interface CalcStep {
  no: number;
  y: number;
  type: 'treat' | 'living';
  phase: Phase | null;
  name: string;
  cardId: string | null;
  kind: TreatmentTemplate['kind'] | null;
  G: number;
  N: number;
  copay: number;
  care: number;
  living: number;
  days: number;
  careDays: number;
  icu: number;
  rate: number;
  sp: boolean;
  months?: number;
  pays: PayoutItem[];
  misses: MissItem[];
  silson: number;
  own: number;
  benefit: number;
  balance: number;
}

export interface CalcYearRow {
  y: number;
  G: number;
  N: number;
  days: number;
  copayRaw: number;
  copay: number;
  care: number;
  living: number;
  silson: number;
  dx: number;
  fixed: number;
  major: number;
  integ: number;
  careIns: number;
  medical: number;
  need: number;
  benefit: number;
  gap: number;
  isFirst: boolean;
  isRecur: boolean;
}

export interface CalcNotes {
  capYears: Array<{ y: number; raw: number; copay: number }>;
  limitYears: Array<{ y: number; over: number; split: boolean }>;
  ownIn4: number;
  spOver: Array<{ phase: Phase; y: number; days: number }>;
  rehabCopay: number;
  integCut: number;
  careInsBlocked: boolean;
}

export interface CalcResult {
  rows: CalcYearRow[];
  steps: CalcStep[];
  total: {
    G: number;
    N: number;
    days: number;
    copayRaw: number;
    copay: number;
    care: number;
    living: number;
    silson: number;
    dx: number;
    fixed: number;
    major: number;
    integ: number;
    careIns: number;
    medical: number;
    need: number;
    benefit: number;
    gap: number;
    hospital: number;
    nhis: number;
    balance: number;
    integTotal: number;
  };
  notes: CalcNotes;
  adm: {
    first: { days: number; icu: number; sp: boolean; f: number };
    recur: { days: number; icu: number; sp: boolean; f: number } | null;
  };
  R: number;
  disease: DiseaseSpec;
  silson: SilsonPlan | null;
}

// ── 숫자 & 한국어 조사 도구 ──────────────────────────────────
export function num(s: unknown): number {
  if (typeof s === 'number') return isFinite(s) ? s : NaN;
  if (s == null) return NaN;
  const t = String(s)
    .replace(/[,\s]/g, '')
    .replace(/[０-９．]/g, (c) => (c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 0xfee0)));
  if (!/^[-+]?(\d+(\.\d*)?|\.\d+)$/.test(t)) return NaN;
  return parseFloat(t);
}

const nudge = (v: number) => Math.abs(v) * 2e-15 + 1e-9;

export function roundWon(v: number): number {
  const s = v < 0 ? -1 : 1;
  const a = Math.abs(v);
  return s * Math.floor(a + 0.5 + nudge(a));
}

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const nz = (v: number | undefined | null): number => (v != null && isFinite(v) && v > 0 ? v : 0);

export function comma(n: number): string {
  const neg = n < 0;
  const s = String(Math.abs(Math.round(n)));
  return (neg ? '-' : '') + s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function fmtMan(v: number): string {
  const w = roundWon(v);
  if (Math.abs(w) < 100000) return comma(w) + '원';
  const neg = w < 0;
  const m = Math.floor(Math.abs(w) / 10000 + 0.5);
  const eok = Math.floor(m / 10000);
  const man = m % 10000;
  const parts: string[] = [];
  if (eok) parts.push(comma(eok) + '억');
  if (man) parts.push(comma(man) + '만');
  return (neg ? '-' : '') + parts.join(' ') + ' 원';
}

export function fmtManApprox(v: number): string {
  const w = roundWon(v);
  if (Math.abs(w) < 100000) return fmtMan(w);
  const m = Math.floor(Math.abs(w) / 10000 + 0.5) * 10000;
  return (m === Math.abs(w) ? '' : '약 ') + fmtMan(w);
}

export function manTxt(v: number): string {
  const x = v / MAN;
  return Number.isInteger(x) ? String(x) : String(Math.round(x * 10000) / 10000);
}

export function wonOf(s: string): number {
  const x = num(s);
  return isFinite(x) && x >= 0 ? Math.round(x * MAN) : NaN;
}

export function josa(word: string, a: string, b: string): string {
  const w = String(word)
    .replace(/\s*\([^)]*\)\s*$/, '')
    .trim();
  const c = w.charCodeAt(w.length - 1);
  if (!(c >= 0xac00 && c <= 0xd7a3)) {
    const ch = w.slice(-1).toUpperCase();
    if ('LMNR013678'.includes(ch)) return a;
    if (/[A-Z2459]/.test(ch)) return b;
    return a + '(' + b + ')';
  }
  const j = (c - 0xac00) % 28;
  if (a === '으로') return j === 0 || j === 8 ? '로' : '으로';
  return j ? a : b;
}

// ── 기준 자료 ──────────────────────────────────────────────
export const CAPS: CapTier[] = [
  { id: 'q1', label: '1분위 (소득 하위 10%)', cap: 900000 },
  { id: 'q23', label: '2~3분위', cap: 1120000 },
  { id: 'q45', label: '4~5분위', cap: 1730000 },
  { id: 'q67', label: '6~7분위 (중간)', cap: 3260000 },
  { id: 'q8', label: '8분위', cap: 4460000 },
  { id: 'q9', label: '9분위', cap: 5360000 },
  { id: 'q10', label: '10분위 (소득 상위 10%)', cap: 8430000 },
];

export const DX: DxCoverage[] = [
  { key: 'dxCere', label: '뇌혈관질환 진단비', range: 'I60~I69', group: 'brain' },
  { key: 'dxStroke', label: '뇌졸중 진단비', range: 'I60~I63·I65~I66', group: 'brain' },
  { key: 'dxHem', label: '뇌출혈 진단비', range: 'I60~I62', group: 'brain' },
  { key: 'dxIHD', label: '허혈성심장질환 진단비', range: 'I20~I25', group: 'heart' },
  { key: 'dxAMI', label: '급성심근경색 진단비', range: 'I21~I23', group: 'heart' },
];

export const TPL: Record<TreatmentItemKey, TreatmentTemplate> = {
  acute: { name: '급성기 입원', kind: 'acute', g: 0, n: 0, days: 14, icu: 0, src: '' },
  tpa: {
    name: '혈전용해제 투여',
    kind: 'tpa',
    g: 0,
    n: 0,
    days: 0,
    icu: 0,
    src: '급여 약제: 급성기 입원 진료비에 포함',
  },
  evt: {
    name: '혈전제거술',
    kind: 'evt',
    interv: true,
    g: 750 * MAN,
    n: 0,
    days: 0,
    icu: 0,
    src: '혈전제거술 환자 급성기 평균 진료비 약 1,120만 원(국내 연구)에서 뇌경색 1인당 진료비 370만 원을 뺀 금액',
  },
  crani: {
    name: '개두술(혈종 제거·감압)',
    kind: 'crani',
    surg: true,
    g: 0,
    n: 0,
    days: 0,
    icu: 0,
    src: '뇌내출혈 1인당 진료비 1,017만 원에 수술 비용이 평균으로 들어 있음',
  },
  pci1: {
    name: '스텐트 시술(혈관 1개)',
    kind: 'pci',
    interv: true,
    g: 735 * MAN,
    n: 0,
    days: 0,
    icu: 0,
    src: '관상동맥성형술(단일혈관) 입원 평균 856만 원(심평원, 2021.11)에서 기본 진료비 121만 원을 뺀 금액',
  },
  pci2: {
    name: '스텐트 시술(혈관 여러 개)',
    kind: 'pci',
    interv: true,
    g: 1088 * MAN,
    n: 0,
    days: 0,
    icu: 0,
    src: '관상동맥성형술(다발혈관) 입원 평균 1,209만 원(심평원, 2021.11)에서 기본 진료비 121만 원을 뺀 금액',
  },
  cabg: {
    name: '관상동맥우회술',
    kind: 'cabg',
    surg: true,
    g: 2250 * MAN,
    n: 0,
    days: 12,
    icu: 3,
    src: '관상동맥우회술 입원 평균 2,371만 원·18일(심평원, 2021.11)에서 기본 진료비 121만 원을 뺀 금액',
  },
  rehab: {
    name: '회복기 재활 입원',
    kind: 'rehab',
    monthly: 450 * MAN,
    monthlyN: 0,
    months: 3,
    src: '재활병원 한 달 병원비 300만~700만 원(보도된 범위)의 중간값으로 가정. 재활의료기관은 뇌졸중 최대 180일 입원',
  },
};

export const OPT_ORDER: Array<Exclude<AcuteOptionKey, 'none'>> = ['tpa', 'evt', 'crani', 'pci1', 'pci2', 'cabg'];

export const OPT_LABELS: Record<AcuteOptionKey, string> = {
  none: '약물치료만',
  tpa: '혈전용해제',
  evt: '혈전제거술',
  crani: '개두술',
  pci1: '스텐트(혈관 1개)',
  pci2: '스텐트(여러 개)',
  cabg: '관상동맥우회술',
};

export const REHAB_OPTS: Array<[number, string]> = [
  [0, '안 함'],
  [1, '1개월'],
  [3, '3개월'],
  [6, '6개월'],
];

export const DISEASES: DiseaseSpec[] = [
  {
    id: 'infarct',
    name: '뇌경색',
    code: 'I63',
    group: 'brain',
    base: 3700000,
    baseYear: 2022,
    baseSrc: '건강보험공단 뇌경색 1인당 진료비 370만 원(2022)',
    days: 14,
    icu: 3,
    dxKeys: ['dxCere', 'dxStroke'],
    opts: ['tpa', 'evt'],
    multi: true,
    rehab: true,
    months: [12, 6],
    first: { acute: ['tpa', 'evt'], rehab: 3 },
    recur: { acute: ['tpa'], rehab: 3 },
  },
  {
    id: 'ich',
    name: '뇌출혈',
    code: 'I61',
    group: 'brain',
    base: 10170000,
    baseYear: 2021,
    baseSrc: '건강보험공단 뇌내출혈 1인당 진료비 1,017만 원(2021)',
    days: 21,
    icu: 7,
    dxKeys: ['dxCere', 'dxStroke', 'dxHem'],
    opts: ['none', 'crani'],
    multi: false,
    rehab: true,
    months: [12, 6],
    first: { acute: ['crani'], rehab: 6 },
    recur: { acute: [], rehab: 3 },
  },
  {
    id: 'ami',
    name: '급성심근경색',
    code: 'I21',
    group: 'heart',
    base: 1209000,
    baseYear: 2022,
    baseSrc: '심평원 허혈성심장질환 1인당 진료비 121만 원(2022)',
    days: 7,
    icu: 2,
    dxKeys: ['dxIHD', 'dxAMI'],
    opts: ['none', 'pci1', 'pci2', 'cabg'],
    multi: false,
    rehab: false,
    months: [3, 3],
    first: { acute: ['pci2'], rehab: 0 },
    recur: { acute: ['cabg'], rehab: 0 },
  },
  {
    id: 'angina',
    name: '협심증',
    code: 'I20',
    group: 'heart',
    base: 1209000,
    baseYear: 2022,
    baseSrc: '심평원 허혈성심장질환 1인당 진료비 121만 원(2022)',
    days: 6,
    icu: 0,
    dxKeys: ['dxIHD'],
    opts: ['none', 'pci1', 'pci2', 'cabg'],
    multi: false,
    rehab: false,
    months: [1, 1],
    first: { acute: ['pci1'], rehab: 0 },
    recur: { acute: ['pci2'], rehab: 0 },
  },
];

const INF = Infinity;

export const SILSON: Record<number, SilsonPlan | null> = {
  0: null,
  1: {
    gen: 1,
    label: '1세대 (~2009.9)',
    rg: 0,
    rn: 0,
    limA: 5000 * MAN,
    limN: 0,
    perVisit: 10 * MAN,
    dedG: 1 * MAN,
    dedN: 1 * MAN,
    outRate: false,
    stopA: INF,
    stopN: INF,
    split: false,
  },
  2: {
    gen: 2,
    label: '2세대 (2009.10~2017.3)',
    rg: 0.1,
    rn: 0.1,
    limA: 5000 * MAN,
    limN: 0,
    perVisit: 20 * MAN,
    dedG: 2 * MAN,
    dedN: 2 * MAN,
    outRate: false,
    stopA: 200 * MAN,
    stopN: INF,
    split: false,
  },
  3: {
    gen: 3,
    label: '3세대 (2017.4~2021.6)',
    rg: 0.1,
    rn: 0.2,
    limA: 5000 * MAN,
    limN: 0,
    perVisit: 20 * MAN,
    dedG: 2 * MAN,
    dedN: 2 * MAN,
    outRate: true,
    stopA: 200 * MAN,
    stopN: INF,
    split: false,
  },
  4: {
    gen: 4,
    label: '4세대 (2021.7~2026.4)',
    rg: 0.2,
    rn: 0.3,
    limA: 5000 * MAN,
    limN: 5000 * MAN,
    perVisit: 20 * MAN,
    dedG: 2 * MAN,
    dedN: 3 * MAN,
    outRate: true,
    stopA: 200 * MAN,
    stopN: INF,
    split: true,
  },
  5: {
    gen: 5,
    label: '5세대 (2026.5~)',
    rg: 0.2,
    rn: 0.3,
    limA: 5000 * MAN,
    limN: 5000 * MAN,
    perVisit: 20 * MAN,
    dedG: 2 * MAN,
    dedN: 3 * MAN,
    outRate: true,
    stopA: 200 * MAN,
    stopN: 500 * MAN,
    split: true,
  },
};

export const SILSON_HINTS: Record<number, string> = {
  0: '실손이 없으면 병원비를 모두 정액 보험과 내 돈으로 냅니다.',
  1: '2009년 9월까지 가입. 입원 자기부담이 거의 없습니다.',
  2: '2009년 10월~2017년 3월 가입. 입원 자기부담은 1년 200만 원까지만 냅니다(급여+비급여).',
  3: '2017년 4월~2021년 6월 가입. 입원 자기부담은 1년 200만 원까지(급여+비급여). 표준형이면 급여 20%로 바꾸세요.',
  4: '2021년 7월~2026년 4월 가입. 비급여 입원은 30%를 상한 없이 냅니다.',
  5: '2026년 5월부터 가입. 급여 입원 자기부담은 1년 200만 원까지, 중증 비급여 입원은 1년 500만 원까지입니다.',
};

export const LABEL: Record<string, string> = {
  dxCere: '뇌혈관질환 진단비',
  dxStroke: '뇌졸중 진단비',
  dxHem: '뇌출혈 진단비',
  dxIHD: '허혈성심장질환 진단비',
  dxAMI: '급성심근경색 진단비',
  surgCere: '뇌혈관질환 수술비',
  surgHeart: '허혈성심장질환 수술비',
  thrombo: '혈전용해치료비',
  major2: '2대질환 주요치료비',
  integ: '통합 심뇌치료비',
  careIns: '간병인 사용일당',
  silson: '실손',
};

export const CAT: Record<string, 'dx' | 'fixed' | 'major' | 'integ' | 'careIns' | 'silson'> = {
  dxCere: 'dx',
  dxStroke: 'dx',
  dxHem: 'dx',
  dxIHD: 'dx',
  dxAMI: 'dx',
  surgCere: 'fixed',
  surgHeart: 'fixed',
  thrombo: 'fixed',
  major2: 'major',
  integ: 'integ',
  careIns: 'careIns',
  silson: 'silson',
};

export const INTEG_DEFAULT_STR: Record<keyof IntegConfig, string> = {
  total: '100000',
  limit: '10000',
  surg: '2000',
  interv: '1000',
  thrombo: '1000',
  icu: '500',
};

export const INS_KEYS: InsKey[] = [
  'dxCere',
  'dxStroke',
  'dxHem',
  'dxIHD',
  'dxAMI',
  'surgCere',
  'surgHeart',
  'thrombo',
  'major2',
  'careIns',
];

export interface FactBlock {
  t: string;
  stack?: Array<[string, number]>;
  pct?: Array<[string, number]>;
  count?: Array<[string, number]>;
  days?: Array<[string, number]>;
  money?: Array<[string, number]>;
  unit?: string;
  hot?: number;
  note: string;
  src: string;
}

export interface FactTabData {
  lead: string;
  tiles: Array<[string, string, string]>;
  tilesSrc: string;
  blocks: FactBlock[];
  go: DiseaseId;
  goLabel: string;
}

export const FACTS: Record<DiseaseGroup, FactTabData> = {
  brain: {
    lead: '뇌졸중은 하루 310명꼴로 생기고, 그중 넷에 하나는 재발입니다.',
    tiles: [
      ['하루 310명', '뇌졸중 새로 발생', '2023년 11만 3,098건'],
      ['4건 중 1건', '재발한 뇌졸중', '25.3%, 2014년보다 늘어남'],
      ['5명 중 1명', '1년 안에 사망', '19.8%, 65세 이상은 31.2%'],
    ],
    tilesSrc: '질병관리청 2023 심뇌혈관질환 발생통계',
    blocks: [
      {
        t: '뇌졸중 환자 대부분은 뇌경색',
        stack: [
          ['뇌경색', 44.1],
          ['뇌출혈', 8.6],
        ],
        unit: '만 명',
        note: '뇌출혈 진단비만 있으면 뇌졸중 환자 5명 중 4명꼴인 뇌경색은 받지 못합니다.',
        src: '진료 인원, 국민건강보험공단(2015)',
      },
      {
        t: '늦게 도착하면 막힌 혈관을 뚫을 기회가 사라집니다',
        pct: [
          ['증상 3시간 30분 안에 병원 도착', 26.2],
          ['혈전제거술 받음', 10.1],
          ['혈전용해제(정맥) 받음', 6.1],
        ],
        note: '뇌경색이 오면 1분마다 뇌세포 약 190만 개가 죽습니다. 4시간 30분이 지나면 혈전용해제를 쓸 수 없고, 6시간이 지나면 혈전제거술도 일부 환자만 받을 수 있습니다. 혈관을 못 뚫으면 죽은 뇌만큼 한쪽 마비·언어장애·삼킴장애가 남아, 긴 재활과 간병으로 이어집니다. 뇌졸중이 성인 장애 원인 1위인 이유입니다. 혈관을 뚫는 치료를 받는 사람은 16.3%뿐이라 혈전용해치료비 하나로는 대비가 좁습니다.',
        src: '대한뇌졸중학회 뇌졸중 팩트시트 2024(2022년 자료), 경희대병원 신경과 칼럼, 대한뇌졸중학회(2025)',
      },
      {
        t: '후유증이 의료비를 가릅니다',
        money: [
          ['발병 전 1년 의료비', 760],
          ['발병 첫해 의료비', 3300],
          ['5년 의료비 · 후유증 없음', 4700],
          ['5년 의료비 · 걷기·일상생활 어려움', 24000],
        ],
        note: '같은 뇌경색이라도 후유증이 남으면 5년 의료비가 5배로 늘어납니다. 재활 입원과 간병이 길어지기 때문입니다.',
        src: '분당서울대병원 연구(2020), 건강보험 청구자료 기준 총의료비',
      },
      {
        t: '입원하면 누가 돌보나',
        pct: [
          ['간병인·가족이 직접 간병한 입원 환자', 59.9],
          ['간호·간병통합병동 병상', 34.4],
        ],
        hot: 0,
        note: '간병인을 쓰면 한 달 평균 370만 원이 듭니다. 실손은 간병비를 주지 않아 진단비·간병인 일당으로 대비해야 합니다.',
        src: '사적 간병률(2023)·통합병동 병상(2025.6): 병원간호사회 심포지엄, 간병비: 한국보건사회연구원',
      },
    ],
    go: 'infarct',
    goLabel: '뇌경색으로 계산해 보기',
  },
  heart: {
    lead: '심근경색은 하루 95명꼴로 생기고, 재발 비율이 2014년보다 크게 늘었습니다.',
    tiles: [
      ['하루 95명', '심근경색 새로 발생', '2023년 3만 4,768건'],
      ['10건 중 1건', '재발한 심근경색', '9.6%, 2014년보다 6.5%p 늘어남'],
      ['6명 중 1명', '1년 안에 사망', '16.1%, 30일 안 8.9%'],
    ],
    tilesSrc: '질병관리청 2023 심뇌혈관질환 발생통계',
    blocks: [
      {
        t: '심장질환으로 진료받는 사람',
        count: [
          ['허혈성심장질환(협심증·심근경색 등)', 102.8],
          ['부정맥', 46.4],
        ],
        unit: '만 명',
        note: '급성심근경색 진단비는 허혈성심장질환 중 I21~I23만 받습니다. 협심증은 허혈성심장질환 진단비로, 부정맥은 순환계 담보로 대비합니다.',
        src: '건강보험심사평가원(2022)',
      },
      {
        t: '한 번 입원하는 기간',
        days: [
          ['스텐트 시술(혈관 1개)', 6.1],
          ['스텐트 시술(혈관 여러 개)', 6.8],
          ['관상동맥우회술', 18.1],
        ],
        unit: '일',
        note: '시술은 대부분 1주일 안에 끝납니다. 병원비보다 일을 쉬는 기간과 재시술이 더 큰 부담이 됩니다.',
        src: '건강보험심사평가원 입원 평균(2021.11)',
      },
      {
        t: '한 번 입원하는 병원비(건강보험 부담 포함 총액)',
        money: [
          ['스텐트 시술(혈관 1개)', 856],
          ['스텐트 시술(혈관 여러 개)', 1209],
          ['관상동맥우회술', 2371],
        ],
        note: '산정특례로 본인은 5%만 내지만, 30일이 넘는 입원과 재시술 때마다 다시 냅니다.',
        src: '건강보험심사평가원 입원 평균(2021.11)',
      },
    ],
    go: 'ami',
    goLabel: '급성심근경색으로 계산해 보기',
  },
};

// ── 치료 과정 → 단계 카드 ──────────────────────────────────
let seq = 0;

export function diseaseOf(id: DiseaseId): DiseaseSpec {
  const d = DISEASES.find((x) => x.id === id);
  if (!d) throw new Error('unknown disease ' + id);
  return d;
}

export function spDefault(d: DiseaseSpec, acuteSel?: AcuteOptionKey[]): boolean {
  if (d.group === 'brain') return true;
  return (acuteSel || []).some((k) => k !== 'none' && k !== 'tpa');
}

export function makeCard(
  item: TreatmentItemKey,
  phase: Phase,
  d: DiseaseSpec,
  sel?: PhaseSelection
): TreatmentCard {
  const b = TPL[item];
  if (!b) throw new Error('unknown template ' + item);
  const c: TreatmentCard = {
    id: 'c' + ++seq,
    item,
    phase,
    name: b.name,
    kind: b.kind,
    surg: !!b.surg,
    interv: !!b.interv,
    g: b.g || 0,
    n: b.n || 0,
    days: b.days || 0,
    icu: b.icu || 0,
    src: b.src,
  };
  if (item === 'acute') {
    c.g = d.base;
    c.days = d.days;
    c.icu = d.icu;
    c.src = d.baseSrc;
    c.sp = spDefault(d, sel && sel.acute);
    c.spTouched = false;
  }
  if (item === 'rehab') {
    c.monthly = b.monthly;
    c.monthlyN = b.monthlyN;
    c.months = (sel && sel.rehab) || b.months;
  }
  return c;
}

export function itemsOf(d: DiseaseSpec, sel: PhaseSelection): TreatmentItemKey[] {
  const out: TreatmentItemKey[] = ['acute'];
  for (const k of OPT_ORDER) {
    if ((sel.acute || []).includes(k) && d.opts.includes(k)) {
      out.push(k);
    }
  }
  if (d.rehab && sel.rehab > 0) out.push('rehab');
  return out;
}

function cloneProc(p: PhaseSelection): PhaseSelection {
  return { acute: p.acute.slice(), rehab: p.rehab };
}

export function defaultProcess(id: DiseaseId): Record<Phase, PhaseSelection> {
  const d = diseaseOf(id);
  return { first: cloneProc(d.first), recur: cloneProc(d.recur) };
}

export type CardStore = Record<Phase, Partial<Record<TreatmentItemKey, TreatmentCard>>>;

export function cardsFor(
  id: DiseaseId,
  proc: Record<Phase, PhaseSelection>,
  store?: CardStore
): TreatmentCard[] {
  const d = diseaseOf(id);
  const out: TreatmentCard[] = [];
  for (const ph of ['first', 'recur'] as Phase[]) {
    const sel = proc[ph];
    for (const it of itemsOf(d, sel)) {
      let c = store && store[ph] && store[ph][it];
      if (!c) {
        c = makeCard(it, ph, d, sel);
        if (store) {
          store[ph] = store[ph] || {};
          store[ph][it] = c;
        }
      }
      if (it === 'rehab') c.months = sel.rehab;
      if (it === 'acute' && !c.spTouched) c.sp = spDefault(d, sel.acute);
      out.push(c);
    }
  }
  return out;
}

// ── 실손 1년 치 계산 ──────────────────────────────────────────
export interface SilsonComp {
  g: number;
  n: number;
  inpatient: boolean;
  visits: number;
}

export function silsonYear(comps: SilsonComp[], P: SilsonPlan | null) {
  const out = { pay: 0, payA: 0, payN: 0, capA: 0, capN: 0, ownIn: 0 };
  if (!P) return out;
  const rg = clamp(P.rg, 0, 1);
  const rn = clamp(P.rn, 0, 1);

  if (!P.split) {
    let tot = 0;
    let cop = 0;
    let outPay = 0;
    for (const c of comps) {
      if (c.inpatient) {
        tot += c.g + c.n;
        cop += rg * c.g + rn * c.n;
      } else if (c.g + c.n > 0) {
        const v = Math.max(1, c.visits);
        const gv = c.g / v;
        const nv = c.n / v;
        const ded = Math.max(P.dedG, P.outRate ? rg * gv + rn * nv : 0);
        outPay += v * clamp(gv + nv - ded, 0, P.perVisit);
      }
    }
    const own = Math.min(cop, P.stopA);
    const inPay = tot - own;
    out.capA = Math.max(0, inPay - P.limA);
    out.ownIn = own;
    out.payA = Math.min(inPay, P.limA) + outPay;
    out.pay = out.payA;
    return out;
  }

  let gIn = 0;
  let nIn = 0;
  let gOut = 0;
  let nOut = 0;
  for (const c of comps) {
    if (c.inpatient) {
      gIn += c.g;
      nIn += c.n;
    } else {
      const v = Math.max(1, c.visits);
      const gv = c.g / v;
      const nv = c.n / v;
      if (gv > 0) gOut += v * clamp(gv - Math.max(P.dedG, rg * gv), 0, P.perVisit);
      if (nv > 0) nOut += v * clamp(nv - Math.max(P.dedN, rn * nv), 0, P.perVisit);
    }
  }
  const gPay = gIn - Math.min(rg * gIn, P.stopA) + gOut;
  const nOwn = Math.min(rn * nIn, P.stopN);
  const nPay = nIn - nOwn + nOut;
  out.capA = Math.max(0, gPay - P.limA);
  out.capN = Math.max(0, nPay - P.limN);
  out.ownIn = nOwn;
  out.payA = Math.min(gPay, P.limA);
  out.payN = Math.min(nPay, P.limN);
  out.pay = out.payA + out.payN;
  return out;
}

// ── 본 계산 ───────────────────────────────────────────────────
export function compute(inp: CalcInput): CalcResult {
  const d = diseaseOf(inp.disease);
  const R = inp.recur ? clamp(Math.round(inp.recurYear) || 3, 2, 5) : 0;
  const cap = nz(inp.cap);
  const P = inp.silson || null;
  const I = inp.ins || {};
  const A = (k: Exclude<InsKey, never>) => nz(I[k]);
  const ig = I.integ || null;
  const IA = (k: keyof IntegConfig) => (ig ? nz(ig[k]) : 0);
  const careDaily = nz(inp.careDaily);
  const surgKey: 'surgCere' | 'surgHeart' = d.group === 'brain' ? 'surgCere' : 'surgHeart';
  const groupDx = DX.filter((x) => x.group === d.group);

  const byPhase: Record<Phase, TreatmentCard[]> = { first: [], recur: [] };
  for (const c of inp.cards || []) {
    if (c.phase === 'recur' && !R) continue;
    byPhase[c.phase].push(c);
  }

  const admOf = (ph: Phase) => {
    const cs = byPhase[ph].filter((c) => c.kind !== 'rehab');
    const days = cs.reduce((a, c) => a + Math.round(nz(c.days)), 0);
    const icu = cs.reduce((a, c) => a + Math.round(nz(c.icu)), 0);
    const acute = cs.find((c) => c.kind === 'acute');
    const sp = !!(acute && acute.sp);
    const f = days > 0 ? Math.min(SP_DAYS, days) / days : 1;
    return { days, icu: Math.min(icu, days), sp, f };
  };

  const adm = { first: admOf('first'), recur: R ? admOf('recur') : null };

  const off = new Array<boolean>(YEARS * 12).fill(false);
  const mark = (from: number, months: number) => {
    const m = Math.max(0, Math.round(months) || 0);
    for (let k = from; k < from + m && k < off.length; k++) off[k] = true;
  };
  mark(0, inp.m1);
  if (R) mark(12 * (R - 1), inp.m2);
  const offMonths = (y: number) => {
    let m = 0;
    for (let k = 12 * (y - 1); k < 12 * y; k++) if (off[k]) m++;
    return m;
  };

  const firstPaid: Record<string, number> = {};
  const yearPaid: Record<string, number> = {};
  const steps: CalcStep[] = [];
  const rows: CalcYearRow[] = [];
  const notes: CalcNotes = {
    capYears: [],
    limitYears: [],
    ownIn4: 0,
    spOver: [],
    rehabCopay: 0,
    integCut: 0,
    careInsBlocked: false,
  };

  let balance = 0;
  let no = 0;
  let integTotal = 0;

  for (let y = 1; y <= YEARS; y++) {
    type SeqEntry = { type: 'treat'; card: TreatmentCard; phase: Phase } | { type: 'living'; months: number };
    const seqY: SeqEntry[] = [];
    const phases: Phase[] = [];
    if (y === 1) phases.push('first');
    if (R && y === R) phases.push('recur');
    for (const ph of phases) {
      for (const c of byPhase[ph]) seqY.push({ type: 'treat', card: c, phase: ph });
    }
    const months = offMonths(y);
    if (months > 0) seqY.push({ type: 'living', months });

    let cumCop = 0;
    let copPrevExact = 0;
    let copPrevR = 0;
    let silPrevR = 0;
    let integYear = 0;
    const comps: SilsonComp[] = [];
    let majorDone = false;

    const row: CalcYearRow = {
      y,
      G: 0,
      N: 0,
      days: 0,
      copayRaw: 0,
      copay: 0,
      care: 0,
      living: 0,
      silson: 0,
      dx: 0,
      fixed: 0,
      major: 0,
      integ: 0,
      careIns: 0,
      medical: 0,
      need: 0,
      benefit: 0,
      gap: 0,
      isFirst: y === 1,
      isRecur: !!R && y === R,
    };

    for (const s of seqY) {
      const st: CalcStep = {
        no: 0,
        y,
        type: s.type,
        phase: s.type === 'treat' ? s.phase : null,
        name: '',
        cardId: null,
        kind: null,
        G: 0,
        N: 0,
        copay: 0,
        care: 0,
        living: 0,
        days: 0,
        careDays: 0,
        icu: 0,
        rate: 0,
        sp: false,
        pays: [],
        misses: [],
        silson: 0,
        own: 0,
        benefit: 0,
        balance: 0,
      };

      const give = (key: string, amt: number) => {
        if (amt > 0) st.pays.push({ key, label: LABEL[key], amt });
      };

      const claim = (key: string, mode: 'first' | 'yearly' | undefined, amt: number, noteMiss: boolean) => {
        if (!(amt > 0)) {
          if (noteMiss) st.misses.push({ key, label: LABEL[key], why: 'none' });
          return false;
        }
        if (mode !== 'yearly') {
          if (firstPaid[key]) {
            if (firstPaid[key] < y) st.misses.push({ key, label: LABEL[key], why: 'used', year: firstPaid[key] });
            return false;
          }
          firstPaid[key] = y;
          give(key, amt);
          return true;
        }
        if (yearPaid[key] === y) return false;
        yearPaid[key] = y;
        give(key, amt);
        return true;
      };

      const integGive = (amt: number) => {
        if (!ig || !(amt > 0)) return;
        const room = Math.max(0, Math.min(IA('limit') - integYear, IA('total') - integTotal));
        const got = Math.min(amt, room);
        if (got < amt) notes.integCut += amt - got;
        integYear += got;
        integTotal += got;
        give('integ', got);
      };

      let g = 0;
      let n = 0;
      let rate = IN_RATE;
      let careDays = 0;

      if (s.type === 'treat') {
        const c = s.card;
        const a = s.phase === 'first' ? adm.first : adm.recur!;
        st.name = c.name;
        st.cardId = c.id;
        st.kind = c.kind;
        if (c.kind === 'rehab') {
          const m = Math.max(0, Math.round(nz(c.months)));
          g = nz(c.monthly) * m;
          n = nz(c.monthlyN) * m;
          st.days = 30 * m;
          careDays = st.days;
          rate = IN_RATE;
          st.months = m;
        } else {
          g = nz(c.g);
          n = nz(c.n);
          st.days = Math.round(nz(c.days));
          st.icu = Math.min(Math.round(nz(c.icu)), st.days || Infinity);
          if (c.kind === 'acute') st.icu = Math.min(Math.round(nz(c.icu)), st.days);
          careDays = Math.max(0, st.days - st.icu);
          st.sp = a.sp;
          if (!a.sp) rate = IN_RATE;
          else if (c.kind === 'acute') rate = a.f * SP_RATE + (1 - a.f) * IN_RATE;
          else rate = SP_RATE;
        }
        st.rate = rate;

        if (c.kind === 'acute') {
          if (s.phase === 'first') {
            for (const x of groupDx) {
              const has = A(x.key) > 0;
              const covered = d.dxKeys.includes(x.key);
              if (covered && has) {
                firstPaid[x.key] = y;
                give(x.key, A(x.key));
              } else if (covered) {
                st.misses.push({ key: x.key, label: x.label, why: 'none' });
              } else if (has) {
                st.misses.push({ key: x.key, label: x.label, why: 'scope', range: x.range });
              }
            }
          } else {
            for (const x of groupDx) {
              const has = A(x.key) > 0;
              const covered = d.dxKeys.includes(x.key);
              if (covered && has) {
                st.misses.push({ key: x.key, label: x.label, why: 'used', year: firstPaid[x.key] || 1 });
              } else if (!covered && has) {
                st.misses.push({ key: x.key, label: x.label, why: 'scope', range: x.range });
              }
            }
          }
          if (a.icu > 0) {
            if (!majorDone) {
              majorDone = true;
              if (A('major2') > 0) give('major2', A('major2'));
              else st.misses.push({ key: 'major2', label: LABEL.major2, why: 'none' });
            }
            integGive(IA('icu'));
          }
        } else if (c.kind === 'tpa') {
          claim('thrombo', I.thromboMode, A('thrombo'), true);
          if (!majorDone) {
            majorDone = true;
            if (A('major2') > 0) give('major2', A('major2'));
            else st.misses.push({ key: 'major2', label: LABEL.major2, why: 'none' });
          }
          integGive(IA('thrombo'));
        } else if (c.surg || c.interv) {
          if (A(surgKey) > 0) give(surgKey, A(surgKey));
          else st.misses.push({ key: surgKey, label: LABEL[surgKey], why: 'none' });
          if (c.kind === 'evt' && A('thrombo') > 0) {
            const tpaSame = byPhase[s.phase].some((x) => x.kind === 'tpa');
            if (!tpaSame) st.misses.push({ key: 'thrombo', label: LABEL.thrombo, why: 'evtOnly' });
          }
          if (!majorDone) {
            majorDone = true;
            if (A('major2') > 0) give('major2', A('major2'));
            else st.misses.push({ key: 'major2', label: LABEL.major2, why: 'none' });
          }
          integGive(c.surg ? IA('surg') : IA('interv'));
        }
      } else {
        st.name = '생활비(일 못 하는 ' + s.months + '개월)';
        st.months = s.months;
        st.living = s.months * nz(inp.monthly);
      }

      cumCop += g * rate;
      const copExact = cap > 0 ? Math.min(cap, cumCop) : cumCop;
      const gStep = copExact - copPrevExact;
      copPrevExact = copExact;
      const copR = roundWon(copExact);
      st.copay = copR - copPrevR;
      copPrevR = copR;
      if (s.type === 'treat' && s.card.kind === 'rehab') notes.rehabCopay += st.copay;

      if (g > 0 || n > 0) comps.push({ g: gStep, n, inpatient: true, visits: 0 });
      const silR = roundWon(silsonYear(comps, P).pay);
      st.silson = silR - silPrevR;
      silPrevR = silR;
      if (st.silson > 0) st.pays.push({ key: 'silson', label: LABEL.silson, amt: st.silson });

      st.careDays = careDays;
      st.care = careDays * careDaily;
      if (careDays > 0 && A('careIns') > 0) {
        if (careDaily > 0) give('careIns', careDays * A('careIns'));
        else notes.careInsBlocked = true;
      }

      st.G = g;
      st.N = n;
      st.own = st.copay + n + st.care + st.living;
      st.benefit = st.pays.reduce((a, p) => a + p.amt, 0);
      balance += st.benefit - st.own;
      st.balance = balance;
      st.no = ++no;
      steps.push(st);

      row.G += g;
      row.N += n;
      row.days += careDays;
      row.care += st.care;
      row.living += st.living;
      for (const p of st.pays) row[CAT[p.key]] += p.amt;
    }

    row.copayRaw = roundWon(cumCop);
    row.copay = copPrevR;
    if (cap > 0 && cumCop > cap + 0.5) notes.capYears.push({ y, raw: row.copayRaw, copay: row.copay });
    const sFull = silsonYear(comps, P);
    if (sFull.capA > 0 || sFull.capN > 0) {
      notes.limitYears.push({ y, over: roundWon(sFull.capA + sFull.capN), split: !!(P && P.split) });
    }
    if (P && P.gen === 4) notes.ownIn4 += sFull.ownIn;
    row.medical = row.copay + row.N;
    row.need = row.medical + row.care + row.living;
    row.benefit = row.silson + row.dx + row.fixed + row.major + row.integ + row.careIns;
    row.gap = row.need - row.benefit;
    rows.push(row);
  }

  for (const ph of ['first', 'recur'] as Phase[]) {
    const a = ph === 'first' ? adm.first : adm.recur;
    if (a && a.sp && a.days > SP_DAYS) {
      notes.spOver.push({ phase: ph, y: ph === 'first' ? 1 : R, days: a.days });
    }
  }

  const keys = [
    'G',
    'N',
    'days',
    'copayRaw',
    'copay',
    'care',
    'living',
    'silson',
    'dx',
    'fixed',
    'major',
    'integ',
    'careIns',
    'medical',
    'need',
    'benefit',
  ] as const;

  const total = {} as CalcResult['total'];
  for (const k of keys) {
    total[k] = rows.reduce((a, r) => a + r[k], 0);
  }
  total.gap = total.need - total.benefit;
  total.hospital = total.G + total.N;
  total.nhis = total.G - total.copay;
  total.balance = balance;
  total.integTotal = integTotal;
  notes.ownIn4 = roundWon(notes.ownIn4);
  notes.integCut = roundWon(notes.integCut);

  return { rows, steps, total, notes, adm, R, disease: d, silson: P };
}

export function myMoney(s: CalcStep): number {
  return Math.max(0, s.own - s.living - s.silson);
}

export function offMonthsOf(r: CalcResult): number {
  return r.steps.reduce((a, s) => a + (s.months && s.type === 'living' ? s.months : 0), 0);
}

export function lumpLabel(t: CalcResult['total']): string {
  const p: string[] = [];
  if (t.dx) p.push('진단비');
  if (t.fixed) p.push('수술·시술비');
  if (t.major) p.push('주요치료비');
  if (t.integ) p.push('통합치료비');
  if (t.careIns) p.push('간병인 일당');
  return '목돈 보험(' + (p.length ? p.join('·') : '진단비 등') + ')';
}

export function buildCopyText(r: CalcResult, inp: CalcInput, genLabel: string): string {
  const t = r.total;
  const d = r.disease;
  const L: string[] = [];
  L.push(
    '[심뇌혈관 치료비 정산서] ' +
      d.name +
      ' · 중증' +
      (r.R ? ' + ' + r.R + '년 차 재발' : '') +
      ' · 발병 후 10년 추적'
  );
  L.push(
    '치료비가 드는 해: 1년 차(발병)' +
      (r.R ? '·' + r.R + '년 차(재발)' : '') +
      ', 나머지 해는 치료 없이 지켜보는 기간'
  );
  L.push('병원비 총액 ' + fmtMan(t.hospital) + ' 중 건강보험이 ' + fmtMan(t.nhis) + ' 냄');
  L.push('');
  L.push('병원비·간병비 중 내 몫: ' + fmtMan(t.medical + t.care));
  if (inp.silson) L.push(genLabel + josa(genLabel, '이', '가') + ' 돌려주는 돈: −' + fmtMan(t.silson));
  L.push('일 못 하는 ' + offMonthsOf(r) + '개월 생활비: +' + fmtMan(t.living));
  L.push(lumpLabel(t) + ': −' + fmtMan(t.benefit - t.silson));
  L.push(t.gap > 0 ? '▶ 모자란 돈: ' + fmtMan(t.gap) : '▶ 남는 돈: ' + fmtMan(-t.gap));
  L.push('');
  L.push('[치료별 영수증] (내 부담 = 실손 받은 뒤 남는 병원비·간병비)');
  let lastY = 0;
  for (const s of r.steps) {
    if (s.type === 'living') continue;
    if (s.y !== lastY) {
      L.push(s.y + '년 차' + (s.y === 1 ? ' (첫 발병)' : ' (재발)'));
      lastY = s.y;
    }
    const hosp = s.G + s.N;
    const lump = s.pays.filter((p) => p.key !== 'silson').map((p) => p.label + ' ' + fmtMan(p.amt));
    const scope = s.misses.filter((m) => m.why === 'scope').map((m) => m.label + ' 대상 아님');
    L.push(
      ' - ' +
        s.name +
        ': ' +
        (hosp ? '병원비 ' + fmtMan(hosp) : '병원비 기본 진료에 포함') +
        (s.care ? ', 간병비 ' + fmtMan(s.care) : '') +
        ' → 내 부담 ' +
        fmtMan(myMoney(s)) +
        (lump.length ? ' / 목돈 ' + lump.join(', ') : '') +
        (scope.length ? ' / ' + scope.join(', ') : '')
    );
  }
  L.push('');
  L.push('※ 건강보험 통계와 보도된 병원 비용으로 만든 예시입니다. 실제 치료와 약관에 따라 다릅니다.');
  return L.join('\n');
}
