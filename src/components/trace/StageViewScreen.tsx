import React from 'react';
import { useApp } from '../../context/AppContext';
import { LIFECYCLE_STAGES } from '../../data/traceData';
import { LifecycleStageId } from '../../types/trace';
import {
  Boxes,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Layers,
  MapPin,
  Calendar,
  ShieldAlert,
} from 'lucide-react';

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
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-150">
      {/* 9 Stages Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200">
        {LIFECYCLE_STAGES.map((stg) => {
          const isSelected = stg.id === activeStageId;
          const count = traceBatches.filter((b) => b.stage === stg.id).length;
          const stuck = traceBatches.filter((b) => b.stage === stg.id && b.isStuck).length;

          return (
            <button
              key={stg.id}
              onClick={() => setSelectedTraceStageId(stg.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span>{stg.shortName}</span>
              <span
                className={`text-[11px] font-mono px-1.5 py-0.5 rounded leading-none ${
                  isSelected ? 'bg-blue-800 text-blue-100' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {count}
              </span>
              {stuck > 0 && (
                <span className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-amber-300' : 'bg-rose-500'}`}></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Stage Hero Banner */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded font-mono ${
                  stage.chain === 'API' ? 'bg-indigo-100 text-indigo-800' : 'bg-cyan-100 text-cyan-800'
                }`}
              >
                {stage.chain === 'API' ? 'API Manufacturing Chain' : 'Finished Drug Product Chain'}
              </span>
              <span className="text-xs text-slate-500 font-mono">Stage {stage.id} of 9</span>
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {stage.name}
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-600 max-w-3xl mt-1 leading-relaxed">
              {stage.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200 shrink-0">
            <div>
              <span className="text-[11px] text-slate-500 uppercase font-bold block">Typical Scale</span>
              <span className="font-mono font-bold text-sm text-slate-900">{stage.typicalScale}</span>
            </div>
            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <span className="text-[11px] text-slate-500 uppercase font-bold block">Target SLA</span>
              <span className="font-mono font-bold text-sm text-slate-900">~{stage.targetDurationDays} days</span>
            </div>
          </div>
        </div>

        {/* Stage Metric Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-500 block text-[11px] uppercase font-bold">Batches in Stage</span>
            <span className="font-mono font-extrabold text-xl text-slate-900">{batchesInStage.length}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-500 block text-[11px] uppercase font-bold">Avg Duration</span>
            <span className="font-mono font-extrabold text-xl text-slate-900">
              {avgDuration} <span className="text-xs font-medium text-slate-500">days</span>
            </span>
          </div>

          <div className="p-3 bg-rose-50/70 rounded-xl border border-rose-200">
            <span className="text-rose-800 block text-[11px] uppercase font-bold">Stuck Items</span>
            <span className="font-mono font-extrabold text-xl text-rose-700">{stuckBatches.length}</span>
          </div>

          <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
            <span className="text-emerald-800 block text-[11px] uppercase font-bold">Released & Active</span>
            <span className="font-mono font-extrabold text-xl text-emerald-800">
              {batchesInStage.filter((b) => b.status === 'Released' || b.status === 'In process').length}
            </span>
          </div>
        </div>
      </div>

      {/* STAGE 2 ROADMAP PLACEHOLDER PANEL */}
      <div className="p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl text-white shadow-md border border-indigo-700/50 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-300 shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-200">
              Detail View Coming in Stage 2 Build
            </h3>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 bg-white/10 rounded text-cyan-100 border border-white/20 whitespace-nowrap">
            Roadmap Extensibility Layer
          </span>
        </div>

        <p className="text-xs text-slate-200 leading-relaxed max-w-4xl">
          In Stage 2, this view will expand into an operational sub-system dashboard displaying:
          real-time <strong>Electronic Batch Record (eBR) step execution</strong> from Emerson MES, live <strong>process analytical technology (PAT)</strong> Raman/NIR sensor feeds, automated <strong>line clearance and cleaning validation</strong> certificates, and equipment maintenance calibration states.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-[11px] font-mono text-cyan-100">
          <div className="p-2.5 bg-white/10 rounded-lg border border-white/10">
            ✓ Unit Operation Step Telemetry
          </div>
          <div className="p-2.5 bg-white/10 rounded-lg border border-white/10">
            ✓ Inline PAT Impurity Spectroscopy
          </div>
          <div className="p-2.5 bg-white/10 rounded-lg border border-white/10">
            ✓ Automated Line Clearance Verification
          </div>
        </div>
      </div>

      {/* Batches in Current Stage Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Batches Currently in Stage {stage.id}: {stage.shortName} ({batchesInStage.length})
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            Click any row to open batch detail
          </span>
        </div>

        {batchesInStage.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Boxes className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-700">No active batches in this stage</p>
            <p className="text-xs text-slate-400">Batches will appear here as upstream lots transition through synthesis.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/80 text-slate-600 uppercase tracking-wider text-[11px] font-mono border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Batch ID</th>
                  <th className="py-3 px-4">Material Name</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">OEB</th>
                  <th className="py-3 px-4 text-center">Days</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batchesInStage.map((batch) => (
                  <tr
                    key={batch.id}
                    onClick={() => setSelectedTraceBatchId(batch.id)}
                    className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                      batch.isStuck ? 'bg-rose-50/40' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-700 whitespace-nowrap">
                      {batch.id}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 min-w-[180px]">
                      {batch.materialName}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                      {batch.project}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs min-w-[160px]">
                      {batch.currentLocation.room}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold whitespace-nowrap ${
                          batch.status === 'Released'
                            ? 'bg-emerald-100 text-emerald-800'
                            : batch.status === 'Quarantine'
                            ? 'bg-amber-100 text-amber-800'
                            : batch.status === 'On hold'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {batch.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold whitespace-nowrap">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[11px] whitespace-nowrap ${
                          batch.oebBand >= 4 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        OEB {batch.oebBand}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-800 whitespace-nowrap">
                      {batch.daysInStage}d
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 whitespace-nowrap">
                      {batch.owner}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">
                        View →
                      </button>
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
