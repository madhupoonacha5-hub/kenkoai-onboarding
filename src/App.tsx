import { Download, Loader2, Play, Square } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CsvAndSchemaMapper } from './components/CsvAndSchemaMapper';
import { DataAuditModal } from './components/DataAuditModal';
import { ExecutiveUnitEconomics } from './components/ExecutiveUnitEconomics';
import { OnboardingPipeline, PipelineStageState } from './components/OnboardingPipeline';
import { PhoneSimulator } from './components/PhoneSimulator';
import { ProductionRoadmap } from './components/ProductionRoadmap';
import { RecoveryAndSignOffGate } from './components/RecoveryAndSignOffGate';
import { StudioAndTrialSetup } from './components/StudioAndTrialSetup';
import { CONCIERGE_QUICK_PROMPTS, STUDIO_PRESETS } from './data/presets';
import {
  buildCustomStudio,
  generateSampleMindbodyCSV,
  inferBrandHexFromUrl,
  inferStudioNameFromUrl,
  loadDatasetFromCSV,
} from './lib/migrationEngine';
import {
  BookingRecord,
  ChatMessage,
  ClassSession,
  EngineMode,
  LoadedDataset,
  MetricViewMode,
  ParityMode,
  PhoneTab,
  StudioKey,
  StudioProfile,
} from './types/kenko';

const INITIAL_STAGES: PipelineStageState[] = [
  { status: 'idle', progress: 0, logs: [], open: true },
  { status: 'idle', progress: 0, logs: [], open: false },
  { status: 'idle', progress: 0, logs: [], open: false },
  { status: 'idle', progress: 0, logs: [], open: false },
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function buildClassSchedule(studio: StudioProfile): ClassSession[] {
  const dayMap = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6, 6];
  const times = ['06:30', '09:00', '12:15', '17:30', '19:00', '07:30'];
  return dayMap
    .map((dayOffset, i) => ({
      id: i,
      dayOffset,
      time: times[(i * 5 + dayOffset) % 6],
      name: studio.classes[i % studio.classes.length],
      instructor: studio.instructors[(i * 5) % studio.instructors.length],
      capacity: 8 + (i % 5) * 2,
      spotsLeft: i === 4 ? 0 : [3, 5, 2, 6, 4, 1][i % 6],
    }))
    .sort((a, b) => a.dayOffset - b.dayOffset || a.time.localeCompare(b.time));
}

