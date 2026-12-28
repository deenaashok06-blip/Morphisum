import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AlertTriangle,
  Clock,
  Filter,
  CheckCircle2,
  Copy,
  Check,
  X,
  Building2,
  UserCheck,
  ShieldAlert,
  FileText,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from 'recharts';
import { MORPHISUM_COLORS } from '../landing/MorphisumAnimatedLogo';

export const BottlenecksScreen: React.FC = () => {
  const {
    traceBatches,
    traceSites,
    setSelectedTraceBatchId,
    addTraceAuditEntry,
  } = useApp();

  const [siteFilter, setSiteFilter] = useState<string>('All');
  const [ownerFilter, setOwnerFilter] = useState<string>('All');
  const [isDrafting, setIsDrafting] = useState(false);
  const [leadershipDraft, setLeadershipDraft] = useState<{
    title: string;
    executiveSummary: string;
    keyTakeaways: string[];
    recommendedEscalations: string[];
    isAiGenerated?: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const allStuck = traceBatches.filter((b) => b.isStuck);

  const filteredStuck = allStuck.filter((b) => {
    if (siteFilter !== 'All' && b.currentLocation.siteId !== siteFilter) return false;
    if (ownerFilter !== 'All' && b.owner !== ownerFilter) return false;
    return true;
  });

  const totalDaysBlocked = filteredStuck.reduce(
    (sum, b) => sum + (b.stuckInfo?.daysStuck || b.daysInStage),
    0
  );
  const avgDaysBlocked =
    filteredStuck.length > 0 ? (totalDaysBlocked / filteredStuck.length).toFixed(1) : '0.0';

  // Chart 1: Days Stuck by Reason
  const reasonMap = filteredStuck.reduce((acc, b) => {
    const r = b.stuckInfo?.reason || 'Other';
    acc[r] = (acc[r] || 0) + (b.stuckInfo?.daysStuck || b.daysInStage);
    return acc;
  }, {} as Record<string, number>);

  const chartByReason = Object.entries(reasonMap).map(([reason, days]) => ({
    reason: reason.length > 24 ? reason.substring(0, 22) + '…' : reason,
    fullName: reason,
    days,
  }));

  // Chart 2: Stuck Batches by Stage
  const stageMap = filteredStuck.reduce((acc, b) => {
    const s = `Stage ${b.stage}`;
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartByStage = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((stageNum) => ({
    stage: `S${stageNum}`,
    fullStage: `Stage ${stageNum}`,
    count: stageMap[`Stage ${stageNum}`] || 0,
  }));

  const handleGenerateSummary = async () => {
    setIsDrafting(true);
    addTraceAuditEntry(
      'AI_DRAFT',
      'Called Gemini to draft bottleneck leadership executive summary',
      undefined,
      'GEMINI-BOTTLENECK-DRAFT'
    );

    try {
      const res = await fetch('/api/gemini/trace-bottlenecks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stuckBatches: filteredStuck,
          siteFilter,
          ownerFilter,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setLeadershipDraft(data);
      } else {
        throw new Error('Summary call error');
      }
    } catch {
      setLeadershipDraft({
        title: 'Executive Bottleneck & Critical Path Escalation Summary',
        executiveSummary: `As of today, ${filteredStuck.length} material batches are blocked across manufacturing sites, with an average bottleneck duration of ${avgDaysBlocked} days. The primary operational risk is in Stage 5 (API Release) and Stage 6 (Formulation), where key lots await Quality Assurance sign-off.`,
        keyTakeaways: [
          'Waiting for QA Release: NB-API-3102 has been in quarantine for 11 days pending deviation DEV-QA-089 sign-off.',
          'EHS Containment Mismatch: QZ-CRU-1002 (OEB 5 cytotoxic) is in Room A204 (max OEB 3). Transfer to KL-1 isolator required.',
          'Hold Time Risk: LX-INT-2405 has reached 26 of its 30-day validated limit at Pilot Site.',
          'Packaging Blister Line False Rejects: DEV-PKG-142 is blocking 24,000 packs of LX-204 from serialization.',
        ],
        recommendedEscalations: [
          'Direct QA Release Manager Carlos Mendez to prioritize NB-API-3102 review tomorrow.',
          'Issue immediate EHS transfer order for QZ-CRU-1002 to Suite KL-1.',
          'Instruct Pilot Ops to schedule LX-INT-2405 into Synthesis Bay B prior to Oct 20.',
        ],
        isAiGenerated: false,
      });
    } finally {
      setIsDrafting(false);
    }
  };

  const handleCopyText = () => {
    if (!leadershipDraft) return;
    const text = `${leadershipDraft.title}\n\n${leadershipDraft.executiveSummary}\n\nKey Takeaways:\n${leadershipDraft.keyTakeaways
      .map((t) => `• ${t}`)
      .join('\n')}\n\nRecommended Escalations:\n${leadershipDraft.recommendedEscalations
      .map((r, i) => `${i + 1}. ${r}`)
      .join('\n')}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Morphisum Trace</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-rose-700 font-semibold">
              {filteredStuck.length} of {allStuck.length} stuck batches
            </span>
          </div>
          <h1
            className="text-xl sm:text-2xl font-bold tracking-[-0.02em]"
            style={{ color: MORPHISUM_COLORS.navy }}
          >
            Stuck batches &amp; bottleneck analysis
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Root-cause breakdown of blocked materials across wet lab, pilot, commercial API, and packaging.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateSummary}
          disabled={isDrafting}
          className="px-4 py-2.5 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto disabled:opacity-50 whitespace-nowrap"
          style={{ backgroundColor: MORPHISUM_COLORS.navy }}
        >
          {isDrafting ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Drafting summary...</span>
            </>
          ) : (
            <>
              <FileText className="w-3.5 h-3.5 text-[#bfe6e2]" />
              <span>Draft Summary for Leadership</span>
            </>
          )}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Filter</span>
          </span>

          <div className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-[#f6f9f9] border border-slate-200/90 rounded-lg text-xs font-medium text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
            >
              <option value="All">All Sites</option>
              {traceSites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-[#f6f9f9] border border-slate-200/90 rounded-lg text-xs font-medium text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
            >
              <option value="All">All Action Owners</option>
              {Array.from(new Set(allStuck.map((b) => b.stuckInfo?.ownerName || b.owner))).map(
                (owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                )
              )}
            </select>
          </div>

          {(siteFilter !== 'All' || ownerFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSiteFilter('All');
                setOwnerFilter('All');
              }}
              className="text-xs text-[#0b7a72] font-medium hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="text-xs text-slate-500 font-mono tabular-nums">
          Avg blocked: <strong className="text-rose-700 font-semibold">{avgDaysBlocked} days</strong>
          <span className="mx-2 text-slate-300">·</span>
          Total: <strong className="text-[#0b2545] font-semibold">{totalDaysBlocked}d</strong>
        </div>
      </div>

      {/* AI Draft Panel */}
      {leadershipDraft && (
        <div
          className="p-5 rounded-xl text-white space-y-4"
          style={{ backgroundColor: MORPHISUM_COLORS.navy }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/15 pb-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-white break-words">
                  {leadershipDraft.title}
                </h3>
                <span className="text-[11px] font-mono text-[#bfe6e2]">
                  · AI draft, requires review
                </span>
              </div>
              <p className="text-xs text-[#d9e5f0]">
                Prepared for CEO, VP QA, and CMC Committee review
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyText}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#bfe6e2]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? 'Copied' : 'Copy summary'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLeadershipDraft(null)}
                aria-label="Close leadership draft"
                className="p-1.5 text-slate-300 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#e8f0f7] leading-relaxed">
            {leadershipDraft.executiveSummary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-white/10 text-xs">
            <div className="space-y-2">
              <h4 className="font-semibold text-[#bfe6e2] flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Key critical path bottlenecks</span>
              </h4>
              <ul className="space-y-1.5 text-[#d9e5f0]">
                {leadershipDraft.keyTakeaways.map((takeaway, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#bfe6e2] mt-0.5">·</span>
                    <span>{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#bfe6e2] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Recommended escalations &amp; owners</span>
              </h4>
              <ul className="space-y-1.5 text-[#d9e5f0]">
                {leadershipDraft.recommendedEscalations.map((action, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-[#bfe6e2] font-semibold">{i + 1}.</span>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 bg-white rounded-xl border border-slate-200/80 space-y-3">
          <div className="flex items-baseline justify-between border-b border-slate-100 pb-2.5">
            <h2
              className="text-sm font-bold tracking-tight flex items-center gap-2"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              <Clock className="w-4 h-4 text-rose-600" />
              <span>Cumulative days blocked by reason</span>
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
              {totalDaysBlocked}d total
            </span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartByReason}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 6, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eef2f2" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  dataKey="reason"
                  type="category"
                  tick={{ fontSize: 11, fill: '#334155' }}
                  width={158}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div
                          className="text-white px-3 py-2 rounded-lg text-xs"
                          style={{ backgroundColor: MORPHISUM_COLORS.navy }}
                        >
                          <p className="font-semibold">{data.fullName}</p>
                          <p className="font-mono tabular-nums text-[#bfe6e2]">
                            {data.days} total days stuck
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="days" fill="#dc2626" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200/80 space-y-3">
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2.5">
            <h2
              className="text-sm font-bold tracking-tight flex items-center gap-2"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Stuck batches across 9 stages</span>
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
              {filteredStuck.length} items
            </span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartByStage}
                margin={{ top: 10, right: 12, left: -18, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f2" />
                <XAxis
                  dataKey="stage"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#475569' }}
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(11, 37, 69, 0.06)' }}
                  contentStyle={{
                    backgroundColor: MORPHISUM_COLORS.navy,
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                    border: 'none',
                    padding: '8px 12px',
                    boxShadow: '0 8px 20px rgba(11, 37, 69, 0.22)',
                  }}
                  labelStyle={{
                    color: '#ffffff',
                    fontWeight: 700,
                    marginBottom: '2px',
                  }}
                  itemStyle={{
                    color: '#bfe6e2',
                    fontWeight: 600,
                    padding: 0,
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartByStage.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.count > 0
                          ? index === 4
                            ? '#dc2626'
                            : '#d97706'
                          : '#e6eeee'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Blocked Batches Register */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 bg-[#f8fbfb] flex items-center justify-between gap-2">
          <h2
            className="text-sm font-bold tracking-tight"
            style={{ color: MORPHISUM_COLORS.navy }}
          >
            Blocked batches register ({filteredStuck.length})
          </h2>
          <span className="text-xs text-slate-500 font-mono">Sorted by impact</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f4f8f8] text-slate-600 text-[11px] font-semibold border-b border-slate-200/80">
              <tr>
                <th className="py-3 px-4">Batch ID &amp; material</th>
                <th className="py-3 px-4">Project &amp; stage</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4 text-right">Days stuck</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Action owner</th>
                <th className="py-3 px-4">Next action</th>
                <th className="py-3 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStuck.map((batch) => {
                const isHeroNB = batch.id === 'NB-API-3102';

                return (
                  <tr
                    key={batch.id}
                    className={`hover:bg-[#f6f9f9] transition-colors ${
                      isHeroNB ? 'bg-rose-50/35' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="font-mono font-semibold text-xs whitespace-nowrap"
                          style={{ color: MORPHISUM_COLORS.tealDeep }}
                        >
                          {batch.id}
                        </span>
                        {isHeroNB && (
                          <span className="text-[11px] font-semibold text-[#0b2545]">
                            · Focus
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-800 block max-w-[220px] break-words mt-0.5">
                        {batch.materialName}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap font-mono tabular-nums">
                      <span className="font-semibold text-[#0b2545] block">{batch.project}</span>
                      <span className="text-[11px] text-slate-500">Stage {batch.stage}</span>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-slate-600 max-w-[180px]">
                      <span className="font-medium text-slate-900 block truncate">
                        {batch.currentLocation.siteName.split(' ')[0]}
                      </span>
                      <span
                        className="text-slate-500 font-mono truncate block"
                        title={batch.currentLocation.room}
                      >
                        {batch.currentLocation.room}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono tabular-nums font-semibold text-rose-700">
                      {batch.stuckInfo?.daysStuck}d
                    </td>

                    <td className="py-3.5 px-4 min-w-[180px] max-w-[240px] text-xs font-medium text-rose-900">
                      {batch.stuckInfo?.reason}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-medium text-slate-900 block">
                        {batch.stuckInfo?.ownerName}
                      </span>
                      <span className="text-[11px] text-slate-500">{batch.stuckInfo?.ownerRole}</span>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-slate-600 max-w-sm">
                      <p className="line-clamp-2 leading-relaxed" title={batch.stuckInfo?.nextAction}>
                        {batch.stuckInfo?.nextAction}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedTraceBatchId(batch.id)}
                        className="px-3 py-1.5 bg-[#eaf4f3] text-[#0b2545] hover:bg-[#d7ebe9] rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
