import { Fragment, useState } from 'react';
import {
  AcuteOptionKey,
  DiseaseSpec,
  MAN,
  OPT_LABELS,
  Phase,
  PhaseSelection,
  REHAB_OPTS,
  TreatmentCard,
  fmtMan,
  manTxt,
  num,
} from '../lib/cvCalc';

interface TreatmentSectionProps {
  disease: DiseaseSpec;
  recur: boolean;
  recurYear: number;
  proc: Record<Phase, PhaseSelection>;
  cards: TreatmentCard[];
  onToggleAcuteOption: (phase: Phase, opt: AcuteOptionKey) => void;
  onSelectRehab: (phase: Phase, months: number) => void;
  onUpdateCardField: (cardId: string, field: 'g' | 'n' | 'days' | 'icu' | 'monthly' | 'monthlyN', value: number) => void;
  onToggleCardSp: (cardId: string, sp: boolean) => void;
  onResetCards: () => void;
}

function cardCostText(c: TreatmentCard): string {
  if (c.kind === 'rehab') return fmtMan(((c.monthly || 0) + (c.monthlyN || 0)) * (c.months || 0));
  const v = c.g + c.n;
  return v > 0 ? fmtMan(v) : '';
}

function CardMetadata({ c }: { c: TreatmentCard }) {
  const items: Array<{ text: string; tone?: 'gain' | 'rise' }> = [];
  if (c.kind === 'rehab') {
    items.push({ text: '급여 · 본인 20%' });
    items.push({ text: `입원 ${30 * (c.months || 0)}일` });
    if ((c.monthlyN || 0) > 0) items.push({ text: `비급여 월 ${fmtMan(c.monthlyN || 0)}`, tone: 'rise' });
  } else if (c.kind === 'acute') {
    items.push(
      c.sp
        ? { text: '산정특례 5% · 30일까지', tone: 'gain' }
        : { text: '급여 · 본인 20%' }
    );
    items.push({ text: `입원 ${Math.round(c.days) || 0}일` });
    if (c.icu > 0) items.push({ text: `중환자실 ${Math.round(c.icu)}일` });
    if (c.n > 0) items.push({ text: `비급여 ${fmtMan(c.n)}`, tone: 'rise' });
  } else {
    items.push(c.g > 0 ? { text: '급여', tone: 'gain' } : { text: '기본 진료비에 포함', tone: 'gain' });
    if (c.days > 0) items.push({ text: `입원 +${Math.round(c.days)}일` });
    if (c.icu > 0) items.push({ text: `중환자실 +${Math.round(c.icu)}일` });
    if (c.n > 0) items.push({ text: `비급여 ${fmtMan(c.n)}`, tone: 'rise' });
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
      {items.map((item, idx) => (
        <Fragment key={item.text}>
          {idx > 0 && (
            <span className="text-[var(--ink-soft)]" aria-hidden="true">
              ·
            </span>
          )}
          <span
            className={
              item.tone === 'gain'
                ? 'font-semibold text-[var(--gain)]'
                : item.tone === 'rise'
                ? 'font-semibold text-[var(--rise)]'
                : 'text-[var(--ink-soft)]'
            }
          >
            {item.text}
          </span>
        </Fragment>
      ))}
    </div>
  );
}

interface CardNumInputProps {
  id: string;
  label: string;
  initialVal: string;
  unit: string;
  isDay?: boolean;
  onCommit: (val: number) => void;
}

