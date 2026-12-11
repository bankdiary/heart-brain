import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { DiseaseGroup, DiseaseId, FACTS, MAN, fmtMan } from '../lib/cvCalc';

interface FactsSectionProps {
  factTab: DiseaseGroup;
  onSelectTab: (tab: DiseaseGroup) => void;
  onApplyDisease: (id: DiseaseId) => void;
}

const formatBarNum = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

export function FactsSection({ factTab, onSelectTab, onApplyDisease }: FactsSectionProps) {
  const [expanded, setExpanded] = useState(true);
  const fact = FACTS[factTab];

  return (
    <section
      id="sec-facts"
      aria-labelledby="h-facts"
      className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-semibold tracking-wide text-[var(--accent)]">먼저</span>
          <h2 id="h-facts" className="text-sm font-semibold text-[var(--ink-soft)]">
            2대질환, 숫자로 먼저 보기
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)] transition-colors hover:bg-[var(--paper)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap shrink-0"
        >
          <span>{expanded ? '접기' : '펼쳐 보기'}</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {expanded && (
        <div className="mt-4 grid gap-4">
          <div
            role="group"
            aria-label="질환 분류"
            className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--rule)] bg-[var(--paper)] p-1"
          >
            <button
              type="button"
              aria-pressed={factTab === 'brain'}
              onClick={() => onSelectTab('brain')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                factTab === 'brain'
                  ? 'bg-[var(--sheet)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
              }`}
            >
              뇌혈관질환
            </button>
            <button
              type="button"
              aria-pressed={factTab === 'heart'}
              onClick={() => onSelectTab('heart')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                factTab === 'heart'
                  ? 'bg-[var(--sheet)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
              }`}
            >
              심장질환
            </button>
          </div>

          <p className="text-base font-bold leading-snug text-[var(--ink)] text-balance keep-all">
            {fact.lead}
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {fact.tiles.map(([val, label, note]) => (
              <div
                key={label}
                className="flex flex-col justify-between gap-1 rounded-lg bg-[var(--paper)] p-3"
              >
                <span className="text-lg font-bold leading-tight text-[var(--rise)] tabular-nums">
                  {val}
                </span>
                <span className="text-xs font-semibold text-[var(--ink)] keep-all">{label}</span>
                <span className="text-[11px] text-[var(--ink-soft)] keep-all">{note}</span>
              </div>
            ))}
          </div>
          <p className="-mt-2 text-[11px] text-[var(--ink-soft)] keep-all">출처: {fact.tilesSrc}</p>

          <div className="grid gap-4">
            {fact.blocks.map((b) => {
              const stackTotal = b.stack ? b.stack.reduce((acc, x) => acc + x[1], 0) : 0;
              const maxCount = b.count ? Math.max(...b.count.map((x) => x[1])) : 1;
              const maxDays = b.days ? Math.max(...b.days.map((x) => x[1])) : 1;
              const maxMoney = b.money ? Math.max(...b.money.map((x) => x[1])) : 1;

              return (
                <div key={b.t} className="grid gap-2 border-t border-[var(--rule)] pt-3">
                  <h3 className="text-sm font-bold text-[var(--ink)] keep-all">{b.t}</h3>

                  {b.stack && (
                    <>
                      <div
                        role="img"
                        aria-label={b.stack.map((x) => `${x[0]} ${x[1]}${b.unit || ''}`).join(', ')}
                        className="flex h-7 overflow-hidden rounded-md text-xs font-bold text-white"
                      >
                        {b.stack.map((x, idx) => (
                          <div
                            key={x[0]}
                            style={{ width: `${((x[1] / stackTotal) * 100).toFixed(1)}%` }}
                            className={`flex items-center overflow-hidden px-2.5 whitespace-nowrap ${
                              idx === 0 ? 'bg-[var(--rise)]' : 'bg-[var(--accent)]'
                            }`}
                          >
                            {x[0]} {Math.round((x[1] / stackTotal) * 100)}%
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-[var(--ink-soft)] tabular-nums">
                        {b.stack.map((x) => `${x[0]} ${x[1]}${b.unit || ''}`).join(' · ')}
                      </p>
                    </>
                  )}

                  {b.pct && (
                    <div className="grid gap-2">
                      {b.pct.map((x, idx) => (
                        <div key={x[0]} className="grid gap-1">
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="text-[var(--ink)] keep-all">{x[0]}</span>
                            <span className="font-bold text-[var(--ink)] tabular-nums whitespace-nowrap">
                              {formatBarNum(x[1])}%
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--track)]" aria-hidden="true">
                            <div
                              style={{ width: `${Math.max(1, Math.min(100, x[1])).toFixed(1)}%` }}
                              className={`h-full rounded-full ${
                                b.hot === idx ? 'bg-[var(--rise)]' : 'bg-[var(--accent)]'
                              }`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {b.count && (
                    <div className="grid gap-2">
                      {b.count.map((x) => (
                        <div key={x[0]} className="grid gap-1">
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="text-[var(--ink)] keep-all">{x[0]}</span>
                            <span className="font-bold text-[var(--ink)] tabular-nums whitespace-nowrap">
                              {formatBarNum(x[1])}
                              {b.unit}
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--track)]" aria-hidden="true">
                            <div
                              style={{ width: `${Math.max(1, Math.min(100, (x[1] / maxCount) * 100)).toFixed(1)}%` }}
                              className="h-full rounded-full bg-[var(--accent)]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {b.days && (
                    <div className="grid gap-2">
                      {b.days.map((x) => (
                        <div key={x[0]} className="grid gap-1">
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="text-[var(--ink)] keep-all">{x[0]}</span>
                            <span className="font-bold text-[var(--ink)] tabular-nums whitespace-nowrap">
                              {formatBarNum(x[1])}
                              {b.unit}
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--track)]" aria-hidden="true">
                            <div
                              style={{ width: `${Math.max(1, Math.min(100, (x[1] / maxDays) * 100)).toFixed(1)}%` }}
                              className="h-full rounded-full bg-[var(--accent)]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {b.money && (
                    <div className="grid gap-2">
                      {b.money.map((x, idx) => (
                        <div key={x[0]} className="grid gap-1">
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="text-[var(--ink)] keep-all">{x[0]}</span>
                            <span className="font-bold text-[var(--ink)] tabular-nums whitespace-nowrap">
                              {fmtMan(x[1] * MAN)}
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--track)]" aria-hidden="true">
                            <div
                              style={{ width: `${Math.max(1, Math.min(100, (x[1] / maxMoney) * 100)).toFixed(1)}%` }}
                              className={`h-full rounded-full ${
                                idx === b.money!.length - 1 ? 'bg-[var(--rise)]' : 'bg-[var(--accent)]'
                              }`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="text-xs leading-relaxed text-[var(--ink)] keep-all">{b.note}</p>
                  <p className="text-[11px] text-[var(--ink-soft)] keep-all">출처: {b.src}</p>
                </div>
              );
            })}
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => onApplyDisease(fact.go)}
              className="min-h-[40px] rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
            >
              {fact.goLabel}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
