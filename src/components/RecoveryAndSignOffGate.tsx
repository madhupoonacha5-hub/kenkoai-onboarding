import { CheckCircle2, CreditCard, MessageSquare, ShieldAlert } from 'lucide-react';
import { LoadedDataset, StudioProfile } from '../types/kenko';

interface RecoveryAndSignOffGateProps {
  dataset: LoadedDataset | null;
  studio: StudioProfile;
  pipelineStage: number;
  signedOff: boolean;
  onTriggerRecollection: () => void;
  onApproveSignOff: () => void;
}

export function RecoveryAndSignOffGate({
  dataset,
  studio,
  pipelineStage,
  signedOff,
  onTriggerRecollection,
  onApproveSignOff,
}: RecoveryAndSignOffGateProps) {
  if (!dataset || pipelineStage < 4) return null;

  const flagged = dataset.stats.flaggedMembers;
  const collectedCount = flagged.filter((m) => m.recollect_status === 'collected').length;
  const sentCount = flagged.filter((m) => m.recollect_status === 'sent').length;
  const allCollected = flagged.length === 0 || collectedCount === flagged.length;
  const allSentOrCollected =
    flagged.length === 0 || flagged.every((m) => m.recollect_status !== 'pending');

  const flaggedMonthlyRevenue = flagged.length * studio.avgMemberAutoPayUsd;
  const projected48hRecoveryPct = allCollected ? 100 : sentCount > 0 ? 91 : 88;
  const projectedRecoveredMrr = Math.round((flaggedMonthlyRevenue * projected48hRecoveryPct) / 100);

  return (
    <section
      className={`rounded-2xl border p-5 mb-5 transition-colors ${
        signedOff
          ? 'bg-emerald-50/40 border-emerald-300'
          : 'bg-white border-teal-300'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/80">
        <div>
          <p className="text-xs font-medium text-teal-700 mb-0.5">
            Switching-Cost Destroyer · Stripe Card-Recollection &amp; Cutover Gate
          </p>
          <h2 className="text-base font-bold text-slate-900">
            5. Automated Auto-Pay Recovery &amp; Human Sign-Off Gate
          </h2>
        </div>
        <span
          className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
            signedOff ? 'text-emerald-700' : 'text-amber-700'
          }`}
        >
          {signedOff ? 'Signed Off · Live Cutover Approved' : 'Awaiting Studio Owner Sign-Off'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Projected 48h Recovery Rate</span>
            <CreditCard className="w-3.5 h-3.5 text-teal-700" />
          </div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">
            {projected48hRecoveryPct}%+
          </div>
          <p className="text-[11px] text-slate-600 mt-0.5">
            Automated WhatsApp + SMS Stripe SetupIntent nudges
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Auto-Pay MRR Protected</span>
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">
            ${projectedRecoveredMrr.toLocaleString()}/mo
          </div>
          <p className="text-[11px] text-slate-600 mt-0.5 tabular-nums">
            Out of ${flaggedMonthlyRevenue.toLocaleString()}/mo across {flagged.length} legacy vault
            tokens
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Member Re-Collection Progress</span>
            <MessageSquare className="w-3.5 h-3.5 text-teal-700" />
          </div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">
            {collectedCount} / {flagged.length} verified
          </div>
          <p className="text-[11px] text-slate-600 mt-0.5">
            1-tap Apple Pay / Google Pay / Card SetupIntent
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-600 mb-3 leading-relaxed">
        Mindbody vault tokens (<code className="font-mono text-[11px]">mb_vault_*</code>) cannot be
        ported directly between processors. Kenko eliminates owner panic by dispatching 1-tap
        WhatsApp &amp; SMS Stripe SetupIntent links at Hour 0, Hour 12, and Hour 36—re-capturing
        85%+ of recurring auto-pays before the first billing cycle runs.
      </p>

      <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 mb-4">
        {flagged.length > 0 ? (
          flagged.map((u) => {
            const st = u.recollect_status;
            const statusText =
              st === 'collected'
                ? 'Card Re-collected via Stripe'
                : st === 'sent'
                ? 'WhatsApp/SMS Link Sent (awaiting tap)…'
                : 'stripe_recollect_flag: true';
            const statusColor =
              st === 'collected'
                ? 'text-emerald-700'
                : st === 'sent'
                ? 'text-teal-700'
                : 'text-amber-700';

            return (
              <div
                key={u.member_uuid}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 text-xs bg-white"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900">
                    {u.name}{' '}
                    <span className="font-normal text-slate-500 font-mono">
                      · {u.id} · {u.e164 || u.email}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono truncate">
                    Legacy token: {u.card} · {u.pack || 'Active Auto-Pay'}
                  </div>
                </div>
                <span className={`font-semibold whitespace-nowrap shrink-0 ${statusColor}`}>
                  {statusText}
                </span>
              </div>
            );
          })
        ) : (
          <div className="px-3.5 py-3 text-xs text-slate-600 flex items-center justify-between">
            <span>No non-portable vault tokens detected in this CSV.</span>
            <span className="font-semibold text-emerald-700">All Ready</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {flagged.length > 0 && (
          <button
            type="button"
            disabled={allCollected}
            onClick={onTriggerRecollection}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-55 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {allCollected
              ? 'WhatsApp & SMS Card Re-Collection Complete'
              : allSentOrCollected
              ? 'Complete Card Re-Collection (Simulated)'
              : 'Send WhatsApp + SMS Stripe Links (Simulated)'}
          </button>
        )}

        <button
          type="button"
          disabled={signedOff}
          onClick={onApproveSignOff}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {signedOff
            ? 'Day-1 Launch Approved & Live'
            : 'Approve Human Sign-Off Gate & Go Live'}
        </button>
      </div>
    </section>
  );
}
