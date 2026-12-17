import { ArrowRight, Download, FileSpreadsheet, Upload } from 'lucide-react';
import { ChangeEvent, useState } from 'react';
import { buildKenkoReadyCSV } from '../lib/migrationEngine';
import { LoadedDataset } from '../types/kenko';

interface CsvAndSchemaMapperProps {
  dataset: LoadedDataset | null;
  csvError: string | null;
  onLoadSample: () => void;
  onUploadFile: (file: File) => void;
}

export function CsvAndSchemaMapper({
  dataset,
  csvError,
  onLoadSample,
  onUploadFile,
}: CsvAndSchemaMapperProps) {
  const [sampleKind, setSampleKind] = useState<'flagged' | 'clean'>('flagged');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadFile(file);
  };

  const handleDownloadCsv = () => {
    if (!dataset) return;
    const csv = buildKenkoReadyCSV(dataset.stats);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kenko-ready-members.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const previewRows = dataset
    ? (dataset.rows.length > 398
        ? [0, 1, 2, 5, dataset.rows.length - 1]
        : [0, 1, 2, 3, 4].filter((i) => i < dataset.rows.length)
      ).map((idx) => dataset.rows[idx])
    : [];

  const stats = dataset?.stats;
  const hdrs = dataset?.hdrs;
  const flaggedUser = stats?.flaggedMembers[0] ?? stats?.members[0];
  const cleanUser =
    stats?.members.find(
      (u) =>
        !u.stripe_recollect_flag &&
        u.e164 &&
        u.active_entitlement &&
        u.active_entitlement.status === 'active'
    ) ?? stats?.members[0];

  const inspectedMember = sampleKind === 'flagged' && flaggedUser ? flaggedUser : cleanUser;

  const bridges =
    inspectedMember && hdrs
      ? [
          {
            src: hdrs.id || 'Client ID',
            raw: inspectedMember.id,
            rule: 'Deterministic UUIDv4',
            dst: 'member_uuid',
            out: inspectedMember.member_uuid,
          },
          {
            src: hdrs.email || 'Email',
            raw: inspectedMember.email,
            rule: 'Trim + Lowercase + Dedup',
            dst: 'email',
            out: inspectedMember.email,
          },
          {
            src: hdrs.phone || 'Mobile',
            raw: inspectedMember.rawPhone || '(empty)',
            rule: 'E.164 Format (+91)',
            dst: 'e164_phone',
            out: inspectedMember.e164 || 'null (flagged for review)',
          },
          {
            src: hdrs.pack || 'Active Pass',
            raw: `${inspectedMember.pack || 'None'} (${inspectedMember.exp || 'no expiry'})`,
            rule: 'Entitlement Struct',
            dst: 'active_entitlement',
            out: inspectedMember.active_entitlement
              ? `${inspectedMember.active_entitlement.plan} · ${inspectedMember.active_entitlement.status}`
              : 'null',
          },
          {
            src: hdrs.card || 'Vault Token',
            raw: inspectedMember.card || '(none)',
            rule: 'Portability Check',
            dst: 'stripe_recollect_flag',
            out: String(inspectedMember.stripe_recollect_flag),
          },
        ]
      : [];

  return (
    <div className="space-y-5 mb-5">
      <section className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              2. Legacy Member Export (Mindbody-Style CSV)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Real browser-side CSV parsing, duplicate merge, E.164 phone normalization, and vault
              token detection.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Load Sample Mindbody Export (412 Members)
            </button>
            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload CSV
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-3">
          {csvError ? (
            <span className="text-red-700 font-medium">{csvError}</span>
          ) : dataset ? (
            <span>
              <strong className="text-slate-800">{dataset.fileName}</strong> ·{' '}
              <span className="tabular-nums">{dataset.rows.length}</span> raw rows loaded in
              browser. Sample messy rows:
            </span>
          ) : (
            'No file loaded yet. All CSV processing runs locally in your browser (synthetic data only).'
          )}
        </p>

        {previewRows.length > 0 && (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3 font-semibold">Client ID</th>
                  <th className="py-2 px-3 font-semibold">Name</th>
                  <th className="py-2 px-3 font-semibold">Email</th>
                  <th className="py-2 px-3 font-semibold">Mobile</th>
                  <th className="py-2 px-3 font-semibold">Active Pass</th>
                  <th className="py-2 px-3 font-semibold">Expiry</th>
                  <th className="py-2 px-3 font-semibold">Vault Token</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {previewRows.map((r, i) => (
                  <tr key={`${r.id}-${i}`} className="hover:bg-slate-50/70">
                    <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{r.id}</td>
                    <td className="py-2 px-3 text-slate-900 font-sans font-medium whitespace-nowrap">
                      {r.name}
                    </td>
                    <td className="py-2 px-3 text-slate-600">{r.email}</td>
                    <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{r.phone || '—'}</td>
                    <td className="py-2 px-3 text-slate-700 font-sans whitespace-nowrap">{r.pack}</td>
                    <td className="py-2 px-3 text-slate-600 tabular-nums whitespace-nowrap">{r.exp}</td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={
                          /^mb_/i.test(r.card) ? 'text-amber-700 font-semibold' : 'text-slate-600'
                        }
                      >
                        {r.card || '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {dataset && stats && inspectedMember && (
        <section
          id="schema-audit"
          className="bg-white border border-slate-200 rounded-2xl p-5"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Live Mindbody → Kenko Schema Mapper
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {stats.totalRows} raw rows normalized into {stats.uniqueMembers} deduplicated Kenko
                member records ({stats.duplicatesMerged} duplicates merged).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setSampleKind('clean')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    sampleKind === 'clean'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Clean Row
                </button>
                <button
                  type="button"
                  onClick={() => setSampleKind('flagged')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    sampleKind === 'flagged'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Flagged Vault Row
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Kenko-Ready CSV
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {bridges.map((b) => (
              <div
                key={b.dst}
                className="grid grid-cols-1 md:grid-cols-11 gap-2 items-center p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
              >
                <div className="md:col-span-4 min-w-0">
                  <div className="text-[11px] font-medium text-slate-500">Mindbody · {b.src}</div>
                  <div className="font-mono text-slate-800 truncate" title={b.raw}>
                    {b.raw}
                  </div>
                </div>
                <div className="md:col-span-3 flex items-center md:justify-center gap-1.5 text-[11px] font-medium text-teal-800">
                  <span>{b.rule}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </div>
                <div className="md:col-span-4 min-w-0">
                  <div className="text-[11px] font-medium text-teal-700">Kenko · {b.dst}</div>
                  <div className="font-mono text-slate-900 font-medium truncate" title={b.out}>
                    {b.out}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <details className="mt-3">
            <summary className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer">
              Inspect transformed Kenko JSON object ({inspectedMember.name})
            </summary>
            <pre className="mt-2 p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto">
              {JSON.stringify(
                {
                  member_uuid: inspectedMember.member_uuid,
                  name: inspectedMember.name,
                  email: inspectedMember.email,
                  e164_phone: inspectedMember.e164,
                  active_entitlement: inspectedMember.active_entitlement,
                  stripe_recollect_flag: inspectedMember.stripe_recollect_flag,
                },
                null,
                2
              )}
            </pre>
          </details>
        </section>
      )}
    </div>
  );
}
