import { Calendar, Home, Sparkles, Ticket } from 'lucide-react';
import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { CONCIERGE_QUICK_PROMPTS } from '../data/presets';
import { getLuminance } from '../lib/migrationEngine';
import {
  BookingRecord,
  ChatMessage,
  ClassSession,
  EngineMode,
  ParityMode,
  PhoneTab,
  StudioProfile,
} from '../types/kenko';

interface PhoneSimulatorProps {
  studio: StudioProfile;
  engineMode: EngineMode;
  stage: number;
  tab: PhoneTab;
  dayOffset: number;
  credits: number;
  classes: ClassSession[];
  bookings: BookingRecord[];
  waitlistIds: number[];
  chat: ChatMessage[];
  sheetClassId: number | null;
  selectedSpot: number | null;
  guestPassBannerState: 0 | 1 | 2;
  parity: ParityMode;
  showWhyZeroRetraining: boolean;
  onUserInteract: () => void;
  onTabChange: (tab: PhoneTab) => void;
  onParityChange: (parity: ParityMode) => void;
  onToggleWhy: () => void;
  onDayChange: (day: number) => void;
  onOpenBookingSheet: (classId: number) => void;
  onSelectSpot: (spot: number) => void;
  onCloseSheet: () => void;
  onTopUpCredits: () => void;
  onConfirmBooking: () => void;
  onToggleWaitlist: (classId: number) => void;
  onCancelBooking: (classId: number) => void;
  onGuestPassAction: (state: 0 | 2) => void;
  onSendChat: (text: string) => void;
}