export default function App() {
  const [metricView, setMetricView] = useState<MetricViewMode>('executive');
  const [specialistCount, setSpecialistCount] = useState<number>(2);
  const [engineMode, setEngineMode] = useState<EngineMode>('ae_trial');

  const [selectedPresetKey, setSelectedPresetKey] = useState<StudioKey>('core');
  const [customName, setCustomName] = useState('Elevate Reformer Club');
  const [customUrl, setCustomUrl] = useState('https://elevatereformer.co');
  const [customHex, setCustomHex] = useState('#0F766E');

  const [dataset, setDataset] = useState<LoadedDataset | null>(null);
  const [csvError, setCsvError] = useState<string | null>(null);

  const [stages, setStages] = useState<PipelineStageState[]>(INITIAL_STAGES);
  const [isRunning, setIsRunning] = useState(false);
  const [showRealVsSim, setShowRealVsSim] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);

  // App / Phone simulation state
  const [pipelineStage, setPipelineStage] = useState(0);
  const [phoneTab, setPhoneTab] = useState<PhoneTab>('home');
  const [dayOffset, setDayOffset] = useState(0);
  const [credits, setCredits] = useState(8);
  const [classes, setClasses] = useState<ClassSession[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [waitlistIds, setWaitlistIds] = useState<number[]>([]);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [sheetClassId, setSheetClassId] = useState<number | null>(null);
  const [selectedSpot, setSelectedSpot] = useState<number | null>(null);
  const [guestPassBannerState, setGuestPassBannerState] = useState<0 | 1 | 2>(0);
  const [parity, setParity] = useState<ParityMode>('kenko');
  const [showWhyZeroRetraining, setShowWhyZeroRetraining] = useState(false);
  const [signedOff, setSignedOff] = useState(false);

  // Demo controller
  const [demoActive, setDemoActive] = useState(false);
  const [demoMessage, setDemoMessage] = useState('Hands-Free Demo Mode starting…');
  const demoActiveRef = useRef(false);
  const demoRunIdRef = useRef(0);
  const pipelineRunIdRef = useRef(0);
  const datasetRef = useRef<LoadedDataset | null>(null);
  datasetRef.current = dataset;

  const activeStudio: StudioProfile =
    selectedPresetKey === 'custom'
      ? buildCustomStudio(customName, customUrl, customHex)
      : STUDIO_PRESETS[selectedPresetKey];

  const stopDemo = useCallback((customMsg?: string) => {
    demoRunIdRef.current += 1;
    const wasActive = demoActiveRef.current;
    demoActiveRef.current = false;
    setDemoActive(false);
    if (wasActive || customMsg) {
      setDemoMessage(
        customMsg ||
          'Manual control active — test the Unit Economics toggle, AE Instant Trial mode, CSV mapper, or iPhone app.'
      );
    }
  }, []);

  const resetPhoneState = useCallback(() => {
    setPipelineStage(0);
    setPhoneTab('home');
    setDayOffset(0);
    setCredits(8);
    setClasses([]);
    setBookings([]);
    setWaitlistIds([]);
    setChat([]);
    setSheetClassId(null);
    setSelectedSpot(null);
    setGuestPassBannerState(0);
    setParity('kenko');
    setShowWhyZeroRetraining(false);
    setSignedOff(false);
  }, []);

  const handleLoadSampleCsv = useCallback((): LoadedDataset => {
    const sample = generateSampleMindbodyCSV();
    const loaded = loadDatasetFromCSV(sample, 'Sample Mindbody Export');
    setDataset(loaded);
    datasetRef.current = loaded;
    setCsvError(null);
    return loaded;
  }, []);

  const handleUploadCsv = useCallback(
    (file: File) => {
      stopDemo();
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const loaded = loadDatasetFromCSV(String(reader.result || ''), file.name);
          setDataset(loaded);
          datasetRef.current = loaded;
          setCsvError(null);
        } catch {
          setCsvError(
            'Could not parse that CSV. Ensure it includes a header row (Client ID, Name, Email, Mobile, Active Pass, Expiry, Vault Token).'
          );
        }
      };
      reader.readAsText(file);
    },
    [stopDemo]
  );

  const runPipeline = useCallback(
    async (studioProfile: StudioProfile, fromDemo = false): Promise<boolean> => {
      const currentData = datasetRef.current ?? handleLoadSampleCsv();
      const runId = ++pipelineRunIdRef.current;

      resetPhoneState();
      setStages(INITIAL_STAGES.map((s, idx) => ({ ...s, open: idx === 0 })));
      setIsRunning(true);

      const s = currentData.stats;
      const stageLogs: string[][] = [
        [
          `Scraping studio website${studioProfile.website ? ` (${studioProfile.website})` : ''} (simulated)...`,
          'Extracting brand palette & typography...',
          'Generating hero assets & dark/light tokens...',
          `Brand kit applied: ${studioProfile.hex}`,
        ],
        [
          'Parsing weekly timetable...',
          'Extracting 18 classes & 6 instructors...',
          'Syncing room capacities...',
          'Schedule published to trial & member app',
        ],
        [
          `Cleaning ${s.totalRows} member records...`,
          `Merged ${s.duplicatesMerged} duplicate emails...`,
          `Normalized ${s.phonesNormalized} phone numbers to E.164 (${s.phonesNeedReview} need review)...`,
          `Mapped ${s.activePacks} active class packs...`,
          `Flagged ${s.flaggedTokens} non-portable vault tokens (stripe_recollect_flag: true) for automated WhatsApp/SMS recovery.`,
        ],
        [
          'Generating App Store screenshots...',
          'Validating Apple Developer bundle ID (simulated)...',
          'Provisioning AI Concierge & automated WhatsApp/SMS SetupIntent workflows...',
          'Status: AWAITING HUMAN SIGN-OFF GATE (web & trial app live; TestFlight ready)',
        ],
      ];

      const stepDelay = fromDemo ? 240 : 340;

      for (let i = 0; i < 4; i++) {
        if (pipelineRunIdRef.current !== runId) return false;

        setStages((prev) =>
          prev.map((st, idx) =>
            idx === i ? { ...st, status: 'running', open: true, logs: [] } : st
          )
        );

        const lines = stageLogs[i];
        for (let j = 0; j < lines.length; j++) {
          await sleep(stepDelay);
          if (pipelineRunIdRef.current !== runId) return false;

          setStages((prev) =>
            prev.map((st, idx) =>
              idx === i
                ? {
                    ...st,
                    logs: [...st.logs, lines[j]],
                    progress: Math.round(((j + 1) / lines.length) * 100),
                  }
                : st
            )
          );
        }

        setStages((prev) =>
          prev.map((st, idx) => (idx === i ? { ...st, status: 'done', progress: 100 } : st))
        );

        const nextStage = i + 1;
        setPipelineStage(nextStage);
        if (nextStage === 2) {
          setClasses(buildClassSchedule(studioProfile));
        }
        await sleep(120);
      }

      setIsRunning(false);
      return pipelineRunIdRef.current === runId;
    },
    [handleLoadSampleCsv, resetPhoneState]
  );

  const triggerRecollection = useCallback(async () => {
    setDataset((prev) => {
      if (!prev) return prev;
      const updatedMembers = prev.stats.members.map((m) =>
        m.recollect_status === 'pending' ? { ...m, recollect_status: 'sent' as const } : m
      );
      return {
        ...prev,
        stats: {
          ...prev.stats,
          members: updatedMembers,
          flaggedMembers: updatedMembers.filter((m) => m.stripe_recollect_flag),
        },
      };
    });

    await sleep(450);

    setDataset((prev) => {
      if (!prev) return prev;
      const updatedMembers = prev.stats.members.map((m) =>
        m.stripe_recollect_flag ? { ...m, recollect_status: 'collected' as const } : m
      );
      return {
        ...prev,
        stats: {
          ...prev.stats,
          members: updatedMembers,
          flaggedMembers: updatedMembers.filter((m) => m.stripe_recollect_flag),
        },
      };
    });
  }, []);

  const buildConciergeReply = useCallback(
    (query: string, studio: StudioProfile, currentCredits: number) => {
      const t = query.toLowerCase();
      if (/bring|first/.test(t)) {
        return `Welcome to ${studio.name}! For your first class, bring ${studio.bringNote}. Arrive 10 minutes early so we can set you up.`;
      }
      if (/freeze|pause/.test(t)) {
        return `Done. I've requested a 2-week freeze starting next Monday, with no fee. Your ${currentCredits} credits stay safe, and you'll get an SMS confirmation (simulated).`;
      }
      if (/cancel|refund/.test(t)) {
        return 'You can cancel from My Bookings. Cancel at least 2 hours before class and the credit comes straight back.';
      }
      return `I can help with bookings, credits, freezes and class tips at ${studio.name}. Want me to connect you to the front desk?`;
    },
    []
  );

  const startDemo = useCallback(async () => {
    const id = ++demoRunIdRef.current;
    demoActiveRef.current = true;
    setDemoActive(true);
    const ok = () => demoRunIdRef.current === id;

    setDemoMessage('Hands-Free Demo (1/5): Loading CoreAlign Pilates & 412-row Mindbody CSV…');
    setEngineMode('post_sale');
    setSelectedPresetKey('core');
    handleLoadSampleCsv();
    await sleep(800);
    if (!ok()) return;

    setDemoMessage('Hands-Free Demo (2/5): Running 4-stage overnight onboarding pipeline…');
    const pipeOk = await runPipeline(STUDIO_PRESETS.core, true);
    if (!ok() || !pipeOk) return;

    setDemoMessage('Hands-Free Demo (3/5): Running WhatsApp/SMS Stripe Card Re-Collection…');
    await sleep(650);
    if (!ok()) return;
    await triggerRecollection();
    if (!ok()) return;
    await sleep(500);
    if (!ok()) return;
    setSignedOff(true);

    setDemoMessage(
      'Hands-Free Demo (4/5): Walking through white-label app (Home → Schedule → Book Class)…'
    );
    setPhoneTab('home');
    await sleep(800);
    if (!ok()) return;
    setShowWhyZeroRetraining(true);
    await sleep(950);
    if (!ok()) return;
    setShowWhyZeroRetraining(false);
    setPhoneTab('sched');
    await sleep(800);
    if (!ok()) return;

    const demoSchedule = buildClassSchedule(STUDIO_PRESETS.core);
    const targetClass = demoSchedule.find((c) => c.dayOffset === 0 && c.spotsLeft > 0);

    if (targetClass) {
      const firstSpot = 1 + (targetClass.capacity - targetClass.spotsLeft);
      setSheetClassId(targetClass.id);
      setSelectedSpot(firstSpot);

      await sleep(850);
      if (!ok()) return;

      setCredits((c) => Math.max(0, c - 1));
      setBookings((b) => [...b, { classId: targetClass.id, spot: firstSpot }]);
      setClasses((prev) =>
        prev.map((c) =>
          c.id === targetClass.id ? { ...c, spotsLeft: Math.max(0, c.spotsLeft - 1) } : c
        )
      );
      setSheetClassId(null);
      setGuestPassBannerState(1);

      await sleep(850);
      if (!ok()) return;
      setGuestPassBannerState(2);
      await sleep(800);
      if (!ok()) return;
      setGuestPassBannerState(0);
    }

    setPhoneTab('bk');
    await sleep(900);
    if (!ok()) return;

    setDemoMessage('Hands-Free Demo (5/5): Demonstrating Studio AI Concierge…');
    setPhoneTab('ai');
    await sleep(700);
    if (!ok()) return;
    const prompt = CONCIERGE_QUICK_PROMPTS[0];
    setChat([
      { sender: 'user', text: prompt },
      { sender: 'assistant', text: buildConciergeReply(prompt, STUDIO_PRESETS.core, 7) },
    ]);
    await sleep(700);
    if (!ok()) return;

    demoActiveRef.current = false;
    setDemoActive(false);
    setDemoMessage(
      'Hands-Free Demo complete — explore Executive Unit Economics, AE Instant Trial Mode, or the 30-60-90 Day Ship Plan.'
    );
  }, [buildConciergeReply, handleLoadSampleCsv, runPipeline, triggerRecollection]);

  useEffect(() => {
    startDemo();
    return () => {
      demoRunIdRef.current += 1;
      pipelineRunIdRef.current += 1;
    };
  }, [startDemo]);

  const handleLaunchInstantTrial = (url: string, name?: string, hex?: string) => {
    stopDemo();
    const resolvedName = (name && name.trim()) || inferStudioNameFromUrl(url) || 'Prospect Studio';
    const resolvedHex =
      hex && /^#[0-9a-f]{6}$/i.test(hex.trim()) ? hex.trim() : inferBrandHexFromUrl(url);
    setSelectedPresetKey('custom');
    setCustomName(resolvedName);
    setCustomUrl(url);
    setCustomHex(resolvedHex);
    const prospectProfile = buildCustomStudio(resolvedName, url, resolvedHex);
    runPipeline(prospectProfile, false);
  };

  const handleConfirmBooking = () => {
    if (sheetClassId == null) return;
    const target = classes.find((c) => c.id === sheetClassId);
    if (!target || credits < 1 || target.spotsLeft < 1) return;
    if (bookings.some((b) => b.classId === target.id)) return;

    setCredits((c) => c - 1);
    setClasses((prev) =>
      prev.map((c) => (c.id === target.id ? { ...c, spotsLeft: c.spotsLeft - 1 } : c))
    );
    setBookings((prev) => [
      ...prev,
      { classId: target.id, spot: selectedSpot ?? 1 + (target.capacity - target.spotsLeft) },
    ]);
    setSheetClassId(null);
    setGuestPassBannerState(parity === 'kenko' ? 1 : 0);
  };

  const handleCancelBooking = (classId: number) => {
    setBookings((prev) => prev.filter((b) => b.classId !== classId));
    setClasses((prev) =>
      prev.map((c) => (c.id === classId ? { ...c, spotsLeft: c.spotsLeft + 1 } : c))
    );
    setCredits((c) => c + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones (Wordmark — 4 concise links — 1 primary CTA) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Kenko Onboarding Engine
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#unit-economics"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Unit Economics
            </a>
            <a
              href="#trial-migration"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Instant Trial
            </a>
            <a
              href="#schema-audit"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Schema &amp; Audit
            </a>
            <a
              href="#ship-roadmap"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Ship Roadmap
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                stopDemo();
                runPipeline(activeStudio, false);
              }}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isRunning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              Run Onboarding
            </button>
          </div>
        </div>
      </header>

      {/* Hands-Free Demo Controller Bar */}
      <div
        id="top"
        className="border-b border-slate-200 bg-slate-100/80"
      >
        <div className="max-w-[1400px] mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 min-w-0">
            {demoActive && (
              <Loader2 className="w-3.5 h-3.5 text-teal-700 animate-spin shrink-0" />
            )}
            <span className="font-medium truncate">{demoMessage}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await fetch('./kenko-standalone.html');
                  const text = res.ok
                    ? await res.text()
                    : `<!doctype html>\n${document.documentElement.outerHTML}`;
                  const blob = new Blob([text], { type: 'text/html;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'index.html';
                  a.click();
                  URL.revokeObjectURL(url);
                } catch {
                  const blob = new Blob(
                    [`<!doctype html>\n${document.documentElement.outerHTML}`],
                    { type: 'text/html;charset=utf-8' }
                  );
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'index.html';
                  a.click();
                  URL.revokeObjectURL(url);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download index.html
            </button>
            {demoActive ? (
              <button
                type="button"
                onClick={() => stopDemo()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Square className="w-3 h-3 fill-slate-700" />
                Stop Auto-Demo &amp; Take Control
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startDemo()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-white border border-teal-300 hover:bg-teal-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3 h-3" />
                Replay Hands-Free Demo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Workspace */}
      <main className="max-w-[1400px] mx-auto px-6 py-6">
        {/* Executive Unit Economics ("Why Now" Banner) */}
        <ExecutiveUnitEconomics
          viewMode={metricView}
          onViewModeChange={(mode) => {
            stopDemo();
            setMetricView(mode);
          }}
          specialistCount={specialistCount}
          onSpecialistCountChange={(n) => {
            stopDemo();
            setSpecialistCount(n);
          }}
          studio={activeStudio}
          dataset={dataset}
          pipelineStage={pipelineStage}
        />

        {/* 2-Column Workspace + Sticky iPhone Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8 min-w-0">
            <StudioAndTrialSetup
              engineMode={engineMode}
              onEngineModeChange={(mode) => {
                stopDemo();
                setEngineMode(mode);
              }}
              selectedPresetKey={selectedPresetKey}
              onSelectPreset={(key) => {
                stopDemo();
                setSelectedPresetKey(key);
              }}
              customName={customName}
              customUrl={customUrl}
              customHex={customHex}
              onCustomChange={(fields) => {
                stopDemo();
                if (fields.name !== undefined) setCustomName(fields.name);
                if (fields.url !== undefined) setCustomUrl(fields.url);
                if (fields.hex !== undefined) setCustomHex(fields.hex);
              }}
              activeStudio={activeStudio}
              onLaunchInstantTrial={handleLaunchInstantTrial}
              pipelineStage={pipelineStage}
            />

            <CsvAndSchemaMapper
              dataset={dataset}
              csvError={csvError}
              onLoadSample={() => {
                stopDemo();
                handleLoadSampleCsv();
              }}
              onUploadFile={handleUploadCsv}
            />

            <OnboardingPipeline
              stages={stages}
              isRunning={isRunning}
              showRealVsSim={showRealVsSim}
              onToggleRealVsSim={() => {
                stopDemo();
                setShowRealVsSim((v) => !v);
              }}
              onToggleStageOpen={(idx) =>
                setStages((prev) =>
                  prev.map((s, i) => (i === idx ? { ...s, open: !s.open } : s))
                )
              }
              onRunSimulation={() => {
                stopDemo();
                runPipeline(activeStudio, false);
              }}
              onReset={() => {
                stopDemo();
                pipelineRunIdRef.current += 1;
                setIsRunning(false);
                setStages(INITIAL_STAGES);
                resetPhoneState();
              }}
              onOpenAuditDiff={() => {
                stopDemo();
                setAuditModalOpen(true);
              }}
              hasAuditDiff={Boolean(dataset && pipelineStage >= 3)}
            />

            <RecoveryAndSignOffGate
              dataset={dataset}
              studio={activeStudio}
              pipelineStage={pipelineStage}
              signedOff={signedOff}
              onTriggerRecollection={() => {
                stopDemo();
                triggerRecollection();
              }}
              onApproveSignOff={() => {
                stopDemo();
                setSignedOff(true);
              }}
            />

            <ProductionRoadmap />
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-22 flex justify-center">
            <PhoneSimulator
              studio={activeStudio}
              engineMode={engineMode}
              stage={pipelineStage}
              tab={phoneTab}
              dayOffset={dayOffset}
              credits={credits}
              classes={classes}
              bookings={bookings}
              waitlistIds={waitlistIds}
              chat={chat}
              sheetClassId={sheetClassId}
              selectedSpot={selectedSpot}
              guestPassBannerState={guestPassBannerState}
              parity={parity}
              showWhyZeroRetraining={showWhyZeroRetraining}
              onUserInteract={() => stopDemo()}
              onTabChange={setPhoneTab}
              onParityChange={setParity}
              onToggleWhy={() => setShowWhyZeroRetraining((v) => !v)}
              onDayChange={setDayOffset}
              onOpenBookingSheet={(classId) => {
                const c = classes.find((x) => x.id === classId);
                setSheetClassId(classId);
                setSelectedSpot(c ? 1 + (c.capacity - c.spotsLeft) : 1);
              }}
              onSelectSpot={setSelectedSpot}
              onCloseSheet={() => setSheetClassId(null)}
              onTopUpCredits={() => setCredits((c) => c + 10)}
              onConfirmBooking={handleConfirmBooking}
              onToggleWaitlist={(classId) =>
                setWaitlistIds((prev) =>
                  prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
                )
              }
              onCancelBooking={handleCancelBooking}
              onGuestPassAction={setGuestPassBannerState}
              onSendChat={(text) => {
                setChat((prev) => [
                  ...prev,
                  { sender: 'user', text },
                  { sender: 'assistant', text: buildConciergeReply(text, activeStudio, credits) },
                ]);
              }}
            />
          </aside>
        </div>
      </main>

      <DataAuditModal
        open={auditModalOpen}
        stats={dataset?.stats ?? null}
        onClose={() => setAuditModalOpen(false)}
      />
    </div>
  );
}
