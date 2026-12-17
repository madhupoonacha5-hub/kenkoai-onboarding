import { Check, ChevronDown, Info, Loader2, Play, RotateCcw } from 'lucide-react';

export interface PipelineStageState {
  status: 'idle' | 'running' | 'done';
  progress: number;
  logs: string[];
  open: boolean;
}

interface OnboardingPipelineProps {
  stages: PipelineStageState[];
  isRunning: boolean;
  showRealVsSim: boolean;
  onToggleRealVsSim: () => void;
  onToggleStageOpen: (index: number) => void;
  onRunSimulation: () => void;
  onReset: () => void;
  onOpenAuditDiff: () => void;
  hasAuditDiff: boolean;
}

const STAGE_TITLES = [
  'AI Brand & Storefront Crawler',
  'Schedule & Instructor Mapper',
  'Smart Legacy Data Migrator (Mindbody to Kenko)',
  'White-Label App & TestFlight Packager',
];

export function OnboardingPipeline({
  stages,
  isRunning,
  showRealVsSim,
  onToggleRealVsSim,
  onToggleStageOpen,
  onRunSimulation,
  onReset,
  onOpenAuditDiff,
  hasAuditDiff,
}: OnboardingPipelineProps) {
  return (
    <section className="space-y-4 mb-5">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onRunSimulation}
          disabled={isRunning}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isRunning ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
          {isRunning ? 'Running Overnight Pipeline…' : 'Run Overnight Onboarding Simulation'}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>

        <button
          type="button"
          aria-expanded={showRealVsSim}
          onClick={onToggleRealVsSim}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Info className="w-3.5 h-3.5 text-slate-500" />
          What is real vs simulated?
        </button>
      </div>

      {showRealVsSim && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 text-xs text-slate-700 space-y-1.5">
          <p>
            <strong className="text-slate-900">Real in this browser engine:</strong> CSV parsing,
            Mindbody-to-Kenko schema mapping, duplicate email merging, E.164 phone normalization,
            active class-pack &amp; payment-token portability checks, dynamic brand theme contrast
            calculation, and interactive booking/credit/waitlist logic.
          </p>
          <p>
            <strong className="text-slate-900">Simulated in demo:</strong> live website crawling,
            timetable extraction, Apple Developer/TestFlight builds, Twilio WhatsApp/SMS Stripe
            SetupIntent links, and AI concierge responses (see the{' '}
            <a href="#ship-roadmap" className="font-semibold text-teal-800 underline">
              30-60-90 Day Production Roadmap
            </a>{' '}
            below for exact ship plan).
          </p>
          <p className="text-[11px] text-slate-500">
            Not affiliated with Mindbody, Apple, Stripe, or WhatsApp. Synthetic sample data only.
          </p>
        </div>
      )}

      <div className="space-y-2.5">
        {STAGE_TITLES.map((title, idx) => {
          const st = stages[idx];
          return (
            <div
              key={title}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => onToggleStageOpen(idx)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50/60 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      st.status === 'done'
                        ? 'bg-emerald-100 text-emerald-800'
                        : st.status === 'running'
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {st.status === 'done' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : st.status === 'running' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 truncate">{title}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {idx === 2 && hasAuditDiff && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenAuditDiff();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          onOpenAuditDiff();
                        }
                      }}
                      className="px-2.5 py-1 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md whitespace-nowrap"
                    >
                      View Data Audit Diff
                    </span>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      st.open ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              <div className="h-1 bg-slate-100 w-full">
                <div
                  className="h-full bg-teal-600 transition-all duration-200"
                  style={{ width: `${st.progress}%` }}
                />
              </div>

              {st.open && st.logs.length > 0 && (
                <div className="px-4 py-3 bg-slate-900 text-slate-200 font-mono text-[11px] space-y-1 leading-relaxed">
                  {st.logs.map((line, lineIdx) => (
                    <div key={lineIdx}>{line}</div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
