import { Check, Copy, Globe, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { AE_QUICK_PROSPECTS, STUDIO_PRESETS } from '../data/presets';
import { EngineMode, StudioKey, StudioProfile } from '../types/kenko';

interface StudioAndTrialSetupProps {
  engineMode: EngineMode;
  onEngineModeChange: (mode: EngineMode) => void;
  selectedPresetKey: StudioKey;
  onSelectPreset: (key: StudioKey) => void;
  customName: string;
  customUrl: string;
  customHex: string;
  onCustomChange: (fields: { name?: string; url?: string; hex?: string }) => void;
  activeStudio: StudioProfile;
  onLaunchInstantTrial: (url: string, name?: string, hex?: string) => void;
  pipelineStage: number;
}

export function StudioAndTrialSetup({
  engineMode,
  onEngineModeChange,
  selectedPresetKey,
  onSelectPreset,
  customName,
  customUrl,
  customHex,
  onCustomChange,
  activeStudio,
  onLaunchInstantTrial,
  pipelineStage,
}: StudioAndTrialSetupProps) {
  const [trialUrl, setTrialUrl] = useState(customUrl || 'https://elevatereformer.co');
  const [trialName, setTrialName] = useState(customName || 'Elevate Reformer Club');
  const [trialHex, setTrialHex] = useState(customHex || '#0F766E');
  const [copiedLink, setCopiedLink] = useState(false);

  const slug = (activeStudio.name || 'studio')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const shareableTrialUrl = `https://trial.kenko.app/${slug}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareableTrialUrl).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <section
      id="trial-migration"
      className="bg-white border border-slate-200 rounded-2xl p-5 mb-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            1. Choose Studio &amp; Onboarding Context
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Switch between post-sale migration or live AE discovery-call trial mode.
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start shrink-0"
          role="group"
          aria-label="Engine Context Mode"
        >
          <button
            type="button"
            onClick={() => onEngineModeChange('ae_trial')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              engineMode === 'ae_trial'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            AE Discovery: Instant Trial
          </button>
          <button
            type="button"
            onClick={() => onEngineModeChange('post_sale')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              engineMode === 'post_sale'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Post-Sale Migration
          </button>
        </div>
      </div>

      {engineMode === 'ae_trial' ? (
        <div className="space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Switching-Cost Destroyer · Instant Trial Environment
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Drop a prospect&apos;s live website URL on a discovery call to preview their branded
                  app, timetable, and cleaned member export before they sign.
                </p>
              </div>
              <span className="text-xs font-medium text-teal-700 whitespace-nowrap shrink-0">
                Pre-Signature Sales Weapon
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {AE_QUICK_PROSPECTS.map((p) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => {
                    setTrialUrl(p.url);
                    setTrialName(p.name);
                    setTrialHex(p.hex);
                    onLaunchInstantTrial(p.url, p.name, p.hex);
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-teal-600 hover:text-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-5 relative">
                <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="url"
                  value={trialUrl}
                  onChange={(e) => setTrialUrl(e.target.value)}
                  placeholder="https://prospectstudio.com"
                  aria-label="Prospect live website URL"
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700"
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="text"
                  value={trialName}
                  onChange={(e) => setTrialName(e.target.value)}
                  placeholder="Prospect studio name"
                  aria-label="Prospect studio name"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-1.5">
                <input
                  type="color"
                  value={/^#[0-9a-f]{6}$/i.test(trialHex) ? trialHex : '#0F766E'}
                  onChange={(e) => setTrialHex(e.target.value)}
                  aria-label="Pick brand hex color"
                  className="w-8 h-8 rounded border border-slate-300 cursor-pointer bg-white p-0.5 shrink-0"
                />
                <input
                  type="text"
                  value={trialHex}
                  maxLength={7}
                  onChange={(e) => setTrialHex(e.target.value)}
                  aria-label="Brand hex code"
                  className="w-full px-2 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={() => onLaunchInstantTrial(trialUrl, trialName, trialHex)}
                  className="w-full px-3 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Build Trial
                </button>
              </div>
            </div>

            {pipelineStage >= 2 && (
              <div className="mt-3 pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Prospect Sandbox Ready:</span>{' '}
                  <code className="font-mono text-[11px] text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded">
                    {shareableTrialUrl}
                  </code>
                  <span className="ml-2 text-slate-500">· Pre-loaded on right iPhone preview</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Trial Link Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Prospect Trial Link
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(STUDIO_PRESETS) as Array<Exclude<StudioKey, 'custom'>>).map((key) => {
              const p = STUDIO_PRESETS[key];
              const isSelected = selectedPresetKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectPreset(key)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={selectedPresetKey === 'custom'}
              onClick={() => onSelectPreset('custom')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedPresetKey === 'custom'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              Custom Studio
            </button>
          </div>

          {selectedPresetKey === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <input
                type="text"
                value={customName}
                onChange={(e) => onCustomChange({ name: e.target.value })}
                placeholder="Studio name"
                aria-label="Studio name"
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700"
              />
              <input
                type="text"
                value={customUrl}
                onChange={(e) => onCustomChange({ url: e.target.value })}
                placeholder="Website URL"
                aria-label="Website URL"
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700"
              />
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9a-f]{6}$/i.test(customHex) ? customHex : '#0F766E'}
                  onChange={(e) => onCustomChange({ hex: e.target.value })}
                  aria-label="Brand color picker"
                  className="w-8 h-8 rounded border border-slate-300 cursor-pointer p-0.5 shrink-0"
                />
                <input
                  type="text"
                  value={customHex}
                  maxLength={7}
                  onChange={(e) => onCustomChange({ hex: e.target.value })}
                  placeholder="#0f766e"
                  aria-label="Brand hex color"
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
