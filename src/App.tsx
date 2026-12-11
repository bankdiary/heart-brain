import { useEffect, useMemo, useState } from 'react';
import { AppDownloadBanner } from './components/AppDownloadBanner';
import { FactsSection } from './components/FactsSection';
import { FooterNotes } from './components/FooterNotes';
import { InsuranceGroupId, InsuranceSection, SilsonOverrides } from './components/InsuranceSection';
import { ResultsPanel } from './components/ResultsPanel';
import { SituationSection } from './components/SituationSection';
import { TreatmentSection } from './components/TreatmentSection';
import {
  AcuteOptionKey,
  CAPS,
  CalcInput,
  CardStore,
  DiseaseGroup,
  DiseaseId,
  INS_KEYS,
  INTEG_DEFAULT_STR,
  InsKey,
  InsuranceInput,
  IntegConfig,
  MAN,
  Phase,
  PhaseSelection,
  SILSON,
  SilsonPlan,
  cardsFor,
  compute,
  defaultProcess,
  diseaseOf,
  fmtMan,
  manTxt,
  num,
  spDefault,
  wonOf,
} from './lib/cvCalc';

function initialSilsonOv(gen: number): SilsonOverrides {
  const base = SILSON[gen];
  if (!base) return { rg: '0', rn: '0', limA: '0', limN: '0' };
  return {
    rg: String(Math.round(base.rg * 100)),
    rn: String(Math.round(base.rn * 100)),
    limA: manTxt(base.limA),
    limN: base.split ? manTxt(base.limN) : '0',
  };
}

function emptyInsStr(): Record<InsKey, string> {
  const out = {} as Record<InsKey, string>;
  for (const k of INS_KEYS) out[k] = '';
  return out;
}

function groupForInsKey(key: InsKey): InsuranceGroupId {
  if (key.startsWith('dx')) return 'dx';
  if (key === 'surgCere' || key === 'surgHeart' || key === 'thrombo') return 'fixed';
  if (key === 'major2') return 'major';
  return 'care';
}

