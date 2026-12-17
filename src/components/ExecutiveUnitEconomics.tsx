import { ArrowUpRight, Clock, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { computeExecutiveUnitEconomics, computeOperationalMetrics } from '../lib/migrationEngine';
import { LoadedDataset, MetricViewMode, StudioProfile } from '../types/kenko';

interface ExecutiveUnitEconomicsProps {
  viewMode: MetricViewMode;
  onViewModeChange: (mode: MetricViewMode) => void;
  specialistCount: number;
  onSpecialistCountChange: (count: number) => void;
  studio: StudioProfile;
  dataset: LoadedDataset | null;
  pipelineStage: number;
}

export function ExecutiveUnitEconomics({
  viewMode,
  onViewModeChange,
  specialistCount,
  onSpecialistCountChange,
  studio,
  dataset,
  pipelineStage,
}: ExecutiveUnitEconomicsProps) {
  const econ = computeExecutiveUnitEconomics(
    specialistCount,
    studio.monthlyArpuUsd,
    studio.avgMemberAutoPayUsd,
    dataset?.stats ?? null
  );

  const op = dataset ? computeOperationalMetrics(dataset.stats) : null;
  const hasOperationalMetrics = Boolean(op && pipelineStage >= 3);

  return (
    <section
      id="unit-economics"
      className="bg-white border border-slate-200 rounded-2xl p-6 mb-6"
      aria-label="Executive Unit Economics and Operational Metrics"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <p className="text-xs font-medium text-teal-700 mb-1">
            Why Now · Executive Unit Economics &amp; Capacity Model
          </p>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Turn onboarding from a 3-week bottleneck into a 24-hour revenue engine
          </h2>
        </div>

        <div
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start lg:self-auto shrink-0"
          role="group"
          aria-label="KPI View Toggle"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('executive')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'executive'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Executive Unit Economics
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('operational')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'operational'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Operational Metrics
          </button>
        </div>
      </div>

      {viewMode === 'executive' ? (
        <div className="pt-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-teal-700 shrink-0" />
              <span className="text-sm font-medium text-slate-700">
                Onboarding Team Size:{' '}
                <strong className="text-slate-900 tabular-nums">
                  {specialistCount} specialist{specialistCount > 1 ? 's' : ''}
                </strong>
              </span>
              <span className="text-xs text-slate-500 hidden md:inline">
                · Zero added payroll
              </span>
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor="specialist-range" className="text-xs text-slate-500 whitespace-nowrap">
                Scale specialists (1–10)
              </label>
              <input
                id="specialist-range"
                type="range"
                min={1}
                max={10}
                value={specialistCount}
                onChange={(e) => onSpecialistCountChange(Number(e.target.value))}
                className="w-32 accent-teal-700 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span>Onboarding Capacity Multiplier</span>
                <TrendingUp className="w-4 h-4 text-teal-700" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {econ.legacyTotalStudios} → {econ.kenkoTotalStudios}
                </span>
                <span className="text-xs font-semibold text-teal-700 tabular-nums">
                  studios/mo ({econ.capacityMultiplier}x)
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                1 specialist moves from {econ.legacyStudiosPerSpecialist} manual migrations/mo to{' '}
                {econ.kenkoStudiosPerSpecialist}+ automated launches/mo without adding headcount.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span>Faster Time-to-First-Dollar (TTFD)</span>
                <Clock className="w-4 h-4 text-teal-700" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  21d → 24h
                </span>
                <span className="text-xs font-semibold text-teal-700 tabular-nums">
                  +{econ.daysAccelerated} days pulled forward
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Accelerates SaaS MRR &amp; GMV payment volume by ~${econ.acceleratedRevenuePerStudio.toLocaleString()}/studio
                (${econ.monthlyCohortPullForward.toLocaleString()}/mo across cohort).
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span>Week-2 Danger Zone Churn</span>
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {econ.legacyDangerZoneDropoffPct}% → {econ.kenkoDropoffPct}%
                </span>
                <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                  {econ.savedStudiosPerMonth} saved/mo
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Automated CSV cleanup prevents Week-2 owner fatigue, protecting{' '}
                <strong className="text-slate-900 tabular-nums">
                  ${econ.protectedAnnualAcv.toLocaleString()}
                </strong>{' '}
                in annual ACV.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
              <span className="font-medium text-slate-800">
                Migration Timeline Comparison · Eliminating the Week-2 CSV Drop-Off Zone
              </span>
              <span className="tabular-nums text-slate-500">
                Legacy 21-day manual cycle vs. Kenko overnight cutover
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-slate-700">Legacy Mindbody Cutover (21 Days)</span>
                  <span className="text-amber-700 font-medium tabular-nums">28% stall in Week 2</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <div className="bg-slate-200/80 text-slate-700 px-2 py-1 rounded text-center">
                    Wk 1: Export CSV
                  </div>
                  <div className="bg-amber-100 text-amber-900 border border-amber-300 px-2 py-1 rounded text-center font-semibold">
                    Wk 2: Danger Zone
                  </div>
                  <div className="bg-slate-200/80 text-slate-700 px-2 py-1 rounded text-center">
                    Wk 3: Billing Risk
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-teal-50/50 border border-teal-200">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-teal-950">Kenko Automated Cutover (24 Hours)</span>
                  <span className="text-teal-700 font-medium flex items-center gap-0.5 tabular-nums">
                    Day-1 Live Revenue <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <div className="bg-teal-700 text-white px-2 py-1 rounded text-center font-medium">
                    Hr 0–2: Auto-Clean
                  </div>
                  <div className="bg-teal-700 text-white px-2 py-1 rounded text-center font-medium">
                    Hr 2–12: App Build
                  </div>
                  <div className="bg-emerald-700 text-white px-2 py-1 rounded text-center font-medium">
                    Hr 24: Sign-Off &amp; Pay
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-white">
            <div className="text-xs text-slate-500 mb-1">Manual Hours Saved</div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {hasOperationalMetrics && op ? `${op.manualHoursSaved} hrs` : '—'}
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Calculated as (records × 1.7 min + 170 min fixed setup) ÷ 60
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-white">
            <div className="text-xs text-slate-500 mb-1">Time-to-Live</div>
            <div className="text-2xl font-bold text-slate-900">24h Overnight</div>
            <p className="text-xs text-slate-500 mt-1.5">
              Automated CSV cleanup, brand extraction &amp; TestFlight packager
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-white">
            <div className="text-xs text-slate-500 mb-1">Day-1 Readiness</div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {hasOperationalMetrics && op ? `${op.readinessPct}%` : '—'}
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              100% − 0.5% per pending payment token − 0.05% per unverified phone
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
