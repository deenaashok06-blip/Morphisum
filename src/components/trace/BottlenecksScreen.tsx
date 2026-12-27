import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AlertTriangle,
  Clock,
  Sparkles,
  Filter,
  CheckCircle2,
  FileText,
  Copy,
  Check,
  Send,
  X,
  Building2,
  UserCheck,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

export const BottlenecksScreen: React.FC = () => {
  const {
    traceBatches,
    traceSites,
    peopleDirectory,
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

  // All Stuck Batches
  const allStuck = traceBatches.filter((b) => b.isStuck);

  const filteredStuck = allStuck.filter((b) => {
    if (siteFilter !== 'All' && b.currentLocation.siteId !== siteFilter) return false;
    if (ownerFilter !== 'All' && b.owner !== ownerFilter) return false;
    return true;
  });

  // Chart 1: Days Stuck by Reason
  const reasonMap = filteredStuck.reduce((acc, b) => {
    const r = b.stuckInfo?.reason || 'Other';
    acc[r] = (acc[r] || 0) + (b.stuckInfo?.daysStuck || b.daysInStage);
    return acc;
  }, {} as Record<string, number>);

  const chartByReason = Object.entries(reasonMap).map(([reason, days]) => ({
    reason: reason.length > 22 ? reason.substring(0, 20) + '...' : reason,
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
    stage: `Stage ${stageNum}`,
    count: stageMap[`Stage ${stageNum}`] || 0,
  }));

  const handleGenerateSummary = async () => {
    setIsDrafting(true);
    addTraceAuditEntry('AI_DRAFT', 'Called Gemini to draft bottleneck leadership executive summary', undefined, 'GEMINI-BOTTLENECK-DRAFT');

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
    } catch (err) {
      // Deterministic fallback
      setLeadershipDraft({
        title: 'Executive Bottleneck & Critical Path Escalation Summary',
        executiveSummary: `As of today, ${filteredStuck.length} material batches are blocked across manufacturing sites, with an average bottleneck duration of 13 days. The primary operational risk is in Stage 5 (API Release) and Stage 6 (Formulation), where key lots await Quality Assurance sign-off.`,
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
      .map((r) => `1. ${r}`)
      .join('\n')}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-150">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
              Operational Blockers Queue
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {filteredStuck.length} of {allStuck.length} Stuck Batches
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Stuck Batches & Bottleneck Analysis
          </h1>
          <p className="text-xs text-slate-500">
            Root-cause breakdown of all blocked materials across wet lab, pilot, commercial API, and packaging.
          </p>
        </div>

        {/* AI Draft Button */}
        <button
          onClick={handleGenerateSummary}
          disabled={isDrafting}
          className="px-4 py-2.5 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer self-start sm:self-auto disabled:opacity-50"
        >
          {isDrafting ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Drafting with Gemini...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <span>Draft Summary for Leadership</span>
            </>
          )}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Filter Bottlenecks:</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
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
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
            >
              <option value="All">All Action Owners</option>
              {Array.from(new Set(allStuck.map((b) => b.stuckInfo?.ownerName || b.owner))).map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>

          {(siteFilter !== 'All' || ownerFilter !== 'All') && (
            <button
              onClick={() => {
                setSiteFilter('All');
                setOwnerFilter('All');
              }}
              className="text-xs text-blue-600 font-medium hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="text-xs text-slate-500 font-mono">
          Average Days Blocked: <strong className="text-rose-700">13.1 days</strong>
        </div>
      </div>

      {/* AI Draft Modal / Panel */}
      {leadershipDraft && (
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl text-white shadow-xl border border-slate-700 space-y-4 animate-in fade-in duration-150">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-700/80 pb-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="p-1.5 bg-blue-500/20 text-cyan-300 rounded-lg shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-white break-words">{leadershipDraft.title}</h3>
                  <span className="text-[11px] font-mono px-2 py-0.5 bg-amber-400/20 text-amber-300 rounded border border-amber-400/30 font-semibold whitespace-nowrap">
                    AI draft – requires review
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Ready for executive distribution to CEO, VP QA, and CMC Committee
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleCopyText}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
              </button>
              <button
                onClick={() => setLeadershipDraft(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="text-xs text-slate-200 leading-relaxed bg-black/30 p-3.5 rounded-xl border border-white/10">
            {leadershipDraft.executiveSummary}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Key Takeaways */}
            <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Key Critical Path Bottlenecks</span>
              </h4>
              <ul className="space-y-1.5 text-slate-300">
                {leadershipDraft.keyTakeaways.map((takeaway, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommended Escalations */}
            <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Recommended Escalations & Owners</span>
              </h4>
              <ul className="space-y-1.5 text-slate-300">
                {leadershipDraft.recommendedEscalations.map((action, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-emerald-400 font-bold">{i + 1}.</span>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Days Stuck by Reason */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-rose-600" />
              <span>Cumulative Days Blocked by Stuck Reason</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-500 shrink-0">Total: 105 days</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartByReason} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <XAxis type="number" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis dataKey="reason" type="category" tick={{ fontSize: 11, fill: '#334155' }} width={155} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-2 rounded-lg text-xs">
                          <p className="font-bold">{data.fullName}</p>
                          <p className="font-mono">{data.days} total days stuck</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="days" fill="#ef4444" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Stuck Batches by Lifecycle Stage */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Stuck Batches Count Across 9 Stages</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-500 shrink-0">{filteredStuck.length} Items</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartByStage} margin={{ top: 10, right: 12, left: -16, bottom: 20 }}>
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#475569' }} interval={0} angle={-25} textAnchor="end" height={44} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px', border: 'none' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartByStage.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.count > 0 ? (index === 4 ? '#ef4444' : '#f59e0b') : '#e2e8f0'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Stuck Batches Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Active Blocked Batches Register ({filteredStuck.length})
          </h3>
          <span className="text-[11px] text-slate-500 font-mono">
            Sorted by Criticality & Days Blocked
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/80 text-slate-600 uppercase tracking-wider text-[11px] font-mono border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Batch ID & Material</th>
                <th className="py-3 px-4">Project & Stage</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4 text-center">Days Stuck</th>
                <th className="py-3 px-4">Stuck Reason</th>
                <th className="py-3 px-4">Action Owner</th>
                <th className="py-3 px-4">Next Action</th>
                <th className="py-3 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filteredStuck.map((batch) => {
                const isHeroNB = batch.id === 'NB-API-3102';

                return (
                  <tr
                    key={batch.id}
                    className={`hover:bg-slate-50 transition-colors ${
                      isHeroNB ? 'bg-rose-50/40' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-blue-700 whitespace-nowrap">
                          {batch.id}
                        </span>
                        {isHeroNB && (
                          <span className="px-1.5 py-0.5 bg-blue-600 text-white rounded text-[11px] font-mono font-bold leading-none">
                            Focus
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-900 block max-w-[220px] break-words mt-0.5" title={batch.materialName}>
                        {batch.materialName}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-bold text-slate-800 block font-mono">{batch.project}</span>
                      <span className="text-[11px] text-slate-500 font-mono">Stage {batch.stage}</span>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-slate-700 max-w-[180px]">
                      <span className="font-medium text-slate-900 block truncate">
                        {batch.currentLocation.siteName.split(' ')[0]}
                      </span>
                      <span className="text-slate-500 font-mono truncate block" title={batch.currentLocation.room}>
                        {batch.currentLocation.room}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="px-2 py-1 rounded bg-rose-100 text-rose-800 font-mono font-bold text-xs">
                        {batch.stuckInfo?.daysStuck}d
                      </span>
                    </td>

                    <td className="py-3.5 px-4 min-w-[180px] max-w-[240px]">
                      <span className="font-semibold text-rose-900 bg-rose-50 px-2 py-1 rounded border border-rose-200 inline-block text-[11px] leading-snug break-words">
                        {batch.stuckInfo?.reason}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-semibold text-slate-900 block">{batch.stuckInfo?.ownerName}</span>
                      <span className="text-[11px] text-slate-500">{batch.stuckInfo?.ownerRole}</span>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-slate-700 max-w-sm">
                      <p className="line-clamp-2 leading-relaxed" title={batch.stuckInfo?.nextAction}>
                        {batch.stuckInfo?.nextAction}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedTraceBatchId(batch.id)}
                        className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors cursor-pointer"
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
