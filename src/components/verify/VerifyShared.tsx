import React from 'react';
import {
  EvidenceLevel,
  ApprovalRecord,
  EvidenceBreakdown,
} from '../../types/verify';
import {
  isExpiringWithin90Days,
  daysUntilDate,
} from '../../data/verifyData';
import {
  ShieldCheck,
  Database,
  FileText,
} from 'lucide-react';

export const EVIDENCE_META: Record<
  EvidenceLevel,
  {
    label: string;
    shortLabel: string;
    barClass: string;
    badgeClass: string;
    dotColor: string;
    hex: string;
    description: string;
  }
> = {
  'third-party-verified': {
    label: 'Third-party verified',
    shortLabel: '3rd-party',
    barClass: 'bg-emerald-600',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotColor: 'bg-emerald-600',
    hex: '#059669',
    description: 'Cross-checked against independent audit or regulatory summary.',
  },
  'system-generated': {
    label: 'System-generated',
    shortLabel: 'System',
    barClass: 'bg-[#0b2545]',
    badgeClass: 'bg-[#eaf4f3] text-[#0b2545] border-[#bfe6e2]',
    dotColor: 'bg-[#0b2545]',
    hex: '#0b2545',
    description: 'Aggregated metadata summary exported from QMS/ERP register.',
  },
  'self-declared': {
    label: 'Self-declared',
    shortLabel: 'Self-decl.',
    barClass: 'bg-amber-500',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotColor: 'bg-amber-500',
    hex: '#f59e0b',
    description: 'Supplied directly by the manufacturer; verify during buyer audit.',
  },
};

export const QualificationDisclaimerBar: React.FC = () => (
  <div className="bg-[#0b2545] text-slate-100 border-t border-white/10 px-4 sm:px-6 py-2.5 text-center">
    <p className="max-w-[1600px] mx-auto text-[11px] sm:text-xs font-medium leading-snug">
      A profile on this platform does not replace a buyer&apos;s own qualification or audit and is not a regulatory approval.
    </p>
  </div>
);

export const EvidenceBadge: React.FC<{
  level: EvidenceLevel;
  lastVerified: string;
  compact?: boolean;
}> = ({ level, lastVerified, compact = false }) => {
  const meta = EVIDENCE_META[level];
  const Icon =
    level === 'third-party-verified'
      ? ShieldCheck
      : level === 'system-generated'
      ? Database
      : FileText;

  return (
    <span
      title={`${meta.label} — ${meta.description} Last verified: ${lastVerified}`}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap ${meta.badgeClass}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
};

export const EvidenceMixBar: React.FC<{
  breakdown: EvidenceBreakdown;
  showLegend?: boolean;
}> = ({ breakdown, showLegend = false }) => {
  const total = Math.max(1, breakdown.total);
  const tpPct = Math.round((breakdown.thirdPartyVerified / total) * 100);
  const sysPct = Math.round((breakdown.systemGenerated / total) * 100);
  const selfPct = Math.max(0, 100 - tpPct - sysPct);

  return (
    <div className="space-y-1.5">
      <div
        className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-100 border border-slate-200/80"
        title={`Third-party verified: ${tpPct}% · System-generated: ${sysPct}% · Self-declared: ${selfPct}%`}
      >
        {tpPct > 0 && (
          <div className="bg-emerald-600 h-full" style={{ width: `${tpPct}%` }} />
        )}
        {sysPct > 0 && (
          <div className="bg-[#0b2545] h-full" style={{ width: `${sysPct}%` }} />
        )}
        {selfPct > 0 && (
          <div className="bg-amber-500 h-full" style={{ width: `${selfPct}%` }} />
        )}
      </div>
      {showLegend ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            3rd-party <strong className="font-mono text-slate-800 tabular-nums">{tpPct}%</strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#0b2545]" />
            System <strong className="font-mono text-slate-800 tabular-nums">{sysPct}%</strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Self-decl. <strong className="font-mono text-slate-800 tabular-nums">{selfPct}%</strong>
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>3rd-party {tpPct}%</span>
          <span>Sys {sysPct}%</span>
          <span>Self {selfPct}%</span>
        </div>
      )}
    </div>
  );
};

export function getApprovalVisualState(approval: ApprovalRecord): {
  label: string;
  classes: string;
  shortName: string;
} {
  const shortMap: Record<string, string> = {
    'USFDA Inspection Status': 'USFDA',
    'EU GMP': 'EU GMP',
    'WHO-GMP': 'WHO-GMP',
    'Revised Schedule M': 'Sched. M',
    'State / CDSCO Licence': 'CDSCO/State',
    'DMF / CEP (API)': 'DMF/CEP',
    'WHO Prequalification (Vaccine)': 'WHO PQ',
  };
  const shortName = shortMap[approval.type] || approval.type;

  if (approval.status === 'Not Applicable') {
    return { label: 'N/A', classes: 'bg-slate-100 text-slate-500 border-slate-200', shortName };
  }
  if (approval.status === 'Expired') {
    return { label: 'Expired', classes: 'bg-rose-50 text-rose-800 border-rose-300', shortName };
  }
  if (approval.status === 'Gap Identified') {
    return { label: 'Gap', classes: 'bg-rose-50 text-rose-800 border-rose-300', shortName };
  }
  if (approval.status === 'Expiring Soon' || isExpiringWithin90Days(approval)) {
    const days = daysUntilDate(approval.validUntil);
    return {
      label: days >= 0 ? `${days}d left` : 'Expiring',
      classes: 'bg-amber-50 text-amber-800 border-amber-300',
      shortName,
    };
  }
  return { label: 'Valid', classes: 'bg-emerald-50 text-emerald-800 border-emerald-200', shortName };
}

export const ApprovalChip: React.FC<{ approval: ApprovalRecord }> = ({ approval }) => {
  const state = getApprovalVisualState(approval);
  const ev = EVIDENCE_META[approval.evidenceLevel];
  return (
    <span
      title={`${approval.type}: ${approval.status} (Valid until ${approval.status === 'Not Applicable' ? 'N/A' : approval.validUntil}) · ${ev.label} · Last verified: ${approval.lastVerified}`}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap ${state.classes}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
          state.label === 'Valid'
            ? 'bg-emerald-600'
            : state.label === 'Expired' || state.label === 'Gap'
            ? 'bg-rose-600'
            : state.label === 'N/A'
            ? 'bg-slate-400'
            : 'bg-amber-500'
        }`}
      />
      <span>{state.shortName}</span>
    </span>
  );
};

export const DeviationSparkline: React.FC<{
  values: number[];
  height?: number;
  width?: number;
}> = ({ values, height = 30, width = 112 }) => {
  if (!values.length) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(1, max - min);
  const padX = 2;
  const padY = 4;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const pts = values.map((v, i) => {
    const x = padX + (i / Math.max(1, values.length - 1)) * innerW;
    const y = padY + innerH - ((v - min) / range) * innerH;
    return { x, y };
  });

  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const lastPt = pts[pts.length - 1];
  const rising = values[values.length - 1] - values[0] >= 3;
  const stroke = rising ? '#e11d48' : '#0b7a72';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible shrink-0"
      aria-label="36-month deviation trend sparkline"
    >
      <path d={d} fill="none" stroke={stroke} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lastPt.x} cy={lastPt.y} r="2.5" fill={stroke} />
    </svg>
  );
};
