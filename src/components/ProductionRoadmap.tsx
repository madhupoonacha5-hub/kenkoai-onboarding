import { useState } from 'react';
import { ROADMAP_MILESTONES } from '../data/presets';

export function ProductionRoadmap() {
  const [phaseFilter, setPhaseFilter] = useState<'all' | '30' | '60' | '90'>('all');

  const items =
    phaseFilter === 'all'
      ? ROADMAP_MILESTONES
      : ROADMAP_MILESTONES.filter((m) => m.phase === phaseFilter);

  return (
    <section
      id="ship-roadmap"
      className="bg-white border border-slate-200 rounded-2xl p-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <p className="text-xs font-medium text-teal-700 mb-0.5">
            Production Ship Plan · From Simulated Demo to Production Engine
          </p>
          <h2 className="text-base font-bold text-slate-900">
            30-60-90 Day Build vs. Buy Roadmap
          </h2>
        </div>

        <div
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start lg:self-auto shrink-0"
          role="group"
          aria-label="Filter Roadmap Phase"
        >
          {(
            [
              ['all', 'All (90 Days)'],
              ['30', 'Days 1–30'],
              ['60', 'Days 31–60'],
              ['90', 'Days 61–90'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setPhaseFilter(val)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                phaseFilter === val
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1.5">
                <span className="font-semibold text-teal-800">{item.phaseLabel}</span>
                <span className="font-medium text-slate-700 whitespace-nowrap">
                  {item.strategy} · {item.owner}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">{item.title}</h3>
              <div className="space-y-1.5 text-xs">
                <p className="text-slate-500">
                  <strong className="text-slate-700 font-medium">Simulated today:</strong>{' '}
                  {item.currentlySimulated}
                </p>
                <p className="text-slate-700 leading-relaxed">
                  <strong className="text-slate-900 font-semibold">Production wire-up:</strong>{' '}
                  {item.productionTarget}
                </p>
              </div>
            </div>
            <div className="pt-2.5 border-t border-slate-200/80 text-xs font-medium text-emerald-800">
              Outcome: {item.impact}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
