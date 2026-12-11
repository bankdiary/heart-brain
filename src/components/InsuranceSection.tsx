import { ChevronDown } from 'lucide-react';
import {
  CalcResult,
  DX,
  InsKey,
  IntegConfig,
  SILSON,
  SILSON_HINTS,
  fmtMan,
  josa,
  num,
  wonOf,
} from '../lib/cvCalc';

export interface SilsonOverrides {
  rg: string;
  rn: string;
  limA: string;
  limN: string;
}

export type InsuranceGroupId = 'silson' | 'dx' | 'fixed' | 'major' | 'integ' | 'care';

interface InsuranceSectionProps {
  gen: number;
  silsonOv: SilsonOverrides;
  insStr: Record<InsKey, string>;
  thromboMode: 'first' | 'yearly';
  integOn: boolean;
  integStr: Record<keyof IntegConfig, string>;
  openGroups: Record<InsuranceGroupId, boolean>;
  result: CalcResult;
  onToggleGroup: (group: InsuranceGroupId) => void;
  onSelectGen: (gen: number) => void;
  onChangeSilsonOv: (field: keyof SilsonOverrides, val: string) => void;
  onChangeIns: (key: InsKey, val: string) => void;
  onChangeThromboMode: (mode: 'first' | 'yearly') => void;
  onToggleInteg: (on: boolean) => void;
  onChangeIntegStr: (field: keyof IntegConfig, val: string) => void;
  onFillSample: () => void;
  onClearAll: () => void;
}