export function PhoneSimulator({
  studio,
  engineMode,
  stage,
  tab,
  dayOffset,
  credits,
  classes,
  bookings,
  waitlistIds,
  chat,
  sheetClassId,
  selectedSpot,
  guestPassBannerState,
  parity,
  showWhyZeroRetraining,
  onUserInteract,
  onTabChange,
  onParityChange,
  onToggleWhy,
  onDayChange,
  onOpenBookingSheet,
  onSelectSpot,
  onCloseSheet,
  onTopUpCredits,
  onConfirmBooking,
  onToggleWaitlist,
  onCancelBooking,
  onGuestPassAction,
  onSendChat,
}: PhoneSimulatorProps) {
  const [chatInput, setChatInput] = useState('');
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chat]);

  const onColor = getLuminance(studio.hex) > 0.55 ? '#111827' : '#FFFFFF';
  const cardBg = studio.dark ? '#22252B' : '#FFFFFF';
  const mutedText = studio.dark ? '#9CA3AF' : '#6B7280';

  const initials = studio.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();

  const now = new Date();
  const getDayDate = (offset: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    return d;
  };
  const fmtDate = (d: Date) =>
    d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  const findClass = (id: number) => classes.find((c) => c.id === id);
  const hasClash = (c: ClassSession) =>
    bookings.some((b) => {
      const other = findClass(b.classId);
      return other && other.dayOffset === c.dayOffset && other.time === c.time;
    });

  const handleChatSend = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onUserInteract();
    onSendChat(trimmed);
    setChatInput('');
  };

  const handleChatKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleChatSend();
    }
  };

  const activeTab = stage >= 4 ? tab : 'sched';
  const dayClasses = classes.filter((c) => c.dayOffset === dayOffset);
  const sheetClass = sheetClassId != null ? findClass(sheetClassId) : null;

  const nextBooked = bookings
    .map((b) => ({ ...b, cls: findClass(b.classId) }))
    .filter((x): x is { classId: number; spot: number; cls: ClassSession } => Boolean(x.cls))
    .sort((a, b) => a.cls.dayOffset - b.cls.dayOffset || a.cls.time.localeCompare(b.cls.time))[0];

  return (
    <div className="flex flex-col items-center">
      <div className="mb-2.5 text-center">
        <span className="text-xs font-semibold text-slate-700">
          {engineMode === 'ae_trial'
            ? `Live Prospect Trial App · ${studio.name}`
            : `White-Label Member App · ${studio.name}`}
        </span>
      </div>

      {/* Realistic iPhone Shell */}
      <div className="w-[336px] h-[676px] bg-[#0B0C10] rounded-[50px] p-[11px] shadow-2xl border border-slate-800 relative max-w-full select-none">
        {/* Dynamic Island */}
        <div className="absolute top-[16px] left-1/2 -translate-x-1/2 w-[94px] h-[26px] bg-black rounded-full z-20" />

        <div
          className="w-full h-full rounded-[40px] overflow-hidden relative flex flex-col transition-colors duration-300"
          style={{
            backgroundColor: stage === 0 ? '#0F172A' : studio.bg,
            color: stage === 0 ? '#F8FAFC' : studio.ink,
          }}
        >
          {/* Status Bar */}
          <div className="h-[44px] flex-none flex justify-between items-end px-6 pb-1 text-[11px] font-semibold">
            <span>9:41</span>
            <span>5G ▮▮▮</span>
          </div>

          {stage === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3.5 text-center px-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-400 to-teal-800 kenko-idle-core" />
              <div className="text-sm font-bold text-white">Awaiting Overnight Build...</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Select a studio or drop a prospect URL, load a member CSV, and run the simulation.
              </p>
            </div>
          ) : (
            <>
              {/* App Header */}
              <div className="flex items-center gap-2 px-3.5 pt-1 pb-1.5 flex-none">
                <div
                  className="w-8 h-8 rounded-[10px] grid place-items-center font-extrabold text-xs shrink-0"
                  style={{ backgroundColor: studio.hex, color: onColor }}
                >
                  {initials}
                </div>
                <div className="font-bold text-[13px] leading-tight flex-1 truncate">
                  {studio.name}
                </div>
                {stage >= 3 && (
                  <div
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap tabular-nums"
                    style={{ backgroundColor: studio.hex, color: onColor }}
                  >
                    Ananya · {credits} Cr
                  </div>
                )}
              </div>

              {/* Workflow Parity Switch */}
              {stage >= 2 && (
                <div className="px-3 pb-1.5 space-y-1 flex-none">
                  <div
                    className="grid grid-cols-2 gap-1 p-0.5 rounded-[10px]"
                    style={{ backgroundColor: 'rgba(128,128,128,0.14)' }}
                    role="group"
                    aria-label="Workflow Parity Switch"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onUserInteract();
                        onParityChange('mindbody');
                      }}
                      className="text-[10px] font-semibold py-1 px-1.5 rounded-[8px] transition-colors cursor-pointer whitespace-nowrap truncate"
                      style={
                        parity === 'mindbody'
                          ? { backgroundColor: studio.hex, color: onColor }
                          : { color: studio.ink, opacity: 0.78 }
                      }
                    >
                      Mindbody Flow
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUserInteract();
                        onParityChange('kenko');
                      }}
                      className="text-[10px] font-semibold py-1 px-1.5 rounded-[8px] transition-colors cursor-pointer whitespace-nowrap truncate"
                      style={
                        parity === 'kenko'
                          ? { backgroundColor: studio.hex, color: onColor }
                          : { color: studio.ink, opacity: 0.78 }
                      }
                    >
                      Kenko Enhanced
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10px] px-0.5">
                    <span style={{ opacity: 0.8 }} className="truncate">
                      {parity === 'mindbody'
                        ? 'Legacy 3-tap flow (no waitlist/AI)'
                        : 'Same 3-tap muscle memory + upgrades'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onUserInteract();
                        onToggleWhy();
                      }}
                      className="font-bold underline shrink-0 cursor-pointer"
                      style={{ color: studio.hex }}
                    >
                      {showWhyZeroRetraining ? 'Hide' : 'Why Zero Retraining?'}
                    </button>
                  </div>
                </div>
              )}

              {/* Scrollable App Body */}
              <div className="flex-1 overflow-y-auto px-3.5 pt-1 pb-20 space-y-2.5">
                {showWhyZeroRetraining && (
                  <div
                    className="rounded-xl p-2.5 text-[11px] leading-snug border"
                    style={{ backgroundColor: cardBg, borderColor: studio.hex }}
                  >
                    <div className="font-bold mb-0.5">Same Muscle Memory, Better App</div>
                    Booking keeps the exact <strong>3-tap Mindbody flow</strong> (Schedule → Book
                    Class → Confirm Spot), so members need zero retraining—while unlocking 1-click
                    waitlists, instant credit refunds, WhatsApp guest passes, and 24/7 AI Concierge.
                  </div>
                )}

                {stage < 2 ? (
                  <div className="space-y-2.5">
                    <div className="rounded-xl p-3" style={{ backgroundColor: cardBg }}>
                      <div className="font-bold text-xs">Welcome to {studio.name}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: mutedText }}>
                        Brand kit extracted &amp; applied
                      </div>
                      <div className="flex gap-1.5 mt-2">
                        <span
                          className="w-7 h-7 rounded-lg"
                          style={{ backgroundColor: studio.hex }}
                        />
                        <span
                          className="w-7 h-7 rounded-lg border border-slate-300"
                          style={{ backgroundColor: studio.bg }}
                        />
                        <span
                          className="w-7 h-7 rounded-lg"
                          style={{ backgroundColor: studio.ink }}
                        />
                      </div>
                    </div>
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className="h-12 rounded-xl animate-pulse"
                        style={{ backgroundColor: 'rgba(148,163,184,0.2)' }}
                      />
                    ))}
                  </div>
                ) : activeTab === 'home' ? (
                  <div className="space-y-2.5">
                    <div className="rounded-xl p-3" style={{ backgroundColor: cardBg }}>
                      <div className="font-bold text-[13px]">Good morning, Ananya</div>
                      <div className="text-[11px] mt-0.5" style={{ color: mutedText }}>
                        {credits} credits · Active Pack at {studio.name}
                      </div>
                    </div>

                    <div className="rounded-xl p-3" style={{ backgroundColor: cardBg }}>
                      <div className="font-bold text-[13px]">Next Class</div>
                      <div className="text-[11px] mt-0.5" style={{ color: mutedText }}>
                        {nextBooked
                          ? `${fmtDate(getDayDate(nextBooked.cls.dayOffset))} · ${
                              nextBooked.cls.time
                            } · ${nextBooked.cls.name} with ${nextBooked.cls.instructor} (spot ${
                              nextBooked.spot
                            })`
                          : 'Nothing booked yet. Pick a class from Schedule.'}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUserInteract();
                          onTabChange('sched');
                        }}
                        className="mt-2 px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer"
                        style={{ backgroundColor: studio.hex, color: onColor }}
                      >
                        {nextBooked ? 'Book another' : 'Browse schedule'}
                      </button>
                    </div>

                    <div className="rounded-xl p-3" style={{ backgroundColor: cardBg }}>
                      <div className="font-bold text-[13px]">
                        {parity === 'mindbody' ? 'Front desk support' : 'Ask your studio concierge'}
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: mutedText }}>
                        {parity === 'mindbody'
                          ? 'Legacy flow: email or call during studio hours'
                          : '1-click waitlists, freezes, instant credit refunds'}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUserInteract();
                          onTabChange('ai');
                        }}
                        className="mt-2 px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer"
                        style={{ borderColor: studio.hex, color: studio.hex }}
                      >
                        {parity === 'mindbody' ? 'View legacy notice' : 'Open AI Concierge'}
                      </button>
                    </div>
                  </div>
                ) : activeTab === 'sched' ? (
                  <div>
                    <div className="flex gap-1.5 overflow-x-auto pb-2" role="tablist">
                      {[0, 1, 2, 3, 4, 5, 6].map((k) => {
                        const d = getDayDate(k);
                        const active = dayOffset === k;
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() => {
                              onUserInteract();
                              onDayChange(k);
                            }}
                            className="flex-none w-10 py-1.5 rounded-xl text-[10px] border cursor-pointer transition-colors"
                            style={
                              active
                                ? {
                                    backgroundColor: studio.hex,
                                    color: onColor,
                                    borderColor: studio.hex,
                                  }
                                : { borderColor: mutedText, color: studio.ink }
                            }
                          >
                            <div>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</div>
                            <div className="font-bold text-xs">{d.getDate()}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2 mt-1">
                      {dayClasses.map((c) => {
                        const isBooked = bookings.some((b) => b.classId === c.id);
                        const isWaitlisted = waitlistIds.includes(c.id);
                        const clash = hasClash(c);

                        return (
                          <div
                            key={c.id}
                            className="rounded-xl p-2.5 flex items-center justify-between gap-2"
                            style={{ backgroundColor: cardBg }}
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-xs truncate">{c.name}</div>
                              <div className="text-[11px]" style={{ color: mutedText }}>
                                {c.time} · {c.instructor}
                              </div>
                              <div className="text-[11px]" style={{ color: mutedText }}>
                                {c.spotsLeft === 0
                                  ? 'Full'
                                  : `${c.spotsLeft} spot${c.spotsLeft > 1 ? 's' : ''} left`}
                              </div>
                            </div>

                            {isBooked ? (
                              <button
                                type="button"
                                disabled
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold opacity-60 shrink-0"
                                style={{ backgroundColor: studio.hex, color: onColor }}
                              >
                                Booked ✓
                              </button>
                            ) : c.spotsLeft === 0 ? (
                              parity === 'mindbody' ? (
                                <button
                                  type="button"
                                  disabled
                                  className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold border opacity-60 shrink-0"
                                  style={{ borderColor: studio.hex, color: studio.hex }}
                                >
                                  Full (Call)
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onUserInteract();
                                    onToggleWaitlist(c.id);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border shrink-0 cursor-pointer"
                                  style={{ borderColor: studio.hex, color: studio.hex }}
                                >
                                  {isWaitlisted ? 'Waitlisted ✓' : 'Join waitlist'}
                                </button>
                              )
                            ) : clash ? (
                              <button
                                type="button"
                                disabled
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold opacity-55 shrink-0"
                                style={{ backgroundColor: studio.hex, color: onColor }}
                              >
                                Time clash
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract();
                                  onOpenBookingSheet(c.id);
                                }}
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer"
                                style={{ backgroundColor: studio.hex, color: onColor }}
                              >
                                Book Class
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : activeTab === 'bk' ? (
                  <div className="space-y-2">
                    {bookings.length ? (
                      bookings.map((b) => {
                        const c = findClass(b.classId);
                        if (!c) return null;
                        return (
                          <div
                            key={b.classId}
                            className="rounded-xl p-3"
                            style={{ backgroundColor: cardBg }}
                          >
                            <div className="font-bold text-xs">{c.name}</div>
                            <div className="text-[11px] mt-0.5" style={{ color: mutedText }}>
                              {fmtDate(getDayDate(c.dayOffset))} · {c.time} · {c.instructor} · spot{' '}
                              {b.spot}
                            </div>
                            {parity === 'mindbody' ? (
                              <button
                                type="button"
                                disabled
                                className="mt-2 px-2.5 py-1 rounded-lg text-[11px] font-bold border opacity-55"
                                style={{ borderColor: studio.hex, color: studio.hex }}
                              >
                                Cancel (Call front desk)
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  onUserInteract();
                                  onCancelBooking(c.id);
                                }}
                                className="mt-2 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                                style={{ borderColor: studio.hex, color: studio.hex }}
                              >
                                Cancel (refund 1 credit)
                              </button>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div
                        className="rounded-xl p-3 text-xs"
                        style={{ backgroundColor: cardBg, color: mutedText }}
                      >
                        No bookings yet.
                      </div>
                    )}
                  </div>
                ) : parity === 'mindbody' ? (
                  <div className="rounded-xl p-3" style={{ backgroundColor: cardBg }}>
                    <div className="font-bold text-xs">Legacy Mindbody Experience</div>
                    <p className="text-[11px] mt-1 leading-relaxed" style={{ color: mutedText }}>
                      In the legacy flow, members cannot ask an AI Concierge or freeze memberships
                      in-app—they must call or email the front desk.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onUserInteract();
                        onParityChange('kenko');
                      }}
                      className="mt-2.5 w-full py-2 rounded-lg text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: studio.hex, color: onColor }}
                    >
                      Switch to Kenko Enhanced Flow
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div
                      ref={chatContainerRef}
                      className="max-h-[250px] overflow-y-auto space-y-1.5 pr-0.5"
                    >
                      <div
                        className="max-w-[88%] px-2.5 py-2 rounded-xl text-xs"
                        style={{ backgroundColor: cardBg }}
                      >
                        Hi Ananya, I&apos;m the {studio.name} concierge. How can I help?
                      </div>
                      {chat.map((m, idx) => (
                        <div
                          key={idx}
                          className={`max-w-[88%] px-2.5 py-2 rounded-xl text-xs ${
                            m.sender === 'user' ? 'ml-auto' : ''
                          }`}
                          style={
                            m.sender === 'user'
                              ? { backgroundColor: studio.hex, color: onColor }
                              : { backgroundColor: cardBg }
                          }
                        >
                          {m.text}
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {CONCIERGE_QUICK_PROMPTS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => {
                            onUserInteract();
                            onSendChat(q);
                          }}
                          className="text-[10px] px-2 py-1 rounded-full border cursor-pointer text-left"
                          style={{ borderColor: studio.hex, color: studio.hex }}
                        >
                          {q}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={handleChatKeyDown}
                        placeholder="Ask the concierge..."
                        aria-label="Ask the concierge"
                        className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={handleChatSend}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer"
                        style={{ backgroundColor: studio.hex, color: onColor }}
                      >
                        Send
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Guest Pass WhatsApp Toast */}
              {guestPassBannerState > 0 && parity === 'kenko' && (
                <div
                  className="absolute left-3 right-3 bottom-[74px] z-10 rounded-xl p-2.5 text-[11px] shadow-lg border border-slate-200/60"
                  style={{ backgroundColor: cardBg }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {guestPassBannerState === 1 ? (
                        <>
                          <strong>Class booked!</strong> Want to bring a friend for free?{' '}
                          <button
                            type="button"
                            onClick={() => {
                              onUserInteract();
                              onGuestPassAction(2);
                            }}
                            className="font-bold underline cursor-pointer"
                            style={{ color: studio.hex }}
                          >
                            Tap to send 1-time WhatsApp Guest Pass.
                          </button>
                        </>
                      ) : (
                        <>
                          <strong>Guest Pass sent ✓</strong>
                          <div style={{ color: mutedText }}>
                            Shared via WhatsApp (simulated). Friend gets 1 free class.
                          </div>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onUserInteract();
                        onGuestPassAction(0);
                      }}
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded border cursor-pointer shrink-0"
                      style={{ borderColor: studio.hex, color: studio.hex }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Navigation */}
              {stage >= 4 && (
                <nav
                  aria-label="Mobile app navigation"
                  className="absolute bottom-3 left-2.5 right-2.5 rounded-2xl flex justify-around py-1.5 px-1 shadow-lg z-10"
                  style={{ backgroundColor: cardBg }}
                >
                  {(
                    [
                      ['home', 'Home', Home],
                      ['sched', 'Schedule', Calendar],
                      ['bk', 'Bookings', Ticket],
                      ['ai', 'Concierge', Sparkles],
                    ] as const
                  ).map(([key, label, Icon]) => {
                    const active = tab === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          onUserInteract();
                          onTabChange(key);
                        }}
                        className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] cursor-pointer"
                        style={
                          active
                            ? { color: studio.hex, fontWeight: 700 }
                            : { color: mutedText }
                        }
                      >
                        <Icon className="w-4 h-4" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </nav>
              )}

              {/* 3-Tap Booking Bottom Sheet */}
              {sheetClass && (
                <div
                  className="absolute inset-0 bg-black/55 z-30 flex items-end"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Confirm booking"
                >
                  <div
                    className="w-full rounded-t-[24px] p-4 pb-6 space-y-2.5"
                    style={{ backgroundColor: cardBg, color: studio.ink }}
                  >
                    <div className="text-[10px] font-bold" style={{ color: studio.hex }}>
                      3-Tap Parity ✓ · Same muscle memory as Mindbody
                    </div>
                    <div>
                      <div className="font-bold text-sm">{sheetClass.name}</div>
                      <div className="text-xs" style={{ color: mutedText }}>
                        {fmtDate(getDayDate(sheetClass.dayOffset))} · {sheetClass.time} ·{' '}
                        {sheetClass.instructor}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] mb-1.5" style={{ color: mutedText }}>
                        Choose your spot
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from(
                          { length: Math.min(sheetClass.spotsLeft, 8) },
                          (_, i) => i + 1 + (sheetClass.capacity - sheetClass.spotsLeft)
                        ).map((spotNum) => {
                          const selected = selectedSpot === spotNum;
                          return (
                            <button
                              key={spotNum}
                              type="button"
                              onClick={() => {
                                onUserInteract();
                                onSelectSpot(spotNum);
                              }}
                              className="px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer"
                              style={
                                selected
                                  ? {
                                      backgroundColor: studio.hex,
                                      color: onColor,
                                      borderColor: studio.hex,
                                    }
                                  : { borderColor: studio.hex, color: studio.hex }
                              }
                            >
                              {spotNum}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div
                      className="rounded-xl p-2.5 border text-xs"
                      style={{ borderColor: mutedText }}
                    >
                      <div className="font-bold">Cost: 1 Credit</div>
                      <div className="text-[11px]" style={{ color: mutedText }}>
                        Balance {credits} → {Math.max(0, credits - 1)}
                      </div>
                    </div>

                    {credits < 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          onUserInteract();
                          onTopUpCredits();
                        }}
                        className="w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: studio.hex, color: onColor }}
                      >
                        Buy 10 credits (simulated)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onUserInteract();
                          onConfirmBooking();
                        }}
                        className="w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: studio.hex, color: onColor }}
                      >
                        Confirm booking
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        onUserInteract();
                        onCloseSheet();
                      }}
                      className="w-full py-2 rounded-xl text-xs font-bold border cursor-pointer"
                      style={{ borderColor: studio.hex, color: studio.hex }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
