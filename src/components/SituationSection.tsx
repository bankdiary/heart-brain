import { CAPS, DISEASES, DiseaseId, fmtMan, num } from '../lib/cvCalc';

interface SituationSectionProps {
  diseaseId: DiseaseId;
  recur: boolean;
  recurYear: number;
  capIdx: number;
  careDaily: number;
  monthlyStr: string;
  m1Str: string;
  m2Str: string;
  onChangeDisease: (id: DiseaseId) => void;
  onChangeRecur: (recur: boolean) => void;
  onChangeRecurYear: (year: number) => void;
  onChangeCapIdx: (idx: number) => void;
  onChangeCareDaily: (daily: number) => void;
  onChangeMonthly: (val: string) => void;
  onChangeM1: (val: string) => void;
  onChangeM2: (val: string) => void;
}

export function SituationSection({
  diseaseId,
  recur,
  recurYear,
  capIdx,
  careDaily,
  monthlyStr,
  m1Str,
  m2Str,
  onChangeDisease,
  onChangeRecur,
  onChangeRecurYear,
  onChangeCapIdx,
  onChangeCareDaily,
  onChangeMonthly,
  onChangeM1,
  onChangeM2,
}: SituationSectionProps) {
  const disease = DISEASES.find((d) => d.id === diseaseId)!;
  const cap = CAPS[capIdx] || CAPS[3];

  const isValidNum = (raw: string, lo: number, hi: number) => {
    const v = num(raw);
    return isFinite(v) && v >= lo && v <= hi;
  };

  const monthlyValid = isValidNum(monthlyStr, 0, 100000);
  const m1Valid = isValidNum(m1Str, 0, 120);
  const m2Valid = isValidNum(m2Str, 0, 120);

  return (
    <section
      id="sec-situ"
      aria-labelledby="h-situ"
      className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5 grid gap-4"
    >
      <div className="flex items-baseline gap-2">
        <span className="text-xs font-bold text-[var(--accent)]">1</span>
        <h2 id="h-situ" className="text-sm font-semibold text-[var(--ink-soft)]">
          고객 상황
        </h2>
      </div>

      <div className="grid gap-1.5">
        <span id="lbl-dis" className="text-xs font-semibold text-[var(--ink-soft)]">
          질환
        </span>
        <div role="group" aria-labelledby="lbl-dis" className="flex flex-wrap gap-1.5">
          {DISEASES.map((d) => {
            const active = d.id === diseaseId;
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeDisease(d.id)}
                className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--rule)] bg-[var(--sheet)] text-[var(--ink)] hover:bg-[var(--paper)]'
                }`}
              >
                {d.name}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[var(--ink-soft)] keep-all">
          {disease.name} 질병코드 {disease.code} ·{' '}
          {disease.group === 'brain' ? '뇌혈관질환' : '허혈성심장질환'}. 질환을 바꾸면 일 못 하는 기간도 기본값(
          {disease.months[0]}개월·{disease.months[1]}개월)으로 바뀝니다.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 items-end">
        <div className="grid gap-1.5">
          <span id="lbl-recur" className="text-xs font-semibold text-[var(--ink-soft)]">
            재발
          </span>
          <div
            role="group"
            aria-labelledby="lbl-recur"
            className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--rule)] bg-[var(--paper)] p-1"
          >
            <button
              type="button"
              aria-pressed={recur}
              onClick={() => onChangeRecur(true)}
              className={`min-h-[34px] rounded-md px-2 py-1 text-sm font-semibold transition-colors whitespace-nowrap ${
                recur
                  ? 'bg-[var(--sheet)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
              }`}
            >
              가정함
            </button>
            <button
              type="button"
              aria-pressed={!recur}
              onClick={() => onChangeRecur(false)}
              className={`min-h-[34px] rounded-md px-2 py-1 text-sm font-semibold transition-colors whitespace-nowrap ${
                !recur
                  ? 'bg-[var(--sheet)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
              }`}
            >
              안 함
            </button>
          </div>
        </div>

        {recur && (
          <div className="grid gap-1.5">
            <label htmlFor="recurYear" className="text-xs font-semibold text-[var(--ink-soft)]">
              재발 시점
            </label>
            <div className="flex items-center rounded-lg border border-[var(--rule)] bg-[var(--paper)] focus-within:border-[var(--accent)] focus-within:ring-1 focus-within:ring-[var(--accent)]">
              <select
                id="recurYear"
                value={recurYear}
                onChange={(e) => onChangeRecurYear(Number(e.target.value))}
                className="w-full bg-transparent px-3 py-2 text-sm font-semibold text-[var(--ink)] outline-none tabular-nums"
              >
                <option value={2}>2년 차</option>
                <option value={3}>3년 차</option>
                <option value={4}>4년 차</option>
                <option value={5}>5년 차</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="capIdx" className="text-xs font-semibold text-[var(--ink-soft)]">
          건강보험료 기준 소득 구간
        </label>
        <div className="flex items-center rounded-lg border border-[var(--rule)] bg-[var(--paper)] focus-within:border-[var(--accent)] focus-within:ring-1 focus-within:ring-[var(--accent)]">
          <select
            id="capIdx"
            value={capIdx}
            onChange={(e) => onChangeCapIdx(Number(e.target.value))}
            className="w-full bg-transparent px-3 py-2 text-sm font-semibold text-[var(--ink)] outline-none"
          >
            {CAPS.map((c, idx) => (
              <option key={c.id} value={idx}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs text-[var(--ink-soft)] keep-all">
          건강보험 급여 본인부담은 1년에 {fmtMan(cap.cap)}까지만 냅니다(본인부담상한제 2026년).
        </p>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="careSel" className="text-xs font-semibold text-[var(--ink-soft)]">
          입원할 때 간병
        </label>
        <div className="flex items-center rounded-lg border border-[var(--rule)] bg-[var(--paper)] focus-within:border-[var(--accent)] focus-within:ring-1 focus-within:ring-[var(--accent)]">
          <select
            id="careSel"
            value={careDaily}
            onChange={(e) => onChangeCareDaily(Number(e.target.value))}
            className="w-full bg-transparent px-3 py-2 text-sm font-semibold text-[var(--ink)] outline-none"
          >
            <option value={150000}>간병인 고용 · 하루 15만 원</option>
            <option value={23000}>간호간병통합병동 · 하루 2.3만 원</option>
            <option value={0}>가족이 간병 · 0원</option>
          </select>
        </div>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="monthly" className="text-xs font-semibold text-[var(--ink-soft)]">
          한 달 생활비(소득)
        </label>
        <div
          className={`flex items-center rounded-lg border bg-[var(--paper)] focus-within:ring-1 ${
            monthlyValid
              ? 'border-[var(--rule)] focus-within:border-[var(--accent)] focus-within:ring-[var(--accent)]'
              : 'border-[var(--error)] focus-within:ring-[var(--error)]'
          }`}
        >
          <input
            id="monthly"
            inputMode="decimal"
            value={monthlyStr}
            onChange={(e) => onChangeMonthly(e.target.value)}
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base font-semibold text-[var(--ink)] outline-none tabular-nums"
          />
          <span className="pr-3 text-xs font-semibold text-[var(--ink-soft)] whitespace-nowrap">만 원</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 items-end">
        <div className="grid gap-1.5">
          <label htmlFor="m1" className="text-xs font-semibold text-[var(--ink-soft)]">
            일 못 하는 기간(첫 발병)
          </label>
          <div
            className={`flex items-center rounded-lg border bg-[var(--paper)] focus-within:ring-1 ${
              m1Valid
                ? 'border-[var(--rule)] focus-within:border-[var(--accent)] focus-within:ring-[var(--accent)]'
                : 'border-[var(--error)] focus-within:ring-[var(--error)]'
            }`}
          >
            <input
              id="m1"
              inputMode="numeric"
              value={m1Str}
              onChange={(e) => onChangeM1(e.target.value)}
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base font-semibold text-[var(--ink)] outline-none tabular-nums"
            />
            <span className="pr-3 text-xs font-semibold text-[var(--ink-soft)] whitespace-nowrap">개월</span>
          </div>
        </div>

        {recur && (
          <div className="grid gap-1.5">
            <label htmlFor="m2" className="text-xs font-semibold text-[var(--ink-soft)]">
              일 못 하는 기간(재발)
            </label>
            <div
              className={`flex items-center rounded-lg border bg-[var(--paper)] focus-within:ring-1 ${
                m2Valid
                  ? 'border-[var(--rule)] focus-within:border-[var(--accent)] focus-within:ring-[var(--accent)]'
                  : 'border-[var(--error)] focus-within:ring-[var(--error)]'
              }`}
            >
              <input
                id="m2"
                inputMode="numeric"
                value={m2Str}
                onChange={(e) => onChangeM2(e.target.value)}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base font-semibold text-[var(--ink)] outline-none tabular-nums"
              />
              <span className="pr-3 text-xs font-semibold text-[var(--ink-soft)] whitespace-nowrap">개월</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
