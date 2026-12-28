import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { LIFECYCLE_STAGES } from '../../data/traceData';
import { LifecycleStageId } from '../../types/trace';
import {
  FlaskConical,
  Beaker,
  Gauge,
  ArrowLeftRight,
  Factory,
  Pill,
  Package,
  QrCode,
  Truck,
} from 'lucide-react';
import { MORPHISUM_COLORS } from '../landing/MorphisumAnimatedLogo';

interface TracePipelineStripProps {
  onSelectStage?: (stageId: LifecycleStageId) => void;
  selectedStageId?: LifecycleStageId | null;
  compact?: boolean;
}

const STAGE_ICONS: Record<LifecycleStageId, React.ComponentType<{ className?: string }>> = {
  1: FlaskConical,
  2: Beaker,
  3: Gauge,
  4: ArrowLeftRight,
  5: Factory,
  6: Pill,
  7: Package,
  8: QrCode,
  9: Truck,
};

/**
 * Sleek horizontal lifecycle rail connecting all 9 stages with distinct pharma icons
 * and a calm animated flow signal — zero heavy card clutter.
 */
export const TracePipelineStrip: React.FC<TracePipelineStripProps> = ({
  onSelectStage,
  selectedStageId,
}) => {
  const { traceBatches, setCurrentScreen, setSelectedTraceStageId } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const handleStageClick = (stageId: LifecycleStageId) => {
    if (onSelectStage) {
      onSelectStage(stageId);
    } else {
      setSelectedTraceStageId(stageId);
      setCurrentScreen('trace_stage_view');
    }
  };

  const activeCount = traceBatches.filter((b) => !b.isStuck).length;
  const stuckTotal = traceBatches.filter((b) => b.isStuck).length;

  return (
    <section className="py-5 border-b border-slate-200/80 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2
            className="text-sm font-bold tracking-tight"
            style={{ color: MORPHISUM_COLORS.navy }}
          >
            Lifecycle flow
          </h2>
          <span className="text-xs text-slate-500">
            Select any stage to open active lots
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: MORPHISUM_COLORS.teal }}
            />
            {activeCount} active
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1.5 ${
              stuckTotal > 0 ? 'text-rose-700 font-semibold' : ''
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-600" />
            {stuckTotal} stuck
          </span>
        </div>
      </div>

      {/* Scrollable Horizontal Rail (fits cleanly across desktop without stacking boxes) */}
      <div className="overflow-x-auto pb-1">
        <div className="relative min-w-[780px] lg:min-w-0 grid grid-cols-9 gap-2">
          {/* Continuous connecting rail line */}
          <div
            aria-hidden="true"
            className="absolute top-[22px] left-[5.5%] right-[5.5%] h-[2px] bg-slate-200 overflow-hidden rounded-full pointer-events-none"
          >
            {!prefersReducedMotion && (
              <motion.div
                className="h-full w-24 rounded-full"
                style={{
                  background: `linear-gradient(90deg, transparent, ${MORPHISUM_COLORS.teal}, transparent)`,
                }}
                initial={{ x: '-100%' }}
                animate={{ x: '950%' }}
                transition={{
                  duration: 5.8,
                  repeat: Infinity,
                  ease: 'linear',
                  repeatDelay: 0.8,
                }}
              />
            )}
          </div>

          {LIFECYCLE_STAGES.map((stage) => {
            const Icon = STAGE_ICONS[stage.id] || FlaskConical;
            const batchesInStage = traceBatches.filter((b) => b.stage === stage.id);
            const stuckCount = batchesInStage.filter((b) => b.isStuck).length;
            const isSelected = selectedStageId === stage.id;
            const isApiChain = stage.chain === 'API';

            return (
              <button
                type="button"
                key={stage.id}
                onClick={() => handleStageClick(stage.id)}
                className="group relative flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72] rounded-xl py-1 px-1"
              >
                {/* Stage Icon Node */}
                <div
                  className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 border-2 ${
                    isSelected
                      ? 'bg-[#0b2545] border-[#0b2545] text-white scale-105'
                      : stuckCount > 0
                      ? 'bg-white border-rose-500 text-rose-700 group-hover:bg-rose-50'
                      : isApiChain
                      ? 'bg-white border-[#0b2545]/25 text-[#0b2545] group-hover:border-[#0b2545]'
                      : 'bg-white border-[#0e8f86]/45 text-[#0b7a72] group-hover:border-[#0e8f86]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />

                  {/* Stuck count badge only when > 0 */}
                  {stuckCount > 0 && (
                    <span
                      title={`${stuckCount} stuck`}
                      className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-mono tabular-nums font-bold flex items-center justify-center leading-none border-2 border-[#f6f9f9]"
                    >
                      {stuckCount}
                    </span>
                  )}
                </div>

                {/* Label & Count */}
                <span className="mt-2.5 text-xs font-semibold text-[#0b2545] group-hover:text-[#0b7a72] transition-colors leading-tight">
                  {stage.shortName}
                </span>
                <span className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500">
                  {batchesInStage.length} lots
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
