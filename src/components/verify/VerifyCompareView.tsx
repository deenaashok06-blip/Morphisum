import React, { useMemo } from 'react';
import { VerifySupplier } from '../../types/verify';
import {
  ALL_APPROVAL_TYPES,
  VERIFY_REFERENCE_DATE,
  getMedianCapaDays,
  getOpenMajorFindingsCount,
  getExpiredApprovalsCount,
  getEvidenceBreakdown,
  getLastInspectionOutcome,
  getLatestOtdPct,
} from '../../data/verifyData';
import {
  EvidenceBadge,
  EvidenceMixBar,
  getApprovalVisualState,
} from './VerifyShared';
import {
  ArrowLeft,
  Printer,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const COMPARE_COLORS = ['#0b2545', '#0b7a72', '#d97706'];

interface VerifyCompareViewProps {
  suppliers: VerifySupplier[];
  onRemoveSupplier: (id: string) => void;
  onOpenProfile: (id: string) => void;
  onBack: () => void;
}

export const VerifyCompareView: React.FC<VerifyCompareViewProps> = ({
  suppliers,
  onRemoveSupplier,
  onOpenProfile,
  onBack,
}) => {
  const overlaidDeviations = useMemo(() => {
    const base = suppliers[0]?.monthlyTrend || [];
    return base.map((pt, idx) => {
      const row: Record<string, any> = { label: pt.label };
      suppliers.forEach((s) => {
        row[s.id] = s.monthlyTrend[idx]?.deviations ?? 0;
      });
      return row;
    });
  }, [suppliers]);

  const overlaidOtd = useMemo(() => {
    const base = suppliers[0]?.quarterlyOps || [];
    return base.map((pt, idx) => {
      const row: Record<string, any> = { quarter: pt.quarter };
      suppliers.forEach((s) => {
        row[s.id] = s.quarterlyOps[idx]?.onTimeDeliveryPct ?? 0;
      });
      return row;
    });
  }, [suppliers]);

  const capaComparisonData = useMemo(
    () =>
      suppliers.map((s) => {
        const days = s.capas.map((c) => c.daysToClose);
        const avg = days.length ? Math.round(days.reduce((a, b) => a + b, 0) / days.length) : 0;
        const max = days.length ? Math.max(...days) : 0;
        return {
          name: s.name.split(' ').slice(0, 2).join(' '),
          fullName: s.name,
          median: getMedianCapaDays(s),
          mean: avg,
          max,
        };
      }),
    [suppliers]
  );

  const handlePrintExport = () => {
    window.print();
  };

  if (suppliers.length < 2) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-bold text-[#0b2545]">
            Select at least 2 suppliers (up to 3) to compare side by side.
          </p>
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-lg bg-[#0b2545] text-white text-xs font-semibold cursor-pointer hover:bg-[#13355f]"
          >
            Back to Explorer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-[1520px] mx-auto space-y-6">
      {/* Screen-only actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-[#f6f9f9] text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Buyer Explorer
        </button>

        <button
          onClick={handlePrintExport}
          className="px-4 py-2 rounded-lg bg-[#0b2545] hover:bg-[#13355f] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4" />
          Export comparison (Printable View)
        </button>
      </div>

      {/* Print header (always visible in print, crisp banner on screen) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-3 print-shadow-none print-break-inside-avoid">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-slate-500">
                Morphisum Verify · Generated {VERIFY_REFERENCE_DATE}
              </span>
            </div>
            <h1 className="text-xl font-bold text-[#0b2545] tracking-tight">
              Side-by-Side Supplier Compliance Comparison ({suppliers.length} Sites)
            </h1>
            <p className="text-xs text-slate-600">
              Highlights factual differences across approvals, deviations, CAPA closure, evidence mix, and delivery. No overall score or winner is declared.
            </p>
          </div>
        </div>

        {/* Selected supplier summary headers */}
        <div className={`grid grid-cols-1 ${suppliers.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-3 pt-2`}>
          {suppliers.map((s, idx) => (
            <div
              key={s.id}
              className="p-4 rounded-xl border border-slate-200 bg-[#f6f9f9]/70 space-y-2 relative"
              style={{ borderTopWidth: 4, borderTopColor: COMPARE_COLORS[idx] }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <button
                    onClick={() => onOpenProfile(s.id)}
                    className="text-sm font-bold text-[#0b2545] hover:text-[#0b7a72] text-left cursor-pointer"
                  >
                    {s.name}
                  </button>
                  <div className="text-[11px] text-slate-500">
                    {s.city}, {s.state} · {s.type}
                  </div>
                </div>
                <button
                  onClick={() => onRemoveSupplier(s.id)}
                  className="no-print p-1 rounded text-slate-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                  title="Remove from comparison"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/80 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Open Major</span>
                  <strong className={`font-mono ${getOpenMajorFindingsCount(s) > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {getOpenMajorFindingsCount(s)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Expired</span>
                  <strong className={`font-mono ${getExpiredApprovalsCount(s) > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {getExpiredApprovalsCount(s)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Latest OTD</span>
                  <strong className="font-mono text-slate-900">{getLatestOtdPct(s)}%</strong>
                </div>
              </div>
              <div className="text-[11px] text-slate-600">
                Last inspection: <strong className="text-slate-800">{getLastInspectionOutcome(s)}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 1. Approvals Matrix */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4 print-shadow-none print-break-inside-avoid">
        <div>
          <h2 className="text-base font-bold text-slate-900">Approvals Matrix (Differences Highlighted)</h2>
          <p className="text-xs text-slate-500">
            Rows marked with an amber <strong className="text-amber-800">Differs</strong> tag have differing statuses across compared sites.
          </p>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="bg-[#f6f9f9] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4 w-56">Approval / Licence</th>
                {suppliers.map((s, idx) => (
                  <th key={s.id} className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 text-slate-900 normal-case text-xs font-bold">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: COMPARE_COLORS[idx] }}
                      />
                      {s.name}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ALL_APPROVAL_TYPES.map((type) => {
                const cells = suppliers.map((s) =>
                  s.approvals.find((a) => a.type === type) || null
                );
                const statuses = cells.map((c) => c?.status || 'Not Applicable');
                const differs = new Set(statuses).size > 1;
                return (
                  <tr key={type} className={differs ? 'bg-amber-50/35' : ''}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{type}</div>
                      {differs && (
                        <span className="inline-block mt-1 text-[11px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                          Differs
                        </span>
                      )}
                    </td>
                    {cells.map((app, i) => {
                      if (!app || app.status === 'Not Applicable') {
                        return (
                          <td key={i} className="py-3 px-4 text-slate-600 text-[11px] italic">
                            Not applicable / not held
                          </td>
                        );
                      }
                      const visual = getApprovalVisualState(app);
                      return (
                        <td key={i} className="py-3 px-4 space-y-1 align-top">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded border whitespace-nowrap ${visual.classes}`}
                            >
                              {app.status}
                            </span>
                            <EvidenceBadge level={app.evidenceLevel} lastVerified={app.lastVerified} compact />
                          </div>
                          <div className="text-[11px] font-mono text-slate-600">
                            Exp: {app.validUntil}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Overlaid 36-month Deviation Trends */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-3 print-shadow-none print-break-inside-avoid">
        <div>
          <h2 className="text-base font-bold text-slate-900">Overlaid 36-Month Deviation Trend (Monthly Counts)</h2>
          <p className="text-xs text-slate-500">
            Compares monthly deviation volume side by side across Jan 2024 – Dec 2026.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={overlaidDeviations} margin={{ top: 10, right: 16, left: -12, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} interval={3} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              {suppliers.map((s, idx) => (
                <Line
                  key={s.id}
                  type="monotone"
                  dataKey={s.id}
                  name={s.name}
                  stroke={COMPARE_COLORS[idx]}
                  strokeWidth={2.2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 3. CAPA Closure Comparison & Evidence Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-3 print-shadow-none print-break-inside-avoid">
          <div>
            <h2 className="text-base font-bold text-slate-900">CAPA Days-to-Close Comparison</h2>
            <p className="text-xs text-slate-500">Median, mean, and longest CAPA duration (days).</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={capaComparisonData} margin={{ top: 10, right: 12, left: -12, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="d" />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="median" name="Median days" fill="#0b2545" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="mean" name="Mean days" fill="#0b7a72" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="max" name="Max / Open elapsed" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4 print-shadow-none print-break-inside-avoid">
          <div>
            <h2 className="text-base font-bold text-slate-900">Evidence-Level Mix</h2>
            <p className="text-xs text-slate-500">
              Share of third-party verified, system-generated, and self-declared metadata points.
            </p>
          </div>
          <div className="space-y-4 pt-1">
            {suppliers.map((s, idx) => {
              const breakdown = getEvidenceBreakdown(s);
              return (
                <div key={s.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900 inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: COMPARE_COLORS[idx] }}
                      />
                      {s.name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {breakdown.total} data pts · Ver: {s.profileLastVerified}
                    </span>
                  </div>
                  <EvidenceMixBar breakdown={breakdown} showLegend />
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 4. Quarterly On-Time Delivery Comparison */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-3 print-shadow-none print-break-inside-avoid">
        <div>
          <h2 className="text-base font-bold text-slate-900">Delivery Performance (On-Time Delivery % by Quarter)</h2>
          <p className="text-xs text-slate-500">
            Side-by-side comparison over 12 quarters (Q1 2024 – Q4 2026).
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={overlaidOtd} margin={{ top: 10, right: 16, left: -12, bottom: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: '#475569' }} angle={-25} textAnchor="end" interval={0} height={48} />
              <YAxis domain={[75, 100]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
              <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              {suppliers.map((s, idx) => (
                <Line
                  key={s.id}
                  type="monotone"
                  dataKey={s.id}
                  name={s.name}
                  stroke={COMPARE_COLORS[idx]}
                  strokeWidth={2.4}
                  dot={{ r: 2.5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
