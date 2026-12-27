import React from 'react';
import { useApp } from '../../context/AppContext';
import { LIFECYCLE_STAGES } from '../../data/traceData';
import { LifecycleStageId } from '../../types/trace';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

interface TracePipelineStripProps {
  onSelectStage?: (stageId: LifecycleStageId) => void;
  selectedStageId?: LifecycleStageId | null;
  compact?: boolean;
}

export const TracePipelineStrip: React.FC<TracePipelineStripProps> = ({
  onSelectStage,
  selectedStageId,
  compact = false,
}) => {
  const { traceBatches, setCurrentScreen, setSelectedTraceStageId } = useApp();

  const handleStageClick = (stageId: LifecycleStageId) => {
    if (onSelectStage) {
      onSelectStage(stageId);
    } else {
      setSelectedTraceStageId(stageId);
      setCurrentScreen('trace_stage_view');
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0"></span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            End-to-End Lifecycle Pipeline (API & Drug Product Chains)
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 font-mono shrink-0">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active ({traceBatches.filter((b) => !b.isStuck).length})
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span> Stuck ({traceBatches.filter((b) => b.isStuck).length})
          </span>
        </div>
      </div>

      {/* Responsive Pipeline Grid — zero text overflow on 1024px–1440px+ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 2xl:grid-cols-9 gap-2.5 pt-1">
        {LIFECYCLE_STAGES.map((stage, idx) => {
          const batchesInStage = traceBatches.filter((b) => b.stage === stage.id);
          const stuckCount = batchesInStage.filter((b) => b.isStuck).length;
          const isSelected = selectedStageId === stage.id;
          const isApiChain = stage.chain === 'API';

          return (
            <div key={stage.id} className="relative group min-w-0">
              <button
                onClick={() => handleStageClick(stage.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer flex flex-col justify-between h-full min-w-0 ${
                  isSelected
                    ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/20 shadow-xs'
                    : stuckCount > 0
                    ? 'bg-rose-50/50 border-rose-300 hover:border-rose-400 hover:bg-rose-50'
                    : 'bg-slate-50/80 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                {/* Chain Badge */}
                <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
                  <span
                    className={`text-[11px] font-bold px-1.5 py-0.5 rounded font-mono whitespace-nowrap leading-none ${
                      isApiChain
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-cyan-100 text-cyan-800'
                    }`}
                  >
                    {isApiChain ? 'API' : 'DP'}
                  </span>

                  {stuckCount > 0 ? (
                    <span
                      title={`${stuckCount} batch(es) stuck in this stage`}
                      className="flex items-center gap-1 text-[11px] font-bold text-rose-800 bg-rose-100 px-1.5 py-0.5 rounded font-mono whitespace-nowrap leading-none"
                    >
                      <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
                      <span>{stuckCount} stuck</span>
                    </span>
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  )}
                </div>

                {/* Stage Name */}
                <div className="text-xs font-bold text-slate-900 leading-snug mb-2.5 group-hover:text-blue-700 transition-colors break-words">
                  {stage.shortName}
                </div>

                {/* Metrics */}
                <div className="mt-auto pt-2 border-t border-slate-200/70 flex items-center justify-between gap-1 text-[11px] font-mono">
                  <span className="text-slate-600 whitespace-nowrap">
                    <strong className="text-slate-900 font-bold">{batchesInStage.length}</strong> lots
                  </span>
                  <span className="text-slate-500 truncate" title={stage.typicalScale}>
                    {stage.typicalScale.split(' ')[0]}
                  </span>
                </div>
              </button>

              {/* Connecting Chevron only on ultra-wide single-row view */}
              {idx < 8 && idx !== 4 && (
                <div className="hidden 2xl:block absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-slate-300">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
              {idx === 4 && (
                <div className="hidden 2xl:block absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-blue-600 font-bold text-xs bg-white px-0.5 rounded shadow-2xs border border-blue-200">
                  ⇄
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
