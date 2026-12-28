import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { TracePipelineStrip } from './TracePipelineStrip';
import {
  ShieldAlert,
  Clock,
  Boxes,
  AlertTriangle,
  Search,
  ArrowRight,
  Calendar,
  FileText,
  BarChart3,
  ListChecks,
  FlaskConical,
  Factory,
  PackageCheck,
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

/**
 * Calm animated Watch Tower radar emblem in exact Morphisum palette (#0b2545, #0e8f86, #bfe6e2).
 */
const WatchTowerBeacon: React.FC<{ stuckCount: number; nearLimitCount: number }> = ({
  stuckCount,
  nearLimitCount,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 hidden sm:flex items-center justify-center select-none"
      aria-hidden="true"
    >
      <svg viewBox="0 0 180 180" fill="none" className="w-full h-full">
        {/* Static concentric radar rings */}
        <circle cx="90" cy="90" r="80" stroke="#bfe6e2" strokeOpacity="0.16" strokeWidth="1" />
        <circle cx="90" cy="90" r="58" stroke="#bfe6e2" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 5" />
        <circle cx="90" cy="90" r="34" stroke="#bfe6e2" strokeOpacity="0.3" strokeWidth="1" />

        {/* Crosshair axes */}
        <line x1="90" y1="10" x2="90" y2="170" stroke="#bfe6e2" strokeOpacity="0.1" strokeWidth="1" />
        <line x1="10" y1="90" x2="170" y2="90" stroke="#bfe6e2" strokeOpacity="0.1" strokeWidth="1" />

        {/* Expanding calm pulse ring */}
        {!prefersReducedMotion && (
          <motion.circle
            cx="90"
            cy="90"
            r="26"
            stroke="#0e8f86"
            strokeWidth="1.5"
            fill="none"
            initial={{ scale: 0.9, opacity: 0.5 }}
            animate={{ scale: 3.1, opacity: 0 }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeOut' }}
            style={{ transformOrigin: '90px 90px', transformBox: 'view-box' }}
          />
        )}

        {/* Rotating watch-tower radar sweep wedge */}
        {!prefersReducedMotion && (
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '90px 90px', transformBox: 'view-box' }}
          >
            <path
              d="M90 90 L90 12 A78 78 0 0 1 146 36 Z"
              fill="url(#wtSweep)"
            />
            <line x1="90" y1="90" x2="90" y2="12" stroke="#bfe6e2" strokeOpacity="0.65" strokeWidth="1.5" />
          </motion.g>
        )}

        {/* Subtle signal blips */}
        <circle cx="128" cy="58" r="3.5" fill={MORPHISUM_COLORS.teal} />
        <circle cx="52" cy="116" r="3" fill={MORPHISUM_COLORS.mint} />
        {nearLimitCount > 0 && <circle cx="118" cy="126" r="3.5" fill="#fbbf24" />}
        {stuckCount > 0 && (
          <motion.circle
            cx="62"
            cy="52"
            r="4"
            fill="#fb7185"
            animate={prefersReducedMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        {/* Minimalist Watch Tower Center Silhouette */}
        <circle cx="90" cy="90" r="18" fill="#0f3159" stroke="#bfe6e2" strokeOpacity="0.55" strokeWidth="1.2" />
        <path
          d="M84 100 L86.5 84 H93.5 L96 100 Z M83 84 H97 L95 79 H85 Z"
          fill="#ffffff"
          fillOpacity="0.92"
        />
        <line x1="90" y1="79" x2="90" y2="75" stroke="#bfe6e2" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="90" cy="74" r="2" fill="#0e8f86" />

        <defs>
          <linearGradient id="wtSweep" x1="90" y1="12" x2="146" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0e8f86" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0e8f86" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

export const TraceControlTower: React.FC = () => {
  const {
    traceBatches,
    stabilityStudies,
    setCurrentScreen,
    setSelectedTraceBatchId,
    setIsTraceSearchOpen,
    traceRole,
  } = useApp();

  const [lowerView, setLowerView] = useState<'queue' | 'analytics'>('queue');

  // Metric Computations (unchanged)
  const totalBatches = traceBatches.length;
  const stuckBatches = traceBatches.filter((b) => b.isStuck);
  const totalStuck = stuckBatches.length;
  const releasedCount = traceBatches.filter((b) => b.status === 'Released').length;
  const inProcessCount = traceBatches.filter((b) => b.status === 'In process').length;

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
    { name: 'In process', count: statusCounts['In process'] || 0, fill: MORPHISUM_COLORS.navy },
    { name: 'Released', count: statusCounts['Released'] || 0, fill: MORPHISUM_COLORS.tealDeep },
    { name: 'Quarantine', count: statusCounts['Quarantine'] || 0, fill: '#d97706' },
    { name: 'On hold', count: statusCounts['On hold'] || 0, fill: '#dc2626' },
    { name: 'In transit', count: statusCounts['In transit'] || 0, fill: MORPHISUM_COLORS.teal },
    { name: 'On stability', count: statusCounts['On stability'] || 0, fill: '#64748b' },
  ];

  const stageDurationData = [
    { stage: 'S1', days: 16 },
    { stage: 'S2', days: 22 },
    { stage: 'S3', days: 34 },
    { stage: 'S4', days: 48 },
    { stage: 'S5', days: 38 },
    { stage: 'S6', days: 14 },
    { stage: 'S7', days: 9 },
    { stage: 'S8', days: 8 },
    { stage: 'S9', days: 11 },
  ];

  const getStageIcon = (stage: number) => {
    if (stage <= 3) return FlaskConical;
    if (stage <= 5) return Factory;
    return PackageCheck;
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1360px] mx-auto">
      {/* Watch Tower Hero Band */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-6 py-6 sm:px-8 sm:py-7 rounded-2xl text-white"
        style={{ backgroundColor: MORPHISUM_COLORS.navy }}
      >
        <div className="space-y-3 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#bfe6e2]">
            <span>Morphisum Trace</span>
            <span aria-hidden="true">·</span>
            <span>{traceRole}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-white">
            Watch Tower
          </h1>
          <p className="text-sm text-[#d9e5f0] max-w-2xl leading-relaxed">
            Tracing <span className="font-mono tabular-nums font-semibold text-white">{totalBatches}</span> batches from wet lab to distribution lifecycle. Morphisum Trace shows where every lot sits, flags why it is blocked, identifies the next action owner, and links issues to quality investigations.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setCurrentScreen('trace_stuck_bottlenecks')}
              className="px-4 py-2 bg-[#0b7a72] hover:bg-[#0e8f86] text-white rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>Review {totalStuck} stuck items</span>
            </button>

            <button
              type="button"
              onClick={() => setIsTraceSearchOpen(true)}
              className="px-4 py-2 bg-white/10 hover:bg-white/16 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-2 border border-white/15 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 text-[#bfe6e2] shrink-0" />
              <span>Where-Is-It</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] bg-black/25 rounded font-mono text-[#d9e5f0] leading-none">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>

        <WatchTowerBeacon
          stuckCount={totalStuck}
          nearLimitCount={nearHoldTimeBatches.length}
        />
      </div>

      {/* Unified Open Metric Row — hairline dividers instead of 5 competing boxes */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-b border-slate-200/80 pb-6 gap-y-5 lg:gap-y-0 lg:divide-x lg:divide-slate-200/80">
        <button
          type="button"
          onClick={() => setCurrentScreen('trace_pipeline_board')}
          className="text-left lg:pr-5 flex items-start gap-3 group cursor-pointer"
        >
          <span className="p-2 rounded-lg bg-[#eaf4f3] text-[#0b2545] shrink-0 mt-0.5">
            <Boxes className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-slate-500 group-hover:text-[#0b2545] transition-colors">
              Total batches
            </div>
            <div
              className="text-2xl font-bold font-mono tabular-nums tracking-tight"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              {totalBatches}
            </div>
            <div className="text-[11px] text-slate-500 font-mono tabular-nums truncate">
              {releasedCount} rel · {inProcessCount} active
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setCurrentScreen('trace_stuck_bottlenecks')}
          className="text-left lg:px-5 flex items-start gap-3 group cursor-pointer"
        >
          <span className="p-2 rounded-lg bg-rose-50 text-rose-700 shrink-0 mt-0.5">
            <ShieldAlert className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-rose-700 font-medium">Stuck now</div>
            <div className="text-2xl font-bold font-mono tabular-nums tracking-tight text-rose-700">
              {totalStuck}
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              Top: {sortedBottlenecks[0]?.reason || 'QA release'}
            </div>
          </div>
        </button>

        <div className="lg:px-5 flex items-start gap-3">
          <span className="p-2 rounded-lg bg-[#eaf4f3] text-[#0b7a72] shrink-0 mt-0.5">
            <Clock className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Avg days/stage</div>
            <div
              className="text-2xl font-bold font-mono tabular-nums tracking-tight"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              {avgDaysInStage}
            </div>
            <div className="text-[11px] text-slate-500 font-mono tabular-nums">
              Target ≤ 25d
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const b = nearHoldTimeBatches[0];
            if (b) setSelectedTraceBatchId(b.id);
          }}
          className="text-left lg:px-5 flex items-start gap-3 group cursor-pointer"
        >
          <span className="p-2 rounded-lg bg-amber-50 text-amber-700 shrink-0 mt-0.5">
            <AlertTriangle className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-amber-800 font-medium">Near hold limit</div>
            <div className="text-2xl font-bold font-mono tabular-nums tracking-tight text-amber-900">
              {nearHoldTimeBatches.length}
            </div>
            <div className="text-[11px] text-slate-500 font-mono tabular-nums truncate">
              {nearHoldTimeBatches[0]
                ? `${nearHoldTimeBatches[0].id} (${nearHoldTimeBatches[0].daysInStage}/${nearHoldTimeBatches[0].holdTimeLimitDays}d)`
                : 'Within spec'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setCurrentScreen('trace_site_locations')}
          className="text-left lg:pl-5 flex items-start gap-3 group cursor-pointer"
        >
          <span className="p-2 rounded-lg bg-[#eaf4f3] text-[#0b7a72] shrink-0 mt-0.5">
            <Calendar className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-slate-500 group-hover:text-[#0b2545] transition-colors">
              Stability pulls (30d)
            </div>
            <div
              className="text-2xl font-bold font-mono tabular-nums tracking-tight"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              {upcomingPulls30d.length + overduePulls.length}
            </div>
            <div className="text-[11px] text-rose-700 font-mono tabular-nums">
              {overduePulls.length > 0 ? `${overduePulls.length} overdue` : 'On schedule'}
            </div>
          </div>
        </button>
      </div>

      {/* Sleek Animated 9-Stage Icon Flow Rail */}
      <TracePipelineStrip />

      {/* Clean Single-Surface Lower Area with Segmented Switcher (Action Queue vs. Charts) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Segmented Toggle */}
          <div className="inline-flex items-center p-1 bg-white border border-slate-200/80 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setLowerView('queue')}
              className={`px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                lowerView === 'queue'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Action queue</span>
              <span
                className={`font-mono tabular-nums text-[11px] ${
                  lowerView === 'queue' ? 'text-[#bfe6e2]' : 'text-slate-400'
                }`}
              >
                {totalStuck}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setLowerView('analytics')}
              className={`px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                lowerView === 'analytics'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Trends &amp; charts</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => setCurrentScreen('trace_stuck_bottlenecks')}
              className="inline-flex items-center gap-1.5 font-semibold text-[#0b2545] hover:text-[#0b7a72] transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#0b7a72]" />
              <span>Draft leadership briefing</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentScreen('trace_stuck_bottlenecks')}
              className="inline-flex items-center gap-1 font-semibold text-[#0b7a72] hover:text-[#0b2545] transition-colors cursor-pointer"
            >
              <span>All bottlenecks</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {lowerView === 'queue' ? (
          /* Clean unboxed hairline-divided bottleneck rows */
          <div className="divide-y divide-slate-100 border border-slate-200/80 bg-white rounded-xl overflow-hidden">
            {stuckBatches.map((batch) => {
              const PhaseIcon = getStageIcon(batch.stage);
              return (
                <button
                  type="button"
                  key={batch.id}
                  onClick={() => setSelectedTraceBatchId(batch.id)}
                  className="w-full text-left px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#f8fbfb] transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="p-2 rounded-lg bg-rose-50 text-rose-700 shrink-0 mt-0.5">
                      <PhaseIcon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span
                          className="font-mono font-semibold text-xs"
                          style={{ color: MORPHISUM_COLORS.tealDeep }}
                        >
                          {batch.id}
                        </span>
                        <span className="text-sm font-semibold text-[#0b2545] break-words">
                          {batch.materialName}
                        </span>
                        <span className="text-xs text-slate-500 font-mono tabular-nums">
                          · Stage {batch.stage}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        <span className="font-medium text-rose-800">{batch.stuckInfo?.reason}</span>
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span>{batch.stuckInfo?.ownerName}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 sm:text-right pl-11 sm:pl-0">
                    <div className="text-xs font-mono tabular-nums">
                      <span className="font-bold text-rose-700 block">
                        {batch.stuckInfo?.daysStuck}d stuck
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {batch.currentLocation.room.split('(')[0].trim()}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          /* Clean 2-chart view loaded only when user selects Trends & charts */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-white border border-slate-200/80 rounded-xl p-6">
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3
                  className="text-sm font-bold tracking-tight"
                  style={{ color: MORPHISUM_COLORS.navy }}
                >
                  Batch status breakdown
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {totalBatches} lots
                </span>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -18, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f2" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#475569' }}
                      interval={0}
                      angle={-22}
                      textAnchor="end"
                      height={44}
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
                      {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3 lg:border-l lg:border-slate-100 lg:pl-6">
              <div className="flex items-baseline justify-between gap-2">
                <h3
                  className="text-sm font-bold tracking-tight"
                  style={{ color: MORPHISUM_COLORS.navy }}
                >
                  Average stage duration (days)
                </h3>
                <span className="text-xs font-mono tabular-nums text-[#0b7a72] font-medium">
                  Peak: S4 (48d)
                </span>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stageDurationData} margin={{ top: 10, right: 10, left: -18, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f2" />
                    <XAxis
                      dataKey="stage"
                      tick={{ fontSize: 11, fill: '#475569' }}
                      axisLine={{ stroke: '#e2e8f0' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#475569' }}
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
                    <Bar dataKey="days" radius={[4, 4, 0, 0]}>
                      {stageDurationData.map((entry, idx) => (
                        <Cell
                          key={`d-${idx}`}
                          fill={entry.days >= 35 ? MORPHISUM_COLORS.navy : MORPHISUM_COLORS.teal}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