function CardNumInput({ id, label, initialVal, unit, isDay, onCommit }: CardNumInputProps) {
  const [raw, setRaw] = useState(initialVal);
  const [lastProp, setLastProp] = useState(initialVal);
  if (initialVal !== lastProp) {
    setLastProp(initialVal);
    setRaw(initialVal);
  }

  const parsed = num(raw);
  const max = isDay ? 366 : 1e6;
  const valid = isFinite(parsed) && parsed >= 0 && parsed <= max;

  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-[var(--ink-soft)]">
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
          value={raw}
          onChange={(e) => {
            const next = e.target.value;
            setRaw(next);
            const v = num(next);
            if (isFinite(v) && v >= 0 && v <= max) {
              onCommit(isDay ? Math.round(v) : Math.round(v * MAN));
            }
          }}
          className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm font-semibold text-[var(--ink)] outline-none tabular-nums"
        />
        <span className="pr-2.5 text-xs font-semibold text-[var(--ink-soft)] whitespace-nowrap">{unit}</span>
      </div>
    </div>
  );
}

export function TreatmentSection({
  disease,
  recur,
  recurYear,
  proc,
  cards,
  onToggleAcuteOption,
  onSelectRehab,
  onUpdateCardField,
  onToggleCardSp,
  onResetCards,
}: TreatmentSectionProps) {
  const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({});

  const togglePanel = (id: string) => {
    setOpenPanels((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderPhase = (ph: Phase, title: string, subtitle: string) => {
    const sel = proc[ph];
    const phaseCards = cards.filter((c) => c.phase === ph);

    return (
      <div className="grid gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--ink)]">{title}</h3>
          <span className="text-xs font-medium text-[var(--ink-soft)]">{subtitle}</span>
        </div>

        <div className="grid gap-2">
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[76px_1fr] sm:items-start">
            <span className="pt-1.5 text-xs font-semibold text-[var(--ink-soft)]">
              {disease.multi ? '급성기 치료' : '시술·수술'}
            </span>
            <div role="group" aria-label={`${title} ${disease.multi ? '급성기 치료' : '시술·수술'}`} className="flex flex-wrap gap-1.5">
              {disease.opts.map((opt) => {
                const pressed = disease.multi
                  ? sel.acute.includes(opt)
                  : opt === 'none'
                  ? sel.acute.length === 0
                  : sel.acute[0] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => onToggleAcuteOption(ph, opt)}
                    className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      pressed
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--rule)] bg-[var(--sheet)] text-[var(--ink)] hover:bg-[var(--paper)]'
                    }`}
                  >
                    {OPT_LABELS[opt]}
                  </button>
                );
              })}
            </div>
          </div>

          {disease.rehab && (
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[76px_1fr] sm:items-start">
              <span className="pt-1.5 text-xs font-semibold text-[var(--ink-soft)]">재활 입원</span>
              <div role="group" aria-label={`${title} 재활 입원`} className="flex flex-wrap gap-1.5">
                {REHAB_OPTS.map(([months, label]) => {
                  const pressed = sel.rehab === months;
                  return (
                    <button
                      key={months}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => onSelectRehab(ph, months)}
                      className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                        pressed
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--rule)] bg-[var(--sheet)] text-[var(--ink)] hover:bg-[var(--paper)]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="grid divide-y divide-[var(--rule)] rounded-lg border border-[var(--rule)] bg-[var(--sheet)]">
          {phaseCards.map((c, idx) => {
            const isOpen = !!openPanels[c.id];
            const costText = cardCostText(c);
            return (
              <div key={c.id} className="grid gap-1.5 px-3 py-2.5">
                <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="grid h-5 w-5 place-items-center rounded-full bg-[var(--accent-wash)] text-[11px] font-bold text-[var(--accent)] tabular-nums"
                  >
                    {idx + 1}
                  </span>
                  <span className="text-sm font-semibold text-[var(--ink)] keep-all">{c.name}</span>
                  <span className="text-sm font-bold text-[var(--ink)] tabular-nums whitespace-nowrap">
                    {costText}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pl-7">
                  <CardMetadata c={c} />
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => togglePanel(c.id)}
                    className="text-xs font-semibold text-[var(--accent)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
                  >
                    {isOpen ? '접기' : '바꾸기'}
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-1 grid gap-2.5 border-t border-dashed border-[var(--rule)] pt-2.5 pl-7">
                    {c.kind === 'rehab' ? (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <CardNumInput
                          id={`cf-monthly-${c.id}`}
                          label="한 달 급여 진료비"
                          initialVal={manTxt(c.monthly || 0)}
                          unit="만 원"
                          onCommit={(val) => onUpdateCardField(c.id, 'monthly', val)}
                        />
                        <CardNumInput
                          id={`cf-monthlyN-${c.id}`}
                          label="한 달 비급여"
                          initialVal={manTxt(c.monthlyN || 0)}
                          unit="만 원"
                          onCommit={(val) => onUpdateCardField(c.id, 'monthlyN', val)}
                        />
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <CardNumInput
                            id={`cf-g-${c.id}`}
                            label={c.kind === 'acute' ? '급여 진료비' : '급여 진료비(추가분)'}
                            initialVal={manTxt(c.g)}
                            unit="만 원"
                            onCommit={(val) => onUpdateCardField(c.id, 'g', val)}
                          />
                          <CardNumInput
                            id={`cf-n-${c.id}`}
                            label="비급여"
                            initialVal={manTxt(c.n)}
                            unit="만 원"
                            onCommit={(val) => onUpdateCardField(c.id, 'n', val)}
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <CardNumInput
                            id={`cf-days-${c.id}`}
                            label={c.kind === 'acute' ? '입원일수' : '늘어나는 입원일수'}
                            initialVal={String(c.days)}
                            unit="일"
                            isDay
                            onCommit={(val) => onUpdateCardField(c.id, 'days', val)}
                          />
                          <CardNumInput
                            id={`cf-icu-${c.id}`}
                            label={c.kind === 'acute' ? '그중 중환자실' : '늘어나는 중환자실'}
                            initialVal={String(c.icu)}
                            unit="일"
                            isDay
                            onCommit={(val) => onUpdateCardField(c.id, 'icu', val)}
                          />
                        </div>
                        {c.kind === 'acute' && (
                          <div className="grid gap-1">
                            <span className="text-xs font-semibold text-[var(--ink-soft)]">
                              산정특례(5%, 30일까지)
                            </span>
                            <div className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--rule)] bg-[var(--paper)] p-1">
                              {[
                                [true, '적용'],
                                [false, '미적용'],
                              ].map(([val, text]) => {
                                const active = !!c.sp === !!val;
                                return (
                                  <button
                                    key={String(val)}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => onToggleCardSp(c.id, !!val)}
                                    className={`min-h-[32px] rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                                      active
                                        ? 'bg-[var(--sheet)] text-[var(--ink)] shadow-xs'
                                        : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                                    }`}
                                  >
                                    {String(text)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                    <p className="text-[11px] text-[var(--ink-soft)] keep-all">근거: {c.src}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section
      id="sec-treat"
      aria-labelledby="h-treat"
      className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5 grid gap-4"
    >
      <div className="flex items-baseline gap-2">
        <span className="text-xs font-bold text-[var(--accent)]">2</span>
        <h2 id="h-treat" className="text-sm font-semibold text-[var(--ink-soft)]">
          치료 과정
        </h2>
      </div>
      <p className="text-xs text-[var(--ink-soft)] keep-all">
        질환을 고르면 중증 기준의 과정이 들어갑니다. 버튼으로 시술과 재활 기간을 바꾸고, 단계마다 &apos;바꾸기&apos;로 비용과 입원일수를 고칠 수 있습니다.
      </p>

      {renderPhase('first', '첫 발병', '1년 차')}

      {recur && (
        <div className="border-t border-[var(--rule)] pt-4">
          {renderPhase('recur', '재발', `${recurYear}년 차`)}
        </div>
      )}

      <div>
        <button
          type="button"
          onClick={onResetCards}
          className="text-xs font-semibold text-[var(--accent)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          이 질환의 기본 과정으로 되돌리기
        </button>
      </div>
    </section>
  );
}
