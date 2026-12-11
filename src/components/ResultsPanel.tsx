import { AlertCircle, CheckCircle2, Copy } from 'lucide-react';
import { Fragment, useState } from 'react';
import {
  CalcInput,
  CalcResult,
  CalcStep,
  InsKey,
  LABEL,
  MissItem,
  SILSON,
  SP_RATE,
  buildCopyText,
  fmtMan,
  fmtManApprox,
  josa,
  lumpLabel,
  myMoney,
  num,
  offMonthsOf,
} from '../lib/cvCalc';

interface ResultsPanelProps {
  result: CalcResult;
  input: CalcInput;
  gen: number;
  insStr: Record<InsKey, string>;
  onTryInsChange: (key: InsKey, val: string) => void;
  onOpenInsGroupForKey: (key: InsKey) => void;
}

function stepDesc(s: CalcStep): string {
  if (s.kind === 'rehab') return `급여 · 본인 20% · 입원 ${s.days}일`;
  const rate =
    s.kind === 'acute'
      ? s.sp
        ? s.rate > SP_RATE + 1e-9
          ? '30일까지 5%, 그 뒤 20%'
          : '산정특례 5%'
        : '본인 20%'
      : s.sp
      ? '산정특례 5%'
      : '본인 20%';
  const parts = [s.G > 0 ? `급여 · ${rate}` : '병원비는 기본 진료에 포함'];
  if (s.kind === 'acute') {
    parts.push(`입원 ${s.days}일${s.icu ? `(중환자실 ${s.icu}일)` : ''}`);
  } else if (s.days) {
    parts.push(`입원 +${s.days}일`);
  }
  return parts.join(' · ');
}

function missText(m: MissItem, r: CalcResult): string {
  if (m.why === 'used') return `${m.label}: ${m.year}년 차에 받음(최초 1회)`;
  if (m.why === 'scope')
    return `${m.label}: ${r.disease.name}(${r.disease.code})은 대상 아님 · ${m.range}`;
  if (m.why === 'evtOnly') return `${m.label}: 혈전용해제 없이 받아 대상 아닐 수 있음`;
  return m.label;
}

