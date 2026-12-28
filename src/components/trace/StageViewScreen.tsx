import React from 'react';
import { useApp } from '../../context/AppContext';
import { LIFECYCLE_STAGES } from '../../data/traceData';
import { LifecycleStageId } from '../../types/trace';
import { Boxes } from 'lucide-react';
import { MORPHISUM_COLORS } from '../landing/MorphisumAnimatedLogo';

export const StageViewScreen: React.FC = () => {
  const {
    selectedTraceStageId,
    setSelectedTraceStageId,
    traceBatches,
    setSelectedTraceBatchId,
  } = useApp();

  const activeStageId: LifecycleStageId = selectedTraceStageId || 1;
  const stage = LIFECYCLE_STAGES.find((s) => s.id === activeStageId) || LIFECYCLE_STAGES[0];

  const batchesInStage = traceBatches.filter((b) => b.stage === stage.id);
  const stuckBatches = batchesInStage.filter((b) => b.isStuck);

  const avgDuration =
    batchesInStage.length > 0
      ? Math.round(batchesInStage.reduce((acc, b) => acc + b.daysInStage, 0) / batchesInStage.length)
      : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1440px] mx-auto">
      {/* Stage Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200/80">
        {LIFECYCLE_STAGES.map((stg) => {
          const isSelected = stg.id === activeStageId;
          const count = traceBatches.filter((b) => b.stage === stg.id).length;
          const stuck = traceBatches.filter((b) => b.stage === stg.id && b.isStuck).length;

          return (
            <button
              type="button"
              key={stg.id}
              onClick={() => setSelectedTraceStageId(stg.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 border ${
                isSelected
                  ? 'text-white border-[#0b2545]'
                  : 'bg-white text-slate-700 hover:bg-[#f2f7f7] border-slate-200/80'
              }`}
              style={isSelected ? { backgroundColor: MORPHISUM_COLORS.navy } : undefined}
            >
              <span>{stg.shortName}</span>
              <span
                className={`text-[11px] font-mono tabular-nums ${
                  isSelected ? 'text-[#bfe6e2]' : 'text-slate-400'
                }`}
              >
                {count}
              </span>
              {stuck > 0 && (
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isSelected ? 'bg-amber-300' : 'bg-rose-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Stage Overview Panel */}
      <div className="p-6 bg-white rounded-xl border border-slate-200/80 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#0b7a72]">
                {stage.chain === 'API' ? 'API manufacturing chain' : 'Finished drug product chain'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Stage {stage.id} of 9</span>
            </div>
            <h1
              className="text-xl sm:text-2xl font-bold tracking-[-0.02em]"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              {stage.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
              {stage.description}
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200/80 pt-3 lg:pt-0 lg:pl-6">
            <div>
              <span className="text-[11px] text-slate-500 block">Typical scale</span>
              <span
                className="font-mono font-bold text-sm"
                style={{ color: MORPHISUM_COLORS.navy }}
              >
                {stage.typicalScale}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block">Target SLA</span>
              <span
                className="font-mono tabular-nums font-bold text-sm"
                style={{ color: MORPHISUM_COLORS.navy }}
              >
                ~{stage.targetDurationDays} days
              </span>
            </div>
          </div>
        </div>

        {/* Hairline KPI row without nested boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4 border-t border-slate-100">
          <div>
            <span className="text-slate-500 block text-xs">Batches in stage</span>
            <span
              className="font-mono tabular-nums font-bold text-2xl"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              {batchesInStage.length}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block text-xs">Avg duration</span>
            <span
              className="font-mono tabular-nums font-bold text-2xl"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              {avgDuration}{' '}
              <span className="text-xs font-sans font-normal text-slate-500">days</span>
            </span>
          </div>
          <div>
            <span className="text-rose-700 block text-xs">Stuck items</span>
            <span className="font-mono tabular-nums font-bold text-2xl text-rose-700">
              {stuckBatches.length}
            </span>
          </div>
          <div>
            <span className="text-[#0b7a72] block text-xs">Released &amp; active</span>
            <span
              className="font-mono tabular-nums font-bold text-2xl"
              style={{ color: MORPHISUM_COLORS.tealDeep }}
            >
              {batchesInStage.filter((b) => b.status === 'Released' || b.status === 'In process').length}
            </span>
          </div>
        </div>
      </div>

      {/* Stage 2 Roadmap Note */}
      <div
        className="p-5 rounded-xl text-white space-y-2"
        style={{ backgroundColor: MORPHISUM_COLORS.navy }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">Planned Stage 2 operational telemetry</h2>
          <span className="text-[11px] font-mono text-[#bfe6e2]">Extensibility layer</span>
        </div>
        <p className="text-xs sm:text-sm text-[#d9e5f0] leading-relaxed max-w-4xl">
          Future expansion connects electronic batch record (eBR) step execution from MES, inline PAT spectroscopy feeds, automated line-clearance certificates, and equipment calibration states.
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs text-[#bfe6e2]">
          <span>Unit operation telemetry</span>
          <span aria-hidden="true">·</span>
          <span>Inline PAT impurity checks</span>
          <span aria-hidden="true">·</span>
          <span>Line clearance verification</span>
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 bg-[#f8fbfb] flex items-center justify-between gap-2">
          <h2
            className="text-sm font-bold tracking-tight"
            style={{ color: MORPHISUM_COLORS.navy }}
          >
            Batches in Stage {stage.id}: {stage.shortName} ({batchesInStage.length})
          </h2>
          <span className="text-xs text-slate-500">Select a row to inspect details</span>
        </div>

        {batchesInStage.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Boxes className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-[#0b2545]">No active batches in this stage</p>
            <p className="text-xs text-slate-500 mt-1">
              Batches appear here as upstream lots transition through synthesis.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f4f8f8] text-slate-600 text-[11px] font-semibold border-b border-slate-200/80">
                <tr>
                  <th className="py-3 px-4">Batch ID</th>
                  <th className="py-3 px-4">Material name</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">OEB</th>
                  <th className="py-3 px-4 text-right">Days</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batchesInStage.map((batch) => (
                  <tr
                    key={batch.id}
                    onClick={() => setSelectedTraceBatchId(batch.id)}
                    className={`hover:bg-[#f6f9f9] transition-colors cursor-pointer ${
                      batch.isStuck ? 'bg-rose-50/35' : ''
                    }`}
                  >
                    <td
                      className="py-3.5 px-4 font-mono font-semibold whitespace-nowrap"
                      style={{ color: MORPHISUM_COLORS.tealDeep }}
                    >
                      {batch.id}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 min-w-[180px]">
                      {batch.materialName}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#0b2545] whitespace-nowrap">
                      {batch.project}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs min-w-[160px]">
                      {batch.currentLocation.room}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`font-medium ${
                          batch.status === 'Released'
                            ? 'text-[#0b7a72]'
                            : batch.status === 'Quarantine'
                            ? 'text-amber-800'
                            : batch.status === 'On hold'
                            ? 'text-rose-700'
                            : 'text-[#0b2545]'
                        }`}
                      >
                        {batch.status}
                      </span>
                    </td>
                    <td
                      className={`py-3.5 px-4 font-mono tabular-nums font-semibold whitespace-nowrap ${
                        batch.oebBand >= 4 ? 'text-rose-700' : 'text-slate-600'
                      }`}
                    >
                      OEB {batch.oebBand}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#0b2545] whitespace-nowrap">
                      {batch.daysInStage}d
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">{batch.owner}</td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span className="text-xs font-semibold text-[#0b7a72]">View →</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