export function InsuranceSection({
  gen,
  silsonOv,
  insStr,
  thromboMode,
  integOn,
  integStr,
  openGroups,
  result,
  onToggleGroup,
  onSelectGen,
  onChangeSilsonOv,
  onChangeIns,
  onChangeThromboMode,
  onToggleInteg,
  onChangeIntegStr,
  onFillSample,
  onClearAll,
}: InsuranceSectionProps) {
  const plan = SILSON[gen];
  const d = result.disease;
  const treats = result.steps.filter((s) => s.type === 'treat');

  const insValid = (val: string) => val.trim() === '' || (isFinite(num(val)) && num(val) >= 0);
  const pctValid = (val: string) => {
    if (val.trim() === '') return true;
    const v = num(val);
    return isFinite(v) && v >= 0 && v <= 100;
  };
  const insWonVal = (k: InsKey) => {
    const v = wonOf(insStr[k]);
    return isFinite(v) ? v : 0;
  };

  const countFilled = (keys: InsKey[]) => keys.filter((k) => insWonVal(k) > 0).length;
  const dxCnt = countFilled(['dxCere', 'dxStroke', 'dxHem', 'dxIHD', 'dxAMI']);
  const fixedCnt = countFilled(['surgCere', 'surgHeart', 'thrombo']);
  const majorCnt = countFilled(['major2']);
  const careCnt = countFilled(['careIns']);
  const integTotalWon = wonOf(integStr.total);

  const yearsOf = (test: (s: (typeof treats)[number]) => boolean) =>
    [...new Set(treats.filter(test).map((s) => s.y))];
  const isSurg = (s: (typeof treats)[number]) =>
    s.kind === 'evt' || s.kind === 'crani' || s.kind === 'pci' || s.kind === 'cabg';

  const surgCereYears = d.group === 'brain' ? yearsOf(isSurg) : [];
  const surgHeartYears = d.group === 'heart' ? yearsOf(isSurg) : [];
  const thromboYears = yearsOf((s) => s.kind === 'tpa');
  const majorYears = [
    ...new Set(
      result.steps
        .filter((s) => s.pays.some((p) => p.key === 'major2') || s.misses.some((m) => m.key === 'major2'))
        .map((s) => s.y)
    ),
  ];

  const renderAccordionHeader = (id: InsuranceGroupId, title: string, summary: string, active: boolean) => (
    <button
      type="button"
      aria-expanded={openGroups[id]}
      onClick={() => onToggleGroup(id)}
      className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left transition-colors hover:bg-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
    >
      <span className="text-sm font-semibold text-[var(--ink)]">{title}</span>
      <span className="flex items-center gap-2 shrink-0">
        <span className={`text-xs ${active ? 'font-semibold text-[var(--accent)]' : 'text-[var(--ink-soft)]'}`}>
          {summary}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[var(--ink-soft)] transition-transform duration-150 ${
            openGroups[id] ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </span>
    </button>
  );

  const renderMoneyInput = (
    id: string,
    label: string,
    value: string,
    onChange: (val: string) => void,
    unit = '만 원',
    valid = true
  ) => (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-[var(--ink-soft)] keep-all">
        {label}
      </label>
      <div
        className={`flex items-center rounded-lg border bg-[var(--paper)] focus-within:ring-1 ${
          valid
            ? 'border-[var(--rule)] focus-within:border-[var(--accent)] focus-within:ring-[var(--accent)]'
            : 'border-[var(--error)] focus-within:ring-[var(--error)]'
        }`}
      >
        <input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm font-semibold text-[var(--ink)] outline-none tabular-nums"
        />
        <span className="pr-3 text-xs font-semibold text-[var(--ink-soft)] whitespace-nowrap">{unit}</span>
      </div>
    </div>
  );

  return (
    <section
      id="sec-ins"
      aria-labelledby="h-ins"
      className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5 grid gap-3.5"
    >
      <div className="flex items-baseline gap-2">
        <span className="text-xs font-bold text-[var(--accent)]">3</span>
        <h2 id="h-ins" className="text-sm font-semibold text-[var(--ink-soft)]">
          가입한 보험
        </h2>
      </div>
      <p className="text-xs text-[var(--ink-soft)] keep-all">
        금액은 증권의 가입금액을 만 원 단위로 넣으세요. 비워 두면 없는 것으로 봅니다.
      </p>

      {/* 실손의료비 */}
      <div className="overflow-hidden rounded-lg border border-[var(--rule)]">
        {renderAccordionHeader('silson', '실손의료비', gen ? `${gen}세대` : '없음', gen > 0)}
        {openGroups.silson && (
          <div className="grid gap-3 border-t border-[var(--rule)] p-3.5">
            <div
              role="group"
              aria-label="실손 세대"
              className="grid grid-cols-3 gap-1 rounded-lg border border-[var(--rule)] bg-[var(--paper)] p-1 sm:grid-cols-6"
            >
              {[0, 1, 2, 3, 4, 5].map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={gen === g}
                  onClick={() => onSelectGen(g)}
                  className={`min-h-[34px] rounded-md px-1.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    gen === g
                      ? 'bg-[var(--sheet)] text-[var(--ink)] shadow-xs'
                      : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {g === 0 ? '없음' : `${g}세대`}
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--ink-soft)] keep-all">{SILSON_HINTS[gen]}</p>

            {plan && (
              <details className="group">
                <summary className="cursor-pointer text-xs font-semibold text-[var(--accent)] hover:underline">
                  증권 보고 조건 바꾸기
                </summary>
                <div className="mt-2.5 grid gap-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    {renderMoneyInput(
                      'so-rg',
                      '급여 자기부담',
                      silsonOv.rg,
                      (v) => onChangeSilsonOv('rg', v),
                      '%',
                      pctValid(silsonOv.rg)
                    )}
                    {renderMoneyInput(
                      'so-rn',
                      '비급여 자기부담',
                      silsonOv.rn,
                      (v) => onChangeSilsonOv('rn', v),
                      '%',
                      pctValid(silsonOv.rn)
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {renderMoneyInput(
                      'so-limA',
                      plan.split ? '급여 한도(1년)' : '입원 한도(1년)',
                      silsonOv.limA,
                      (v) => onChangeSilsonOv('limA', v),
                      '만 원',
                      insValid(silsonOv.limA)
                    )}
                    {plan.split &&
                      renderMoneyInput(
                        'so-limN',
                        '비급여 한도(1년)',
                        silsonOv.limN,
                        (v) => onChangeSilsonOv('limN', v),
                        '만 원',
                        insValid(silsonOv.limN)
                      )}
                  </div>
                </div>
              </details>
            )}
          </div>
        )}
      </div>

      {/* 진단비 */}
      <div id="grp-dx" className="overflow-hidden rounded-lg border border-[var(--rule)]">
        {renderAccordionHeader('dx', '진단비', dxCnt ? `${dxCnt}개 입력` : '없음', dxCnt > 0)}
        {openGroups.dx && (
          <div className="grid gap-3 border-t border-[var(--rule)] p-3.5">
            <p className="text-xs text-[var(--ink-soft)] keep-all">
              이름이 비슷해도 받는 질병코드 범위가 다릅니다. 칸 아래에 고른 질환을 받는지 표시됩니다.
            </p>
            {DX.map((x) => {
              const sameGroup = x.group === d.group;
              const covered = d.dxKeys.includes(x.key);
              const statText = !sameGroup
                ? `${d.name}${josa(d.name, '과', '와')} 무관한 담보입니다.`
                : covered
                ? `${d.name}(${d.code})도 받습니다.`
                : `${d.name}(${d.code})은 이 범위 밖이라 받지 못합니다.`;

              return (
                <div key={x.key} className="grid gap-1">
                  {renderMoneyInput(
                    `i-${x.key}`,
                    `${x.label} (${x.range})`,
                    insStr[x.key],
                    (v) => onChangeIns(x.key, v),
                    '만 원',
                    insValid(insStr[x.key])
                  )}
                  <p
                    className={`text-xs keep-all ${
                      !sameGroup
                        ? 'text-[var(--ink-soft)]'
                        : covered
                        ? 'font-semibold text-[var(--gain)]'
                        : 'font-semibold text-[var(--rise)]'
                    }`}
                  >
                    {statText}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 수술·시술·혈전용해(정액) */}
      <div id="grp-fixed" className="overflow-hidden rounded-lg border border-[var(--rule)]">
        {renderAccordionHeader(
          'fixed',
          '수술·시술·혈전용해(정액)',
          fixedCnt ? `${fixedCnt}개 입력` : '없음',
          fixedCnt > 0
        )}
        {openGroups.fixed && (
          <div className="grid gap-3 border-t border-[var(--rule)] p-3.5">
            <div className="grid gap-1">
              {renderMoneyInput(
                'i-surgCere',
                '뇌혈관질환 수술비(수술·혈관중재술 1회마다)',
                insStr.surgCere,
                (v) => onChangeIns('surgCere', v),
                '만 원',
                insValid(insStr.surgCere)
              )}
              <p
                className={`text-xs keep-all ${
                  surgCereYears.length ? 'font-semibold text-[var(--gain)]' : 'text-[var(--ink-soft)]'
                }`}
              >
                {surgCereYears.length
                  ? `이 과정: ${surgCereYears.map((y) => `${y}년 차`).join('·')}에 수술·시술 있음`
                  : d.group === 'brain'
                  ? '이 과정에 수술·시술이 없어 받지 않습니다.'
                  : `${d.name}${josa(d.name, '은', '는')} 뇌혈관질환이 아니어서 해당 없음`}
              </p>
            </div>

            <div className="grid gap-1">
              {renderMoneyInput(
                'i-surgHeart',
                '허혈성심장질환 수술비(수술·스텐트 1회마다)',
                insStr.surgHeart,
                (v) => onChangeIns('surgHeart', v),
                '만 원',
                insValid(insStr.surgHeart)
              )}
              <p
                className={`text-xs keep-all ${
                  surgHeartYears.length ? 'font-semibold text-[var(--gain)]' : 'text-[var(--ink-soft)]'
                }`}
              >
                {surgHeartYears.length
                  ? `이 과정: ${surgHeartYears.map((y) => `${y}년 차`).join('·')}에 수술·시술 있음`
                  : d.group === 'heart'
                  ? '이 과정에 수술·시술이 없어 받지 않습니다.'
                  : `${d.name}${josa(d.name, '은', '는')} 심장질환이 아니어서 해당 없음`}
              </p>
            </div>

            <div className="grid gap-1">
              <div className="grid grid-cols-[1fr_112px] items-end gap-2">
                {renderMoneyInput(
                  'i-thrombo',
                  '혈전용해치료비',
                  insStr.thrombo,
                  (v) => onChangeIns('thrombo', v),
                  '만 원',
                  insValid(insStr.thrombo)
                )}
                <div
                  role="group"
                  aria-label="혈전용해치료비 지급 방식"
                  className="grid h-[38px] grid-cols-2 gap-1 rounded-lg border border-[var(--rule)] bg-[var(--paper)] p-1"
                >
                  {(
                    [
                      ['first', '최초'],
                      ['yearly', '매년'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={thromboMode === mode}
                      onClick={() => onChangeThromboMode(mode)}
                      className={`rounded-md text-xs font-semibold transition-colors ${
                        thromboMode === mode
                          ? 'bg-[var(--sheet)] text-[var(--ink)] shadow-xs'
                          : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <p
                className={`text-xs keep-all ${
                  thromboYears.length ? 'font-semibold text-[var(--gain)]' : 'text-[var(--ink-soft)]'
                }`}
              >
                {thromboYears.length
                  ? `이 과정: ${thromboYears.map((y) => `${y}년 차`).join('·')}에 혈전용해제 있음`
                  : '이 과정에 혈전용해제 투여가 없습니다.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2대질환 주요치료비 */}
      <div id="grp-major" className="overflow-hidden rounded-lg border border-[var(--rule)]">
        {renderAccordionHeader('major', '2대질환 주요치료비', majorCnt ? `${majorCnt}개 입력` : '없음', majorCnt > 0)}
        {openGroups.major && (
          <div className="grid gap-3 border-t border-[var(--rule)] p-3.5">
            <div className="grid gap-1">
              {renderMoneyInput(
                'i-major2',
                '2대질환 주요치료비(진단 후 10년, 해마다 1회)',
                insStr.major2,
                (v) => onChangeIns('major2', v),
                '만 원',
                insValid(insStr.major2)
              )}
              <p
                className={`text-xs keep-all ${
                  majorYears.length ? 'font-semibold text-[var(--gain)]' : 'text-[var(--ink-soft)]'
                }`}
              >
                {majorYears.length
                  ? `이 과정: ${majorYears.map((y) => `${y}년 차`).join('·')}에 주요치료(수술·혈전용해·중환자실) 있음`
                  : '이 과정에는 주요치료가 없습니다.'}
              </p>
            </div>
            <p className="text-xs text-[var(--ink-soft)] keep-all">
              뇌혈관질환(I60~I69)·허혈성심장질환(I20~I25)으로 그해에 수술(혈관중재술 포함), 혈전용해치료, 종합병원 이상 중환자실 치료 중 하나를 받으면 1번 받는 것으로 계산합니다. 재활 입원만 한 해에는 나오지 않습니다.
            </p>
          </div>
        )}
      </div>

      {/* 통합 심뇌치료비(10억 통장형) */}
      <div id="grp-integ" className="overflow-hidden rounded-lg border border-[var(--rule)]">
        {renderAccordionHeader(
          'integ',
          '통합 심뇌치료비(10억 통장형)',
          integOn ? `10년 ${fmtMan(isFinite(integTotalWon) ? integTotalWon : 0)}` : '없음',
          integOn
        )}
        {openGroups.integ && (
          <div className="grid gap-3 border-t border-[var(--rule)] p-3.5">
            <div
              role="group"
              aria-label="통합 심뇌치료비 가입 여부"
              className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--rule)] bg-[var(--paper)] p-1"
            >
              <button
                type="button"
                aria-pressed={!integOn}
                onClick={() => onToggleInteg(false)}
                className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                  !integOn
                    ? 'bg-[var(--sheet)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                없음
              </button>
              <button
                type="button"
                aria-pressed={integOn}
                onClick={() => onToggleInteg(true)}
                className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors ${
                  integOn
                    ? 'bg-[var(--sheet)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                가입
              </button>
            </div>

            {integOn && (
              <div className="grid gap-3">
                <div className="grid grid-cols-2 gap-2.5">
                  {renderMoneyInput(
                    'ig-total',
                    '통합 한도(10년)',
                    integStr.total,
                    (v) => onChangeIntegStr('total', v),
                    '만 원',
                    insValid(integStr.total)
                  )}
                  {renderMoneyInput(
                    'ig-limit',
                    '1년 한도',
                    integStr.limit,
                    (v) => onChangeIntegStr('limit', v),
                    '만 원',
                    insValid(integStr.limit)
                  )}
                </div>

                <div className="grid gap-2.5 rounded-lg bg-[var(--paper)] p-3">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {renderMoneyInput(
                      'ig-surg',
                      '수술(개두·개흉, 1회마다)',
                      integStr.surg,
                      (v) => onChangeIntegStr('surg', v),
                      '만 원',
                      insValid(integStr.surg)
                    )}
                    {renderMoneyInput(
                      'ig-interv',
                      '혈관중재술(스텐트·혈전제거, 1회마다)',
                      integStr.interv,
                      (v) => onChangeIntegStr('interv', v),
                      '만 원',
                      insValid(integStr.interv)
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {renderMoneyInput(
                      'ig-thrombo',
                      '혈전용해치료(1회마다)',
                      integStr.thrombo,
                      (v) => onChangeIntegStr('thrombo', v),
                      '만 원',
                      insValid(integStr.thrombo)
                    )}
                    {renderMoneyInput(
                      'ig-icu',
                      '중환자실 치료(입원 1회마다)',
                      integStr.icu,
                      (v) => onChangeIntegStr('icu', v),
                      '만 원',
                      insValid(integStr.icu)
                    )}
                  </div>
                </div>

                <p className="text-xs text-[var(--ink-soft)] keep-all">
                  치료를 받을 때마다 항목별 금액을 받고, 1년 한도와 10년 통합 한도 안에서만 받습니다. 기본값은 예시이니 증권을 보고 바꾸세요. 10년마다 한도가 다시 채워지는 상품도 있으나 이 계산은 10년까지만 봅니다.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 간병 */}
      <div id="grp-care" className="overflow-hidden rounded-lg border border-[var(--rule)]">
        {renderAccordionHeader('care', '간병', careCnt ? `${careCnt}개 입력` : '없음', careCnt > 0)}
        {openGroups.care && (
          <div className="grid gap-2.5 border-t border-[var(--rule)] p-3.5">
            {renderMoneyInput(
              'i-careIns',
              '간병인 사용일당(하루)',
              insStr.careIns,
              (v) => onChangeIns('careIns', v),
              '만 원',
              insValid(insStr.careIns)
            )}
            <p className="text-xs text-[var(--ink-soft)] keep-all">
              간병인을 쓰거나 간호간병통합병동에 입원한 날만 받는 것으로 계산합니다. 중환자실에 있는 날은 간병 날수에서 뺍니다.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={onFillSample}
          className="min-h-[38px] rounded-lg border border-[var(--rule)] bg-[var(--sheet)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
        >
          예시 보험 넣기
        </button>
        <button
          type="button"
          onClick={onClearAll}
          className="min-h-[38px] rounded-lg border border-[var(--rule)] bg-[var(--sheet)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-soft)] transition-colors hover:bg-[var(--paper)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
        >
          보험 모두 지우기
        </button>
      </div>
      <p className="text-xs text-[var(--ink-soft)] keep-all">
        예시 보험: 예전에 많이 가입한 뇌출혈 진단비 3,000만 원 + 급성심근경색 진단비 3,000만 원
      </p>
    </section>
  );
}