export function ResultsPanel({
  result,
  input,
  gen,
  insStr,
  onTryInsChange,
  onOpenInsGroupForKey,
}: ResultsPanelProps) {
  const [tryState, setTryState] = useState<{ key: InsKey; no: number; beforeGap: number } | null>(
    null
  );
  const [copyFeedback, setCopyFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showFallbackArea, setShowFallbackArea] = useState(false);

  const t = result.total;
  const d = result.disease;
  const R = result.R;
  const genLabel = input.silson
    ? `${SILSON[gen]!.label.replace(/\s*\(.*$/, '')} 실손`
    : '실손 없음';

  const isShort = t.gap > 0;
  const scen =
    d.name +
    josa(d.name, '이', '가') +
    (R ? ` 생기고 ${R}년 차에 재발하면` : ' 생기고 재발하지 않으면');
  const scope = R ? ' 첫 치료와 재발 치료를 합쳐 ' : ' 첫 치료에서 ';
  const careMed = t.medical + t.care;

  // Timeline data
  const ownByYear: Record<number, number> = {};
  for (const s of result.steps) {
    ownByYear[s.y] = (ownByYear[s.y] || 0) + s.own;
  }
  const treatYearsCount = result.rows.filter((x) => x.isFirst || x.isRecur).length;

  // Receipts data
  const receiptSteps = result.steps.filter((s) => s.type !== 'living');
  const receiptScale = Math.max(1, ...receiptSteps.map((s) => s.G + s.N + s.care));
  const receiptYears = [...new Set(receiptSteps.map((s) => s.y))];

  let activeTryStepNo = 0;
  if (tryState) {
    const hasMiss = (s: CalcStep) =>
      s.misses.some((m) => m.key === tryState.key && m.why === 'none');
    const matched =
      receiptSteps.find((s) => s.no === tryState.no && hasMiss(s)) ||
      receiptSteps.find(hasMiss);
    if (matched) activeTryStepNo = matched.no;
  }

  // Why items
  type WhyEntry = { id: string; good?: boolean; content: React.ReactNode };
  const whyItems: WhyEntry[] = [];
  const allMiss = result.steps.flatMap((s) => s.misses);
  const seenScope: Record<string, boolean> = {};
  for (const m of allMiss.filter((x) => x.why === 'scope')) {
    if (seenScope[m.key]) continue;
    seenScope[m.key] = true;
    const amt = (input.ins as Record<string, number | undefined>)[m.key] || 0;
    const extra =
      d.id === 'infarct'
        ? ' 뇌졸중 진료 환자 5명 중 4명이 뇌경색입니다.'
        : d.id === 'angina'
        ? ' 급성심근경색보다 협심증 환자가 훨씬 많습니다.'
        : '';
    whyItems.push({
      id: `scope-${m.key}`,
      content: (
        <>
          {m.label} <strong className="font-bold text-[var(--rise)] tabular-nums">{fmtMan(amt)}</strong>
          {josa(fmtMan(amt), '은', '는')} {m.range}만 보장해서 {d.name}({d.code})
          {josa(d.code, '은', '는')} 받지 못합니다.{extra}
        </>
      ),
    });
  }
  const usedMiss = allMiss.filter((m) => m.why === 'used');
  if (usedMiss.length) {
    const sum = [...new Set(usedMiss.map((m) => m.key))].reduce(
      (acc, k) => acc + ((input.ins as Record<string, number | undefined>)[k] || 0),
      0
    );
    whyItems.push({
      id: 'used-dx',
      content: (
        <>
          진단비 <strong className="font-bold tabular-nums">{fmtMan(sum)}</strong>
          {josa(fmtMan(sum), '은', '는')} 처음 진단 때 1번만 받아 {R}년 차 재발에는 나오지 않습니다.
        </>
      ),
    });
  }
  for (const s of result.steps.filter((x) => x.kind === 'acute' && !x.sp)) {
    whyItems.push({
      id: `notsp-${s.y}`,
      content: (
        <>
          {s.y}년 차 입원은 산정특례(5%) 조건에 맞지 않아 급여 본인부담 20%로 계산했습니다
          {d.group === 'heart'
            ? '. 심장질환은 수술·시술이나 혈전용해제를 받아야 특례가 적용됩니다.'
            : '.'}
        </>
      ),
    });
  }
  for (const o of result.notes.spOver) {
    whyItems.push({
      id: `spover-${o.y}`,
      content: (
        <>
          {o.y}년 차 입원이 {o.days}일이라 산정특례는 30일까지만 적용되고, 나머지는 20%를 냅니다.
        </>
      ),
    });
  }
  if (result.notes.rehabCopay > 0) {
    whyItems.push({
      id: 'rehab-copay',
      content: (
        <>
          재활 입원은 산정특례가 끝난 뒤라 급여의 20%를 냅니다. 이 과정에서{' '}
          <strong className="font-bold text-[var(--rise)] tabular-nums">
            {fmtMan(result.notes.rehabCopay)}
          </strong>
          입니다.
        </>
      ),
    });
  }
  if (allMiss.some((m) => m.why === 'evtOnly')) {
    whyItems.push({
      id: 'evt-only',
      content: (
        <>
          혈전용해제 없이 기계적 혈전제거술만 받으면 혈전용해치료비에서 빼는 약관이 있습니다. 증권의 정의를 확인하세요.
        </>
      ),
    });
  }
  for (const y of result.notes.limitYears) {
    whyItems.push({
      id: `limit-${y.y}`,
      content: (
        <>
          {y.y}년 차 {y.split ? '실손 1년 한도' : '실손 입원 한도'}를 넘어{' '}
          <strong className="font-bold text-[var(--rise)] tabular-nums">{fmtMan(y.over)}</strong>
          {josa(fmtMan(y.over), '은', '는')} 실손에서 받지 못합니다.
        </>
      ),
    });
  }
  if (input.silson && input.silson.gen === 4 && result.notes.ownIn4 > 0) {
    whyItems.push({
      id: 'own4',
      content: (
        <>
          4세대 실손은 비급여 입원비의 30%를 상한 없이 냅니다. 이 과정에서는{' '}
          <strong className="font-bold text-[var(--rise)] tabular-nums">
            {fmtMan(result.notes.ownIn4)}
          </strong>
          입니다.
        </>
      ),
    });
  }
  if (result.notes.integCut > 0) {
    whyItems.push({
      id: 'integ-cut',
      content: (
        <>
          통합 심뇌치료비 한도를 넘어{' '}
          <strong className="font-bold text-[var(--rise)] tabular-nums">
            {fmtMan(result.notes.integCut)}
          </strong>
          {josa(fmtMan(result.notes.integCut), '은', '는')} 받지 못합니다.
        </>
      ),
    });
  }
  if (result.notes.careInsBlocked) {
    whyItems.push({
      id: 'care-blocked',
      content: <>가족이 간병하면 간병인 사용일당은 나오지 않는 것으로 계산했습니다.</>,
    });
  }
  if (t.care > 0 && t.living > 0) {
    whyItems.push({
      id: 'care-living',
      content: (
        <>
          간병비 <strong className="font-bold tabular-nums">{fmtMan(t.care)}</strong>
          {josa(fmtMan(t.care), '과', '와')} 생활비{' '}
          <strong className="font-bold text-[var(--rise)] tabular-nums">{fmtMan(t.living)}</strong>
          {josa(fmtMan(t.living), '은', '는')} 실손이 주지 않습니다. 진단비·간병인 일당 같은 정액 보험으로 대비합니다.
        </>
      ),
    });
  } else if (t.care + t.living > 0) {
    const v = t.care || t.living;
    const nm = t.care ? '간병비' : '생활비';
    whyItems.push({
      id: 'care-or-living',
      content: (
        <>
          {nm} <strong className="font-bold text-[var(--rise)] tabular-nums">{fmtMan(v)}</strong>
          {josa(fmtMan(v), '은', '는')} 실손이 주지 않습니다. 진단비 같은 정액 보험으로 대비합니다.
        </>
      ),
    });
  }
  for (const y of result.notes.capYears) {
    whyItems.push({
      id: `cap-${y.y}`,
      good: true,
      content: (
        <>
          {y.y}년 차 급여 본인부담 <strong className="font-bold tabular-nums">{fmtMan(y.raw)}</strong>
          {josa(fmtMan(y.raw), '은', '는')} 본인부담상한제로{' '}
          <strong className="font-bold text-[var(--gain)] tabular-nums">{fmtMan(y.copay)}</strong>
          까지만 냅니다.
        </>
      ),
    });
  }
  if (!whyItems.length) {
    whyItems.push({
      id: 'all-good',
      good: true,
      content: <>이 과정에서는 보험이 못 채우는 큰 항목이 없습니다.</>,
    });
  }

  const copySummaryText = buildCopyText(result, input, genLabel);

  const handleCopy = async () => {
    setShowFallbackArea(false);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(copySummaryText);
        setCopyFeedback({ ok: true, msg: '복사했습니다. 카톡 대화창에 붙여 넣으세요.' });
        return;
      }
    } catch {
      // Fallback below
    }
    setShowFallbackArea(true);
    setCopyFeedback({
      ok: false,
      msg: '자동 복사가 안 되는 화면입니다. 아래 글을 길게 눌러 복사하세요.',
    });
  };

  const tryResultMessage = (beforeGap: number, currentGap: number) => {
    const now = currentGap > 0 ? `모자란 돈 ${fmtMan(currentGap)}` : `남는 돈 ${fmtMan(-currentGap)}`;
    const was = beforeGap > 0 ? `모자란 돈 ${fmtMan(beforeGap)}` : `남는 돈 ${fmtMan(-beforeGap)}`;
    return currentGap === beforeGap
      ? `금액을 넣으면 정산서가 바로 바뀝니다. 지금 ${now}`
      : `${was} → ${now}`;
  };

  return (
    <div id="sec-result" className="grid gap-4">
      {/* ④ 결과 요약 + 10년 타임라인 */}
      <section
        id="answer"
        aria-live="polite"
        className={`rounded-xl p-4 sm:p-5 grid gap-3 ${
          isShort ? 'bg-[var(--rise-wash)]' : 'bg-[var(--gain-wash)]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-bold text-[var(--accent)]">4</span>
            <h2 className="text-sm font-semibold text-[var(--ink-soft)]">결과 · 발병 후 10년 추적</h2>
          </div>
          <span
            className={`inline-flex items-center gap-1 text-xs font-bold ${
              isShort ? 'text-[var(--rise)]' : 'text-[var(--gain)]'
            }`}
          >
            {isShort ? (
              <>
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>부족 예상</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>대비 완료</span>
              </>
            )}
          </span>
        </div>

        <p className="text-xl font-semibold leading-snug text-[var(--ink)] text-pretty keep-all">
          {isShort ? (
            <>
              {scen}
              {scope}
              <strong className="font-bold text-[var(--rise)] tabular-nums whitespace-nowrap">
                {fmtManApprox(t.gap)}
              </strong>
              {josa(fmtManApprox(t.gap), '이', '가')} 부족합니다.
            </>
          ) : (
            <>
              {scen} 가입한 보험으로 모두 대비되고{' '}
              <strong className="font-bold text-[var(--gain)] tabular-nums whitespace-nowrap">
                {fmtManApprox(-t.gap)}
              </strong>
              {josa(fmtManApprox(-t.gap), '이', '가')} 남습니다.
            </>
          )}
        </p>

        <p className="text-sm leading-relaxed text-[var(--ink)] keep-all">
          {t.benefit <= 0 ? (
            <>
              입력한 보험으로 받을 돈이 없어 들 돈{' '}
              <strong className="font-bold tabular-nums">{fmtMan(t.need)}</strong> 전부가 내 몫입니다.
            </>
          ) : t.benefit >= careMed ? (
            <>
              들 돈 <strong className="font-bold tabular-nums">{fmtMan(t.need)}</strong> 가운데 보험금으로{' '}
              <strong className="font-bold tabular-nums">{fmtMan(t.benefit)}</strong>
              {josa(fmtMan(t.benefit), '을', '를')} 받습니다. 병원비와 간병비{' '}
              <strong className="font-bold tabular-nums">{fmtMan(careMed)}</strong>
              {josa(fmtMan(careMed), '은', '는')} 보험금으로 모두 낼 수 있습니다.
            </>
          ) : (
            <>
              들 돈 <strong className="font-bold tabular-nums">{fmtMan(t.need)}</strong> 가운데 보험금으로{' '}
              <strong className="font-bold tabular-nums">{fmtMan(t.benefit)}</strong>
              {josa(fmtMan(t.benefit), '을', '를')} 받습니다. 생활비를 빼고 병원비와 간병비만 봐도{' '}
              <strong className="font-bold tabular-nums">{fmtMan(careMed)}</strong> 중{' '}
              <strong className="font-bold text-[var(--rise)] tabular-nums">
                {fmtMan(careMed - Math.min(careMed, t.benefit))}
              </strong>
              {josa(fmtMan(careMed - Math.min(careMed, t.benefit)), '이', '가')} 모자랍니다.
            </>
          )}
        </p>

        {/* 10년 띠 */}
        <div className="mt-1 border-t border-black/10 dark:border-white/10 pt-3">
          <p className="mb-2 text-sm font-medium text-[var(--ink)]">
            발병 후 10년 중 치료비가 드는 해는 <strong className="font-bold">{treatYearsCount}번</strong>뿐입니다
          </p>
          <ol className="grid grid-cols-10 gap-1">
            {result.rows.map((row) => {
              const y = row.y;
              const amt = ownByYear[y] || 0;
              const kind = row.isFirst ? 'first' : row.isRecur ? 'recur' : amt > 0 ? 'cost' : 'watch';
              const tag =
                kind === 'first' ? '발병' : kind === 'recur' ? '재발' : kind === 'cost' ? '쉼' : '';
              const ariaLabel = `${y}년 차 ${
                { first: '발병·치료', recur: '재발·치료', cost: '일 못 함', watch: '치료 없음' }[kind]
              }`;

              const cellStyle =
                kind === 'first'
                  ? 'border border-[var(--rise)] bg-[var(--rise)] text-white'
                  : kind === 'recur'
                  ? 'border border-[var(--rise)] bg-[var(--rise)]/80 text-white'
                  : kind === 'cost'
                  ? 'border border-[var(--rise)] bg-[var(--sheet)] text-[var(--rise)]'
                  : 'border border-dashed border-[var(--rule)] bg-[var(--sheet)] text-[var(--ink-soft)]';

              return (
                <li
                  key={y}
                  aria-label={ariaLabel}
                  className={`flex min-h-[44px] flex-col items-center justify-center rounded-md ${cellStyle}`}
                >
                  <span className="text-xs font-semibold leading-tight tabular-nums">{y}</span>
                  <span className="min-h-[13px] text-[10px] leading-tight">{tag}</span>
                </li>
              );
            })}
          </ol>

          <div className="relative mt-1.5 h-5 rounded-b-md border-2 border-t-0 border-[var(--accent)]">
            <span
              className={`absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap px-1.5 text-[11px] font-semibold text-[var(--accent)] ${
                isShort ? 'bg-[var(--rise-wash)]' : 'bg-[var(--gain-wash)]'
              }`}
            >
              주요치료비 보장 기간: 진단 후 10년
            </span>
          </div>

          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--ink)]">
            {result.rows.map((row) => {
              const y = row.y;
              const amt = ownByYear[y] || 0;
              const kind = row.isFirst ? 'first' : row.isRecur ? 'recur' : amt > 0 ? 'cost' : 'watch';
              if (kind === 'watch') return null;
              const label = { first: '발병', recur: '재발', cost: '일 못 한 기간' }[kind];
              return (
                <li key={y} className="tabular-nums">
                  <strong className="font-bold">
                    {y}년 차 {label}
                  </strong>{' '}
                  들 돈 {fmtMan(amt)}
                </li>
              );
            })}
          </ul>
          <p className="mt-1.5 text-xs text-[var(--ink-soft)] keep-all">
            빈 칸은 치료 없이 재발을 지켜보는 해입니다. 10년 내내 치료받는다는 뜻이 아닙니다.
          </p>
        </div>
      </section>

      {/* 발병 후 10년 정산서 */}
      <section
        id="sec-bill"
        aria-labelledby="h-bill"
        className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5 grid gap-3"
      >
        <h2 id="h-bill" className="text-sm font-semibold text-[var(--ink-soft)]">
          발병 후 10년 정산서
        </h2>
        <p className="text-sm leading-relaxed text-[var(--ink)] keep-all">
          병원비 총액 <strong className="font-bold tabular-nums">{fmtMan(t.hospital)}</strong> 중 건강보험이{' '}
          <strong className="font-bold tabular-nums">{fmtMan(t.nhis)}</strong>
          {josa(fmtMan(t.nhis), '을', '를')} 내고,{' '}
          <strong className="font-bold text-[var(--rise)] tabular-nums">
            {fmtMan(t.copay + t.N)}
          </strong>
          {josa(fmtMan(t.copay + t.N), '은', '는')} 환자가 냅니다. 여기에 간병비{' '}
          <strong className="font-bold text-[var(--rise)] tabular-nums">{fmtMan(t.care)}</strong>
          {josa(fmtMan(t.care), '이', '가')} 따로 듭니다.
        </p>

        <dl className="grid grid-cols-[minmax(0,1fr)_auto] text-sm">
          <dt className="border-b border-[var(--rule)] py-2.5 text-[var(--ink)] keep-all">
            병원비·간병비 중 <span className="whitespace-nowrap">내 몫</span>
          </dt>
          <dd className="border-b border-[var(--rule)] py-2.5 pl-3 text-right font-semibold text-[var(--ink)] tabular-nums whitespace-nowrap">
            {fmtMan(t.medical + t.care)}
          </dd>

          <dt className="border-b border-[var(--rule)] py-2.5 text-[var(--ink)] keep-all">
            {input.silson ? `${genLabel}${josa(genLabel, '이', '가')} 돌려주는 돈` : '실손 없음'}
          </dt>
          <dd
            className={`border-b border-[var(--rule)] py-2.5 pl-3 text-right font-semibold tabular-nums whitespace-nowrap ${
              input.silson ? 'text-[var(--gain)]' : 'text-[var(--ink-soft)]'
            }`}
          >
            {input.silson ? `− ${fmtMan(t.silson)}` : '0원'}
          </dd>

          <dt className="border-b border-[var(--rule)] py-2.5 text-[var(--ink)] keep-all">
            일 못 하는 {offMonthsOf(result)}개월 생활비
          </dt>
          <dd className="border-b border-[var(--rule)] py-2.5 pl-3 text-right font-semibold text-[var(--ink)] tabular-nums whitespace-nowrap">
            + {fmtMan(t.living)}
          </dd>

          <dt className="border-b border-[var(--rule)] py-2.5 text-[var(--ink)] keep-all">
            {lumpLabel(t)}
          </dt>
          <dd className="border-b border-[var(--rule)] py-2.5 pl-3 text-right font-semibold text-[var(--gain)] tabular-nums whitespace-nowrap">
            − {fmtMan(t.benefit - t.silson)}
          </dd>

          <dt className="border-t-2 border-[var(--ink)] pt-3 pb-1 text-base font-bold text-[var(--ink)]">
            {t.gap > 0 ? '모자란 돈' : '남는 돈'}
          </dt>
          <dd
            className={`border-t-2 border-[var(--ink)] pt-3 pb-1 pl-3 text-right text-lg font-bold tabular-nums whitespace-nowrap ${
              t.gap > 0 ? 'text-[var(--rise)]' : 'text-[var(--gain)]'
            }`}
          >
            {fmtMan(Math.abs(t.gap))}
          </dd>
        </dl>
        <p className="text-xs text-[var(--ink-soft)]">
          만 원 단위로 반올림해서, 줄마다 더하면 1만 원 정도 다를 수 있습니다.
        </p>
      </section>

      {/* 치료별 영수증 */}
      <section
        id="sec-rc"
        aria-labelledby="h-rc"
        className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5 grid gap-3.5"
      >
        <h2 id="h-rc" className="text-sm font-semibold text-[var(--ink-soft)]">
          치료별 영수증
        </h2>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--ink-soft)]">
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-3 w-3 rounded-xs bg-[var(--ink-soft)] opacity-45" />
            건강보험이 냄
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-3 w-3 rounded-xs bg-[var(--accent)]" />
            실손이 돌려줌
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-3 w-3 rounded-xs bg-[var(--rise)]" />
            내 돈(실손 받은 뒤 남는 부담)
          </span>
        </div>

        <div className="grid gap-4">
          {receiptYears.map((y) => {
            const yearSteps = receiptSteps.filter((s) => s.y === y);
            const title = y === 1 ? '1년 차 · 첫 발병' : `${y}년 차 · 재발`;

            return (
              <div key={y} className="grid gap-1">
                <div className="rounded-lg bg-[var(--paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink)]">
                  {title}
                </div>
                <ul className="divide-y divide-[var(--rule)]">
                  {yearSteps.map((s) => {
                    const hosp = s.G + s.N;
                    const nhis = s.G - s.copay;
                    const mine = myMoney(s);
                    const subParts = [stepDesc(s)];
                    if (hosp > 0) subParts.push(`병원비 ${fmtMan(hosp)}`);
                    if (s.care > 0) subParts.push(`간병비 ${fmtMan(s.care)}`);

                    const noteParts: string[] = [];
                    if (nhis > 0) noteParts.push(`건강보험 ${fmtMan(nhis)}`);
                    if (s.copay > 0) noteParts.push(`창구 본인부담 ${fmtMan(s.copay + s.N)}`);
                    if (s.silson > 0) noteParts.push(`${genLabel} ${fmtMan(s.silson)}`);
                    else if (hosp > 0 && !result.silson) noteParts.push('실손 없음');

                    const lumpPays = s.pays.filter((p) => p.key !== 'silson');
                    const hasLumpOrMiss = lumpPays.length > 0 || s.misses.length > 0;
                    const showEditor = activeTryStepNo === s.no && tryState !== null;

                    return (
                      <li key={s.no} className="grid gap-1.5 py-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-bold text-[var(--ink)] keep-all">{s.name}</span>
                          <span
                            className={`text-sm font-bold tabular-nums whitespace-nowrap ${
                              mine ? 'text-[var(--rise)]' : 'text-[var(--gain)]'
                            }`}
                          >
                            내 돈 {fmtMan(mine)}
                          </span>
                        </div>

                        <p className="text-xs text-[var(--ink-soft)] keep-all">{subParts.join(' · ')}</p>

                        {hosp + s.care > 0 && (
                          <>
                            <div
                              className="flex h-2.5 overflow-hidden rounded-sm bg-[var(--track)]"
                              aria-hidden="true"
                            >
                              {nhis > 0 && (
                                <div
                                  style={{ width: `${((nhis / receiptScale) * 100).toFixed(3)}%` }}
                                  className="bg-[var(--ink-soft)] opacity-40"
                                />
                              )}
                              {s.silson > 0 && (
                                <div
                                  style={{ width: `${((s.silson / receiptScale) * 100).toFixed(3)}%` }}
                                  className="bg-[var(--accent)]"
                                />
                              )}
                              {mine > 0 && (
                                <div
                                  style={{ width: `${((mine / receiptScale) * 100).toFixed(3)}%` }}
                                  className="bg-[var(--rise)]"
                                />
                              )}
                            </div>
                            {noteParts.length > 0 && (
                              <p className="text-xs text-[var(--ink-soft)] keep-all tabular-nums">
                                {noteParts.join(' · ')}
                              </p>
                            )}
                          </>
                        )}

                        {hasLumpOrMiss && (
                          <div className="mt-0.5 grid gap-1">
                            <span className="text-[11px] font-medium text-[var(--ink-soft)]">
                              이때 받는 목돈
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              {lumpPays.map((p) => (
                                <span
                                  key={p.key}
                                  className="rounded-md bg-[var(--accent-wash)] px-2 py-0.5 font-semibold text-[var(--accent)] tabular-nums"
                                >
                                  {p.label} {fmtMan(p.amt)}
                                </span>
                              ))}
                              {s.misses.map((m, idx) =>
                                m.why === 'none' ? (
                                  <button
                                    key={`${m.key}-${idx}`}
                                    type="button"
                                    aria-expanded={
                                      tryState?.key === m.key && activeTryStepNo === s.no
                                    }
                                    onClick={() => {
                                      const key = m.key as InsKey;
                                      const same =
                                        tryState?.key === key && tryState?.no === s.no;
                                      if (same) {
                                        setTryState(null);
                                        return;
                                      }
                                      onOpenInsGroupForKey(key);
                                      setTryState({ key, no: s.no, beforeGap: t.gap });
                                    }}
                                    className="rounded-md border border-dashed border-[var(--accent)] px-2 py-0.5 font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-wash)]"
                                  >
                                    {m.label} 없음 · 넣어 보기
                                  </button>
                                ) : (
                                  <span
                                    key={`${m.key}-${idx}`}
                                    className={`rounded-md px-2 py-0.5 ${
                                      m.why === 'scope'
                                        ? 'bg-[var(--rise-wash)] font-semibold text-[var(--rise)]'
                                        : 'border border-dashed border-[var(--ink-soft)] text-[var(--ink-soft)]'
                                    }`}
                                  >
                                    {missText(m, result)}
                                  </span>
                                )
                              )}
                            </div>
                          </div>
                        )}

                        {showEditor && tryState && (
                          <div className="mt-1 grid gap-1.5 rounded-lg bg-[var(--accent-wash)] p-3">
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={`tryIn-${s.no}`}
                                className="text-xs font-bold text-[var(--ink)]"
                              >
                                {LABEL[tryState.key]} 넣어 보기
                              </label>
                              <button
                                type="button"
                                onClick={() => setTryState(null)}
                                className="text-xs font-semibold text-[var(--accent)] hover:underline"
                              >
                                닫기
                              </button>
                            </div>
                            <div className="flex items-center rounded-lg border border-[var(--rule)] bg-[var(--sheet)] focus-within:border-[var(--accent)] focus-within:ring-1 focus-within:ring-[var(--accent)]">
                              <input
                                id={`tryIn-${s.no}`}
                                autoFocus
                                inputMode="decimal"
                                value={insStr[tryState.key]}
                                onChange={(e) => onTryInsChange(tryState.key, e.target.value)}
                                className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm font-semibold text-[var(--ink)] outline-none tabular-nums"
                                placeholder="예: 3000"
                              />
                              <span className="pr-3 text-xs font-semibold text-[var(--ink-soft)]">
                                만 원
                              </span>
                            </div>
                            <p role="status" className="text-xs font-semibold text-[var(--ink)] keep-all">
                              {tryResultMessage(tryState.beforeGap, t.gap)}
                              {insStr[tryState.key].trim() !== '' &&
                                !isFinite(num(insStr[tryState.key])) && (
                                  <span className="ml-1 text-[var(--error)]">숫자를 입력하세요</span>
                                )}
                            </p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* 보험이 못 채우는 부분 */}
      <section
        aria-labelledby="h-why"
        className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5 grid gap-3"
      >
        <h2 id="h-why" className="text-sm font-semibold text-[var(--ink-soft)]">
          보험이 못 채우는 부분
        </h2>
        <ul className="grid divide-y divide-[var(--rule)]">
          {whyItems.map((item) => (
            <li key={item.id} className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
              {item.good ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gain)]"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rise)]"
                  aria-hidden="true"
                />
              )}
              <span className="text-sm leading-relaxed text-[var(--ink)] keep-all">
                {item.content}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 자세히 */}
      <section
        aria-labelledby="h-detail"
        className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5 grid gap-3"
      >
        <h2 id="h-detail" className="text-sm font-semibold text-[var(--ink-soft)]">
          자세히
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm tabular-nums">
            <tbody>
              <tr>
                <td colSpan={2} className="border-b border-[var(--rule)] pt-1 pb-1.5 text-left font-bold text-[var(--ink)]">
                  들 돈
                </td>
              </tr>
              {[
                ['급여 진료비 중 내 몫(특례 5%·일반 20%, 상한제)', t.copay],
                ['비급여', t.N],
                [`간병비(간병 ${t.days}일)`, t.care],
                ['생활비', t.living],
              ].map(([label, val]) => (
                <tr key={String(label)}>
                  <td className="border-b border-[var(--rule)] py-2 pr-2 text-left text-xs font-semibold text-[var(--ink-soft)] keep-all">
                    {label}
                  </td>
                  <td className="border-b border-[var(--rule)] py-2 text-right font-medium text-[var(--ink)] whitespace-nowrap">
                    {fmtMan(Number(val))}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="py-2 pr-2 text-left text-sm font-bold text-[var(--ink)]">합계</td>
                <td className="py-2 text-right text-sm font-bold text-[var(--ink)] whitespace-nowrap">
                  {fmtMan(t.need)}
                </td>
              </tr>

              <tr>
                <td colSpan={2} className="border-b border-[var(--rule)] pt-4 pb-1.5 text-left font-bold text-[var(--ink)]">
                  받을 보험금
                </td>
              </tr>
              {[
                [genLabel, t.silson],
                ['진단비', t.dx],
                ['수술·시술·혈전용해 정액', t.fixed],
                ['2대질환 주요치료비', t.major],
                ['통합 심뇌치료비', t.integ],
                ['간병인 사용일당', t.careIns],
              ].map(([label, val]) => (
                <tr key={String(label)}>
                  <td className="border-b border-[var(--rule)] py-2 pr-2 text-left text-xs font-semibold text-[var(--ink-soft)] keep-all">
                    {label}
                  </td>
                  <td className="border-b border-[var(--rule)] py-2 text-right font-medium text-[var(--ink)] whitespace-nowrap">
                    {fmtMan(Number(val))}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="border-b border-[var(--rule)] py-2 pr-2 text-left text-sm font-bold text-[var(--ink)]">
                  합계
                </td>
                <td className="border-b border-[var(--rule)] py-2 text-right text-sm font-bold text-[var(--ink)] whitespace-nowrap">
                  {fmtMan(t.benefit)}
                </td>
              </tr>

              <tr>
                <td
                  className={`pt-3 pb-1 text-left text-sm font-bold ${
                    t.gap > 0 ? 'text-[var(--rise)]' : 'text-[var(--gain)]'
                  }`}
                >
                  {t.gap > 0 ? '부족' : '여유'}
                </td>
                <td
                  className={`pt-3 pb-1 text-right text-base font-bold whitespace-nowrap ${
                    t.gap > 0 ? 'text-[var(--rise)]' : 'text-[var(--gain)]'
                  }`}
                >
                  {fmtMan(Math.abs(t.gap))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 고객에게 보내기 */}
      <section
        id="sec-copy"
        aria-labelledby="h-copy"
        className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5 grid gap-3"
      >
        <h2 id="h-copy" className="text-sm font-semibold text-[var(--ink-soft)]">
          고객에게 보내기
        </h2>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          <span>카톡으로 보낼 요약 복사</span>
        </button>

        {copyFeedback && (
          <p
            role="status"
            className={`text-xs font-semibold ${
              copyFeedback.ok ? 'text-[var(--gain)]' : 'text-[var(--error)]'
            }`}
          >
            {copyFeedback.msg}
          </p>
        )}

        {showFallbackArea && (
          <textarea
            readOnly
            value={copySummaryText}
            aria-label="복사할 요약"
            onFocus={(e) => e.currentTarget.select()}
            className="min-h-[160px] w-full rounded-lg border border-[var(--rule)] bg-[var(--paper)] p-3 text-xs leading-relaxed text-[var(--ink)] outline-none"
          />
        )}
      </section>
    </div>
  );
}