export default function App() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const handler = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const [factTab, setFactTab] = useState<DiseaseGroup>('brain');
  const [diseaseId, setDiseaseId] = useState<DiseaseId>('infarct');
  const [recur, setRecur] = useState<boolean>(true);
  const [recurYear, setRecurYear] = useState<number>(3);
  const [capIdx, setCapIdx] = useState<number>(3);
  const [careDaily, setCareDaily] = useState<number>(150000);
  const [monthlyStr, setMonthlyStr] = useState<string>('300');
  const [m1Str, setM1Str] = useState<string>('12');
  const [m2Str, setM2Str] = useState<string>('6');

  const [proc, setProc] = useState<Record<Phase, PhaseSelection>>(() => defaultProcess('infarct'));
  const [cardStore, setCardStore] = useState<CardStore>({ first: {}, recur: {} });

  const [gen, setGen] = useState<number>(5);
  const [silsonOv, setSilsonOv] = useState<SilsonOverrides>(() => initialSilsonOv(5));
  const [insStr, setInsStr] = useState<Record<InsKey, string>>(() => emptyInsStr());
  const [thromboMode, setThromboMode] = useState<'first' | 'yearly'>('first');
  const [integOn, setIntegOn] = useState<boolean>(false);
  const [integStr, setIntegStr] = useState<Record<keyof IntegConfig, string>>(() => ({
    ...INTEG_DEFAULT_STR,
  }));
  const [openGroups, setOpenGroups] = useState<Record<InsuranceGroupId, boolean>>({
    silson: true,
    dx: false,
    fixed: false,
    major: false,
    integ: false,
    care: false,
  });

  const disease = diseaseOf(diseaseId);

  // Sync cards from current disease, proc, and user edits
  const activeCards = useMemo(() => {
    const storeCopy: CardStore = {
      first: { ...cardStore.first },
      recur: { ...cardStore.recur },
    };
    return cardsFor(diseaseId, proc, storeCopy);
  }, [diseaseId, proc, cardStore]);

  const silsonPlan = useMemo<SilsonPlan | null>(() => {
    const base = SILSON[gen];
    if (!base) return null;
    const next = { ...base };
    const pct = (raw: string, fallback: number) => {
      const v = num(raw);
      return isFinite(v) && v >= 0 && v <= 100 ? v / 100 : fallback;
    };
    const man = (raw: string, fallback: number) => {
      const v = wonOf(raw);
      return isFinite(v) ? v : fallback;
    };
    next.rg = pct(silsonOv.rg, base.rg);
    next.rn = pct(silsonOv.rn, base.rn);
    next.limA = man(silsonOv.limA, base.limA);
    if (next.split) next.limN = man(silsonOv.limN, base.limN);
    return next;
  }, [gen, silsonOv]);

  const calcInput = useMemo<CalcInput>(() => {
    const parseBound = (raw: string, lo: number, hi: number) => {
      const v = num(raw);
      return isFinite(v) && v >= lo && v <= hi ? v : 0;
    };

    const ins: InsuranceInput = { thromboMode };
    for (const k of INS_KEYS) {
      const v = wonOf(insStr[k]);
      ins[k] = isFinite(v) ? v : 0;
    }
    if (integOn) {
      const ig: IntegConfig = {
        total: 0,
        limit: 0,
        surg: 0,
        interv: 0,
        thrombo: 0,
        icu: 0,
      };
      for (const k of Object.keys(INTEG_DEFAULT_STR) as Array<keyof IntegConfig>) {
        const v = wonOf(integStr[k]);
        ig[k] = isFinite(v) ? v : 0;
      }
      ins.integ = ig;
    }

    return {
      disease: diseaseId,
      recur,
      recurYear,
      cap: (CAPS[capIdx] || CAPS[3]).cap,
      monthly: parseBound(monthlyStr, 0, 100000) * MAN,
      m1: Math.round(parseBound(m1Str, 0, 120)),
      m2: Math.round(parseBound(m2Str, 0, 120)),
      careDaily,
      cards: activeCards,
      silson: silsonPlan,
      ins,
    };
  }, [
    diseaseId,
    recur,
    recurYear,
    capIdx,
    monthlyStr,
    m1Str,
    m2Str,
    careDaily,
    activeCards,
    silsonPlan,
    insStr,
    thromboMode,
    integOn,
    integStr,
  ]);

  const result = useMemo(() => compute(calcInput), [calcInput]);

  // Handlers
  const switchDisease = (nextId: DiseaseId, keepMonths = false) => {
    const nextDis = diseaseOf(nextId);
    setDiseaseId(nextId);
    setProc(defaultProcess(nextId));
    setCardStore({ first: {}, recur: {} });
    if (!keepMonths) {
      setM1Str(String(nextDis.months[0]));
      setM2Str(String(nextDis.months[1]));
    }
    setFactTab(nextDis.group);
  };

  const handleApplyFactDisease = (id: DiseaseId) => {
    if (id !== diseaseId) switchDisease(id);
    document.getElementById('sec-situ')?.scrollIntoView({ block: 'start' });
  };

  const handleToggleAcuteOption = (ph: Phase, opt: AcuteOptionKey) => {
    setProc((prev) => {
      const cur = prev[ph];
      let nextAcute: AcuteOptionKey[];
      if (disease.multi) {
        nextAcute = cur.acute.includes(opt)
          ? cur.acute.filter((x) => x !== opt)
          : [...cur.acute, opt];
      } else {
        nextAcute = opt === 'none' ? [] : [opt];
      }
      return {
        ...prev,
        [ph]: { ...cur, acute: nextAcute },
      };
    });
  };

  const handleSelectRehab = (ph: Phase, months: number) => {
    setProc((prev) => ({
      ...prev,
      [ph]: { ...prev[ph], rehab: months },
    }));
  };

  const handleUpdateCardField = (
    cardId: string,
    field: 'g' | 'n' | 'days' | 'icu' | 'monthly' | 'monthlyN',
    value: number
  ) => {
    setCardStore((prev) => {
      const storeCopy: CardStore = {
        first: { ...prev.first },
        recur: { ...prev.recur },
      };
      // Ensure cards exist in store before mutating copy
      const all = cardsFor(diseaseId, proc, storeCopy);
      for (const c of all) {
        if (c.id === cardId) {
          storeCopy[c.phase][c.item] = { ...c, [field]: value };
        }
      }
      return storeCopy;
    });
  };

  const handleToggleCardSp = (cardId: string, sp: boolean) => {
    setCardStore((prev) => {
      const storeCopy: CardStore = {
        first: { ...prev.first },
        recur: { ...prev.recur },
      };
      const all = cardsFor(diseaseId, proc, storeCopy);
      for (const c of all) {
        if (c.id === cardId) {
          storeCopy[c.phase][c.item] = {
            ...c,
            sp,
            spTouched: true,
          };
        } else if (c.kind === 'acute' && !c.spTouched) {
          storeCopy[c.phase][c.item] = {
            ...c,
            sp: spDefault(disease, proc[c.phase].acute),
          };
        }
      }
      return storeCopy;
    });
  };

  const handleSelectGen = (nextGen: number) => {
    setGen(nextGen);
    setSilsonOv(initialSilsonOv(nextGen));
  };

  const handleFillSample = () => {
    const next = emptyInsStr();
    next.dxHem = '3000';
    next.dxAMI = '3000';
    setInsStr(next);
    setOpenGroups((prev) => ({ ...prev, dx: true }));
  };

  const handleClearAll = () => {
    setInsStr(emptyInsStr());
    setIntegOn(false);
  };

  const handleOpenInsGroupForKey = (key: InsKey) => {
    const grp = groupForInsKey(key);
    setOpenGroups((prev) => ({ ...prev, [grp]: true }));
  };

  const t = result.total;

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] pb-20 lg:pb-12">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-20 border-b border-[var(--rule)] bg-[var(--sheet)]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
          <a
            href="#top"
            className="text-base font-bold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0"
          >
            심뇌혈관 치료비 계산기
          </a>

          <nav
            aria-label="섹션 바로가기"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--ink-soft)]"
          >
            <a
              href="#sec-facts"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              통계 먼저 보기
            </a>
            <a
              href="#sec-situ"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              상황·치료
            </a>
            <a
              href="#sec-ins"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              가입 보험
            </a>
            <a
              href="#sec-result"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              10년 정산 결과
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => document.getElementById('sec-copy')?.scrollIntoView({ block: 'start' })}
              className="rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap shrink-0"
            >
              요약 보내기
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto grid max-w-[1200px] gap-5 px-4 pt-6 sm:px-6">
        <AppDownloadBanner />

        <div className="grid gap-1.5">
          <h1 className="text-2xl font-bold leading-tight text-[var(--ink)] text-balance sm:text-[26px]">
            심뇌혈관 치료비 계산기
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--ink-soft)] keep-all">
            뇌졸중·심장질환이 생긴 날부터 10년을 지켜보며, 첫 치료와 재발 치료에 드는 돈과 가입한 보험으로 받을 돈을 비교합니다. 10년은 치료받는 기간이 아니라 재발에 대비해 지켜보는 기간입니다. 숫자는 건강보험 통계와 보도된 병원 비용 기준이며, 실제는 병원과 약관에 따라 다릅니다.
          </p>
        </div>

        {/* 2-Column Workbench on Desktop, Single-Column Flow on Mobile */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
          <div className="grid gap-4">
            <FactsSection
              factTab={factTab}
              onSelectTab={setFactTab}
              onApplyDisease={handleApplyFactDisease}
            />

            <SituationSection
              diseaseId={diseaseId}
              recur={recur}
              recurYear={recurYear}
              capIdx={capIdx}
              careDaily={careDaily}
              monthlyStr={monthlyStr}
              m1Str={m1Str}
              m2Str={m2Str}
              onChangeDisease={(id) => switchDisease(id)}
              onChangeRecur={setRecur}
              onChangeRecurYear={setRecurYear}
              onChangeCapIdx={setCapIdx}
              onChangeCareDaily={setCareDaily}
              onChangeMonthly={setMonthlyStr}
              onChangeM1={setM1Str}
              onChangeM2={setM2Str}
            />

            <TreatmentSection
              disease={disease}
              recur={recur}
              recurYear={recurYear}
              proc={proc}
              cards={activeCards}
              onToggleAcuteOption={handleToggleAcuteOption}
              onSelectRehab={handleSelectRehab}
              onUpdateCardField={handleUpdateCardField}
              onToggleCardSp={handleToggleCardSp}
              onResetCards={() => switchDisease(diseaseId, true)}
            />

            <InsuranceSection
              gen={gen}
              silsonOv={silsonOv}
              insStr={insStr}
              thromboMode={thromboMode}
              integOn={integOn}
              integStr={integStr}
              openGroups={openGroups}
              result={result}
              onToggleGroup={(grp) =>
                setOpenGroups((prev) => ({ ...prev, [grp]: !prev[grp] }))
              }
              onSelectGen={handleSelectGen}
              onChangeSilsonOv={(field, val) =>
                setSilsonOv((prev) => ({ ...prev, [field]: val }))
              }
              onChangeIns={(key, val) => setInsStr((prev) => ({ ...prev, [key]: val }))}
              onChangeThromboMode={setThromboMode}
              onToggleInteg={setIntegOn}
              onChangeIntegStr={(field, val) =>
                setIntegStr((prev) => ({ ...prev, [field]: val }))
              }
              onFillSample={handleFillSample}
              onClearAll={handleClearAll}
            />
          </div>

          <div className="grid gap-4">
            <ResultsPanel
              result={result}
              input={calcInput}
              gen={gen}
              insStr={insStr}
              onTryInsChange={(key, val) => setInsStr((prev) => ({ ...prev, [key]: val }))}
              onOpenInsGroupForKey={handleOpenInsGroupForKey}
            />
          </div>
        </div>

        <FooterNotes />

        <div className="flex justify-end pb-2">
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className="text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] underline-offset-4 hover:underline"
          >
            {dark ? '밝은 화면으로 보기' : '어두운 화면으로 보기'}
          </button>
        </div>
      </main>

      {/* Mobile Sticky Dock (<= 15% viewport height) */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--rule)] bg-[var(--sheet)]/95 px-4 py-2 backdrop-blur-xs lg:hidden">
        <div className="mx-auto grid max-w-[540px] grid-cols-[1fr_auto] items-center gap-x-3">
          <div className="min-w-0">
            <div className="truncate text-xs text-[var(--ink-soft)] tabular-nums">
              {disease.name} · 들 돈 {fmtMan(t.need)} · 보험금 {fmtMan(t.benefit)}
            </div>
            <div
              className={`text-base font-bold tabular-nums whitespace-nowrap ${
                t.gap > 0 ? 'text-[var(--rise)]' : 'text-[var(--gain)]'
              }`}
            >
              {t.gap > 0 ? `부족 ${fmtMan(t.gap)}` : `여유 ${fmtMan(-t.gap)}`}
            </div>
          </div>
          <button
            type="button"
            onClick={() => document.getElementById('sec-result')?.scrollIntoView({ block: 'start' })}
            className="min-h-[38px] rounded-lg border border-[var(--rule)] bg-[var(--sheet)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--paper)] whitespace-nowrap"
          >
            결과 보기
          </button>
        </div>
      </div>
    </div>
  );
}
