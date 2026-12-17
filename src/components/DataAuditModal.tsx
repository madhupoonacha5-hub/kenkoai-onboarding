import { Download, X } from 'lucide-react';
import { buildKenkoReadyCSV } from '../lib/migrationEngine';
import { MigrationStats } from '../types/kenko';

interface DataAuditModalProps {
  open: boolean;
  stats: MigrationStats | null;
  onClose: () => void;
}

export function DataAuditModal({ open, stats, onClose }: DataAuditModalProps) {
  if (!open || !stats) return null;

  const handleDownload = () => {
    const csv = buildKenkoReadyCSV(stats);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kenko-ready-members.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Data Audit Diff"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900">Data Audit Diff</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {stats.totalRows} records in · {stats.uniqueMembers} unique members out ·{' '}
              {stats.duplicatesMerged} duplicates merged · {stats.phonesNormalized} E.164 phones ·{' '}
              {stats.phonesNeedReview} need review · {stats.flaggedTokens} vault tokens flagged
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Data Audit Diff"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Change Type</th>
                  <th className="py-2.5 px-3 font-semibold">Before (Legacy CSV)</th>
                  <th className="py-2.5 px-3 font-semibold">After (Kenko Normalized)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.auditDiffs.map((entry, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="py-2 px-3 font-semibold text-slate-800 whitespace-nowrap">
                      {entry.type}
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px] text-slate-600">
                      {entry.before}
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px] text-teal-800">
                      {entry.after}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Kenko-Ready CSV
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
