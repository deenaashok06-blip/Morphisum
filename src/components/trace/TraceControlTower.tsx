import React from 'react';
import { useApp } from '../../context/AppContext';
import { TracePipelineStrip } from './TracePipelineStrip';
import {
  ShieldAlert,
  Clock,
  Boxes,
  AlertTriangle,
  Flame,
  Search,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Activity,
  Layers,
  CheckCircle2,
  Calendar,
  Building2,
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
  PieChart,
  Pie,
} from 'recharts';

export const TraceControlTower: React.FC = () => {
  const {
    traceBatches,
    stabilityStudies,
    setCurrentScreen,
    setSelectedTraceBatchId,
    setIsTraceSearchOpen,
    traceRole,
  } = useApp();

  // Metric Computations
  const totalBatches = traceBatches.length;
  const stuckBatches = traceBatches.filter((b) => b.isStuck);
  const totalStuck = stuckBatches.length;

  const avgDaysInStage = Math.round(
    traceBatches.reduce((acc, b) => acc + b.daysInStage, 0) / (totalBatches || 1)
  );

  const nearHoldTimeBatches = traceBatches.filter(
    (b) => b.holdTimeLimitDays && b.daysInStage >= b.holdTimeLimitDays * 0.75
  );

  const overduePulls = stabilityStudies.filter((s) => s.isOverdue);
  const upcomingPulls30d = stabilityStudies.filter((s) => {
    const pullDate = new Date(s.nextPullDate);
    const now = new Date('2026-10-16');
    const diffDays = Math.ceil((pullDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 30;
  });

  // Top Bottlenecks Grouped by Reason
  const bottleneckGroups = stuckBatches.reduce((acc, batch) => {
    const reason = batch.stuckInfo?.reason || 'Other Bottleneck';
    if (!acc[reason]) {
      acc[reason] = {
        reason,
        batches: [],
        totalDays: 0,
      };
    }
    acc[reason].batches.push(batch);
    acc[reason].totalDays += batch.stuckInfo?.daysStuck || batch.daysInStage;
    return acc;
  }, {} as Record<string, { reason: string; batches: typeof stuckBatches; totalDays: number }>);

  const sortedBottlenecks = Object.values(bottleneckGroups).sort(
    (a, b) => b.batches.length - a.batches.length || b.totalDays - a.totalDays
  );

  // Status chart data
  const statusCounts = traceBatches.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusChartData = [
    { name: 'In process', count: statusCounts['In process'] || 0, fill: '#3b82f6' },
    { name: 'Released', count: statusCounts['Released'] || 0, fill: '#10b981' },
    { name: 'Quarantine', count: statusCounts['Quarantine'] || 0, fill: '#f59e0b' },
    { name: 'On hold', count: statusCounts['On hold'] || 0, fill: '#ef4444' },
    { name: 'In transit', count: statusCounts['In transit'] || 0, fill: '#06b6d4' },
    { name: 'On stability', count: statusCounts['On stability'] || 0, fill: '#8b5cf6' },
  ];

  const stageDurationData = [
    { stage: '1. Wet Lab', days: 16 },
    { stage: '2. Kilo Lab', days: 22 },
    { stage: '3. Pilot', days: 34 },
    { stage: '4. Tech Xfer', days: 48 },
    { stage: '5. Comm API', days: 38 },
    { stage: '6. Formulate', days: 14 },
    { stage: '7. Package', days: 9 },
    { stage: '8. Serialize', days: 8 },
    { stage: '9. Distrib', days: 11 },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Executive Welcome & Mode Context */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-5 sm:p-6 rounded-2xl text-white shadow-lg border border-slate-700/60">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-200 text-[11px] font-semibold tracking-wide uppercase border border-blue-400/30">
              Control Tower · {traceRole}
            </span>
            <span className="text-[11px] text-slate-300 font-mono">
              ELN · LIMS · QMS · SAP ERP · MES
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex flex-wrap items-center gap-2.5">
            <span>Global Pharma Batch Lifecycle Tracker</span>
            <span className="text-[11px] font-mono font-medium text-emerald-300 bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-500/30 whitespace-nowrap">
              ● Connected
            </span>
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
            Real-time visibility over <strong>{totalBatches} batches</strong> across 4 global sites and 3 projects (<strong>LX-204</strong>, <strong>NB-77</strong>, <strong>QZ-12</strong>). Identify bottlenecks, hold-time limits, and action owners at a glance.
          </p>
        </div>

        {/* Quick Launch Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsTraceSearchOpen(true)}
            className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold flex items-center gap-2 border border-white/15 transition-all cursor-pointer shadow-xs whitespace-nowrap"
          >
            <Search className="w-4 h-4 text-cyan-300 shrink-0" />
            <span>Where-Is-It Search</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[11px] bg-black/40 rounded font-mono text-slate-200 leading-none">
              ⌘K
            </kbd>
          </button>
          <button
            onClick={() => setCurrentScreen('trace_stuck_bottlenecks')}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>View {totalStuck} Stuck Items</span>
          </button>
        </div>
      </div>

      {/* Five Executive Headline Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {/* Card 1: Total Batches */}
        <div
          onClick={() => setCurrentScreen('trace_pipeline_board')}
          className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-blue-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1.5">
            <span className="font-medium">Total Batches</span>
            <Boxes className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight">
            {totalBatches}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-mono">
            <span className="text-emerald-700 font-semibold">18 Released</span> · 23 In Process
          </div>
        </div>

        {/* Card 2: Number Stuck */}
        <div
          onClick={() => setCurrentScreen('trace_stuck_bottlenecks')}
          className="p-4 bg-rose-50/70 rounded-xl border border-rose-200 shadow-xs hover:border-rose-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-rose-800 text-xs mb-1.5">
            <span className="font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0"></span>
              Stuck Batches
            </span>
            <ShieldAlert className="w-4 h-4 text-rose-600 group-hover:scale-110 transition-transform shrink-0" />
          </div>
          <div className="text-2xl font-extrabold text-rose-700 font-mono tracking-tight">
            {totalStuck}
          </div>
          <div className="text-[11px] text-rose-700 font-medium mt-1 truncate">
            Top: <strong>QA release</strong> (2)
          </div>
        </div>

        {/* Card 3: Avg Days in Stage */}
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1.5">
            <span className="font-medium">Avg Days in Stage</span>
            <Clock className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight">
            {avgDaysInStage} <span className="text-xs font-normal text-slate-400">days</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-mono">
            Target SLA: ≤ 25 days
          </div>
        </div>

        {/* Card 4: Near Hold-Time Limit */}
        <div
          onClick={() => {
            const b = nearHoldTimeBatches[0];
            if (b) setSelectedTraceBatchId(b.id);
          }}
          className="p-4 bg-amber-50/60 rounded-xl border border-amber-200 shadow-xs hover:border-amber-400 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between text-amber-800 text-xs mb-1.5">
            <span className="font-bold">Near Hold Limit</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-amber-900 font-mono tracking-tight">
            {nearHoldTimeBatches.length} <span className="text-xs font-normal text-amber-700">batch</span>
          </div>
          <div className="text-[11px] text-amber-800 font-medium mt-1 truncate" title="LX-INT-2405: 26 of 30 days">
            LX-INT-2405: 26/30d (Bay B)
          </div>
        </div>

        {/* Card 5: Stability Pulls Due */}
        <div
          onClick={() => setCurrentScreen('trace_site_locations')}
          className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-blue-400 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1.5">
            <span className="font-medium">Stability Pulls (30d)</span>
            <Calendar className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight">
            {upcomingPulls30d.length + overduePulls.length}
          </div>
          <div className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1 font-mono">
            {overduePulls.length > 0 && <span>⚠️ 1 Overdue Pull (SC-02)</span>}
          </div>
        </div>
      </div>

      {/* 9-Stage Pipeline Strip */}
      <TracePipelineStrip />

      {/* Main Grid: Top Bottlenecks & Executive Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Ranked Top Bottlenecks (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-rose-100 text-rose-700 rounded-lg">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Top Critical Bottlenecks Ranked by Impact
                </h3>
                <p className="text-[11px] text-slate-500">
                  Grouped by blocker reason, days stuck, and next action owner
                </p>
              </div>
            </div>
            <button
              onClick={() => setCurrentScreen('trace_stuck_bottlenecks')}
              className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Full Bottleneck View</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {sortedBottlenecks.map((item, idx) => {
              const leadBatch = item.batches[0];
              const isHeroDemo = leadBatch.id === 'NB-API-3102';

              return (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isHeroDemo
                      ? 'bg-rose-50/80 border-rose-300 ring-2 ring-rose-400/20'
                      : 'bg-slate-50/80 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 break-words">
                        {item.reason}
                      </h4>
                      <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-rose-100 text-rose-800 whitespace-nowrap">
                        {item.batches.length} batch{item.batches.length > 1 ? 'es' : ''} ({item.totalDays}d)
                      </span>
                      {isHeroDemo && (
                        <span className="text-[11px] font-bold uppercase px-1.5 py-0.5 bg-blue-600 text-white rounded font-mono whitespace-nowrap leading-none">
                          Focus
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-600 font-mono shrink-0">
                      Owner: <strong className="text-slate-900">{leadBatch.stuckInfo?.ownerName}</strong>
                    </div>
                  </div>

                  {/* Batches within this bottleneck */}
                  <div className="grid grid-cols-1 gap-2 pt-1">
                    {item.batches.map((batch) => (
                      <div
                        key={batch.id}
                        onClick={() => setSelectedTraceBatchId(batch.id)}
                        className="p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-500 hover:shadow-xs transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-xs text-blue-700 shrink-0">
                              {batch.id}
                            </span>
                            <span className="text-xs font-semibold text-slate-900 break-words">
                              {batch.materialName}
                            </span>
                            <span className="text-[11px] px-1.5 py-0.5 rounded font-mono bg-slate-100 text-slate-700 shrink-0 leading-none">
                              Stage {batch.stage}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-snug">
                            <strong className="text-slate-800">Next Action:</strong> {batch.stuckInfo?.nextAction}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 sm:text-right">
                          <div className="text-[11px] text-slate-500 font-mono">
                            <span className="block text-rose-700 font-bold">{batch.stuckInfo?.daysStuck}d stuck</span>
                            <span className="text-slate-500">{batch.currentLocation.room.split('(')[0].trim()}</span>
                          </div>
                          <span className="text-xs font-bold text-blue-600 flex items-center whitespace-nowrap">
                            Inspect <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Charts & Quick Actions (5 cols) */}
        <div className="lg:col-span-5 space-y-6 min-w-0">
          {/* Batches by Status Chart */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Inventory Status Breakdown</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-500 shrink-0">{totalBatches} Lots</span>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData} margin={{ top: 10, right: 12, left: -16, bottom: 20 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={46}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px', border: 'none' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Average Days in Stage vs Target */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Stage Duration (Avg Days)</span>
              </h3>
              <span className="text-[11px] font-mono text-purple-800 bg-purple-50 px-2 py-0.5 rounded font-semibold whitespace-nowrap">
                Peak: Stage 4 (48d)
              </span>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageDurationData} margin={{ top: 10, right: 12, left: -16, bottom: 22 }}>
                  <XAxis
                    dataKey="stage"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    interval={0}
                    angle={-30}
                    textAnchor="end"
                    height={52}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px', border: 'none' }}
                  />
                  <Bar dataKey="days" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Leadership Escalation Action Banner */}
          <div className="p-4 bg-gradient-to-r from-blue-900 to-indigo-900 rounded-xl text-white space-y-2 shadow-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-200">
                Executive Leadership Reporting
              </h4>
            </div>
            <p className="text-[11px] text-slate-200 leading-relaxed">
              Generate a synthesized plain-language bottleneck escalation memo powered by Gemini, outlining QA release status, EHS containment risk, and next action owners.
            </p>
            <button
              onClick={() => setCurrentScreen('trace_stuck_bottlenecks')}
              className="mt-1 w-full py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>Draft Summary for Leadership</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
