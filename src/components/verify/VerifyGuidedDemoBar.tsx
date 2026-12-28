import React from 'react';
import {
  Play,
  ChevronRight,
  ChevronLeft,
  X,
  CheckCircle2,
} from 'lucide-react';

export interface GuidedDemoStep {
  step: number;
  title: string;
  instruction: string;
  actionLabel: string;
}

export const GUIDED_DEMO_STEPS: GuidedDemoStep[] = [
  {
    step: 1,
    title: 'Search API suppliers in Hyderabad',
    instruction:
      'Filter the Explorer for API Plant suppliers located in Hyderabad, Telangana.',
    actionLabel: 'Apply API + Hyderabad filter',
  },
  {
    step: 2,
    title: 'Filter for approvals expiring soon',
    instruction:
      'Enable the "Approvals Expiring ≤90d" flag to spot upcoming renewals like Deccan SynthLabs’ WHO-GMP certificate.',
    actionLabel: 'Toggle Expiring ≤90d filter',
  },
  {
    step: 3,
    title: 'Open Deccan SynthLabs profile',
    instruction:
      'Inspect the supplier header with mandatory always-visible disclosures and Trace-linked metrics.',
    actionLabel: 'Open SUP-IN-01 profile',
  },
  {
    step: 4,
    title: 'Inspect CAPA chart & Evidence mix',
    instruction:
      'Review Section 4 (CAPA days-to-close vs. 45d target) and Section 7 (Evidence mix, auditor identity & fixed flat fee).',
    actionLabel: 'Jump to CAPA & Evidence',
  },
  {
    step: 5,
    title: 'Compare two API suppliers',
    instruction:
      'Compare Deccan SynthLabs (Hyderabad) side by side with Nandi BioChem Synthesis (Bengaluru) with zero overall score.',
    actionLabel: 'Open side-by-side Compare',
  },
  {
    step: 6,
    title: 'Add one to Watchlist & view alerts',
    instruction:
      'Add Deccan SynthLabs to your Watchlist and inspect live expiring-approval and CAPA alerts.',
    actionLabel: 'Add & Open Watchlist',
  },
];

interface VerifyGuidedDemoBarProps {
  activeStep: number; // 1..6
  onExecuteStep: (step: number) => void;
  onPrev: () => void;
  onClose: () => void;
}

export const VerifyGuidedDemoBar: React.FC<VerifyGuidedDemoBarProps> = ({
  activeStep,
  onExecuteStep,
  onPrev,
  onClose,
}) => {
  const current = GUIDED_DEMO_STEPS[activeStep - 1] || GUIDED_DEMO_STEPS[0];
  const isLast = activeStep === GUIDED_DEMO_STEPS.length;

  return (
    <div className="no-print bg-[#0b2545] text-white border-b border-white/10 px-4 sm:px-6 py-3">
      <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="px-2 py-0.5 rounded bg-[#0e8f86]/25 border border-[#bfe6e2]/40 text-[#bfe6e2] text-[11px] font-bold uppercase tracking-wider shrink-0 inline-flex items-center gap-1 mt-0.5 tabular-nums">
            <Play className="w-3 h-3" />
            Guided demo {activeStep}/{GUIDED_DEMO_STEPS.length}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white">{current.title}</div>
            <p className="text-[11px] text-slate-300 leading-snug">{current.instruction}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={onPrev}
            disabled={activeStep <= 1}
            className="px-2.5 py-1.5 rounded-lg bg-[#13355f] hover:bg-[#1a4375] disabled:opacity-40 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Back
          </button>

          <button
            onClick={() => onExecuteStep(activeStep)}
            className="px-3.5 py-1.5 rounded-lg bg-[#0b7a72] hover:bg-[#09645e] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            {isLast ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            {current.actionLabel}
          </button>

          <button
            onClick={onClose}
            aria-label="Exit guided demo"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-[#13355f] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
