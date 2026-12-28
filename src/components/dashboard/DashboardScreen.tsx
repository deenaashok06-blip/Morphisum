import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SourceBadge } from '../common/SourceBadge';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Zap,
  ArrowRight,
  ShieldAlert,
  Calendar,
  Layers,
  Sparkles,
  FileText,
} from 'lucide-react';

export const DashboardScreen: React.FC = () => {
  const {
    standards,
    sops,
    batches,
    currentRole,
    setCurrentScreen,
    setActiveSimulationSopId,
    setSelectedStandardId,
    qaDecisions,
  } = useApp();

  const [retestWindow, setRetestWindow] = useState<'30' | '60' | '90'>('30');

  // Status counts
  const qualifiedCount = standards.filter((s) => s.status === 'Qualified').length;
  const retestDueCount = standards.filter((s) => s.status === 'Retest Due').length;
  const quarantinedCount = standards.filter((s) => s.status === 'Quarantined').length;
  const expiredCount = standards.filter((s) => s.status === 'Expired').length;

  // Retest due standards
  // Base reference date 2026-10-15:
  // 30 days -> expires before 2026-11-15: RS-0005 (2026-11-05), RS-0002 (2026-11-15)
  // 60 days -> before 2026-12-15: RS-0007 (2026-12-15)
  // 90 days -> before 2027-01-15: RS-0013 (2027-01-10)
  const getRetestStandards = () => {
    switch (retestWindow) {
      case '30':
        return standards.filter((s) => s.id === 'RS-0005' || s.id === 'RS-0002');
      case '60':
        return standards.filter((s) => s.id === 'RS-0005' || s.id === 'RS-0002' || s.id === 'RS-0007');
      case '90':
        return standards.filter(
          (s) => s.id === 'RS-0005' || s.id === 'RS-0002' || s.id === 'RS-0007' || s.id === 'RS-0013'
        );
    }
  };

  const retestList = getRetestStandards();

  const handleSimulate = (sopId: string) => {
    setActiveSimulationSopId(sopId);
    setCurrentScreen('simulator');
  };

  const handleOpenStandard = (stdId: string) => {
    setSelectedStandardId(stdId);
    setCurrentScreen('standards');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1360px] mx-auto">
      {/* Role-tailored Anchor Band */}
      <div className="px-6 py-5 sm:px-8 sm:py-6 rounded-2xl bg-[#0b2545] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="p-2.5 rounded-lg bg-white/10 text-[#bfe6e2] shrink-0 mt-0.5">
            {currentRole === 'QA' ? (
              <ShieldAlert className="w-5 h-5" />
            ) : currentRole === 'Scientist' ? (
              <Clock className="w-5 h-5" />
            ) : currentRole === 'Lab Coordinator' ? (
              <Layers className="w-5 h-5" />
            ) : (
              <FileText className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <div className="text-xs text-[#bfe6e2]">
              Morphisum SOP Variations · {currentRole}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white">
              {currentRole === 'QA'
                ? 'Change Impact Console'
                : currentRole === 'Scientist'
                ? 'Calibration & Standard Health'
                : currentRole === 'Lab Coordinator'
                ? 'Change Control & Standards Impact'
                : 'Cross-System Lineage & Audit'}
            </h1>
            <p className="text-xs sm:text-sm text-[#d9e5f0] max-w-3xl leading-relaxed">
              Morphisum SOP Variations (change control, standards impact): maps primary, working, secondary and impurity reference standards to analytical methods and SOPs, and simulates change impact before approval to show which standards and commercial batches fall in scope, backed by a QA decision audit trail.
            </p>
          </div>
        </div>

        {currentRole === 'QA' && (
          <button
            type="button"
            onClick={() => handleSimulate('SOP-REC-01')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0b7a72] hover:bg-[#0e8f86] rounded-lg transition-colors flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Open SOP-QC-014 impact</span>
          </button>
        )}
      </div>

      {/* Unified Hairline-Divided KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-slate-200/80 pb-6 gap-y-5 lg:gap-y-0 lg:divide-x lg:divide-slate-200/80">
        <div className="lg:pr-6 flex items-start gap-3">
          <span className="p-2 rounded-lg bg-[#eaf4f3] text-[#0b7a72] shrink-0 mt-0.5">
            <CheckCircle2 className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Qualified standards</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono tabular-nums text-[#0b2545]">{qualifiedCount}</span>
              <span className="text-xs text-slate-500 font-mono">/ 14</span>
            </div>
            <p className="text-[11px] text-slate-500">Validated in LIMS for release</p>
          </div>
        </div>

        <div className="lg:px-6 flex items-start gap-3">
          <span className="p-2 rounded-lg bg-amber-50 text-amber-700 shrink-0 mt-0.5">
            <Clock className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-amber-800 font-medium">Retest due</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono tabular-nums text-amber-800">{retestDueCount}</span>
              <span className="text-xs text-slate-500 font-mono">RS-0002</span>
            </div>
            <p className="text-[11px] text-slate-500">Annual re-qualification due</p>
          </div>
        </div>

        <div className="lg:px-6 flex items-start gap-3">
          <span className="p-2 rounded-lg bg-rose-50 text-rose-700 shrink-0 mt-0.5">
            <AlertTriangle className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-rose-700 font-medium">Quarantined</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono tabular-nums text-rose-700">{quarantinedCount}</span>
              <span className="text-xs text-slate-500 font-mono">RS-0005</span>
            </div>
            <p className="text-[11px] text-slate-500">Locked pending stability</p>
          </div>
        </div>

        <div className="lg:pl-6 flex items-start gap-3">
          <span className="p-2 rounded-lg bg-slate-100 text-slate-600 shrink-0 mt-0.5">
            <XCircle className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Expired</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-700">{expiredCount}</span>
              <span className="text-xs text-slate-500 font-mono">RS-0010</span>
            </div>
            <p className="text-[11px] text-slate-500">Replacement lot requisitioned</p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Section: Retest Timeline & Recent QMS Changes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Standards Due for Retest */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#0b2545] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0b7a72]" />
                <span>Standards due for retest</span>
              </h3>
              <p className="text-xs text-slate-500">Re-qualification forecast across all 3 product APIs</p>
            </div>

            {/* Segmented Filter Control */}
            <div className="inline-flex items-center p-1 bg-[#f6f9f9] rounded-lg border border-slate-200/80 text-xs">
              <button
                type="button"
                onClick={() => setRetestWindow('30')}
                className={`px-3 py-1 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  retestWindow === '30'
                    ? 'bg-[#0b2545] text-white'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                30d ({standards.filter((s) => s.id === 'RS-0005' || s.id === 'RS-0002').length})
              </button>
              <button
                type="button"
                onClick={() => setRetestWindow('60')}
                className={`px-3 py-1 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  retestWindow === '60'
                    ? 'bg-[#0b2545] text-white'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                60d ({standards.filter((s) => s.id === 'RS-0005' || s.id === 'RS-0002' || s.id === 'RS-0007').length})
              </button>
              <button
                type="button"
                onClick={() => setRetestWindow('90')}
                className={`px-3 py-1 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  retestWindow === '90'
                    ? 'bg-[#0b2545] text-white'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                90d (4)
              </button>
            </div>
          </div>

          {/* Hairline List of Standards */}
          <div className="divide-y divide-slate-100 border-t border-b border-slate-200/80">
            {retestList.map((std) => (
              <div
                key={std.id}
                onClick={() => handleOpenStandard(std.id)}
                className="py-3.5 px-2 hover:bg-[#f8fbfb] transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-x-2">
                    <span className="font-mono font-bold text-xs text-[#0b7a72]">{std.id}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs font-semibold text-[#0b2545] truncate">{std.name}</span>
                  </div>
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2">
                    <span>{std.product}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">Lot {std.lot}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums font-medium text-slate-700">Purity {std.purity}%</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Retest due</span>
                    <span className="text-xs font-mono tabular-nums font-semibold text-amber-700">{std.retestDate}</span>
                  </div>
                  <SourceBadge system={std.sourceSystem} recordId={std.sourceRecordId} compact />
                </div>
              </div>
            ))}
          </div>

          <div className="text-right">
            <button
              type="button"
              onClick={() => setCurrentScreen('standards')}
              className="text-xs font-semibold text-[#0b7a72] hover:text-[#0b2545] transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View full 14 standards in register</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Column (5 cols): Recent QMS SOP Changes */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0b2545] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0b7a72]" />
                <span>Recent QMS events</span>
              </h3>
              <p className="text-xs text-slate-500">Veeva Vault QualityDocs</p>
            </div>
            <span className="text-[11px] font-mono text-[#0b7a72]">QMS synced</span>
          </div>

          <div className="divide-y divide-slate-100 border-t border-slate-200/80">
            {sops.slice(0, 3).map((sop) => {
              const isHero = sop.code === 'SOP-QC-014';
              return (
                <div key={sop.id} className="py-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#0b2545]">{sop.code}</span>
                        <span className="text-xs font-mono text-[#0b7a72] font-semibold">
                          {sop.previousVersion} → {sop.newVersion}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#0b2545] line-clamp-1 mt-0.5">{sop.title}</p>
                    </div>
                    <SourceBadge system={sop.sourceSystem} recordId={sop.sourceRecordId} compact />
                  </div>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {sop.description}
                  </p>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-slate-400 text-[11px] font-mono tabular-nums">Effective {sop.effectiveDate}</span>
                    <button
                      type="button"
                      onClick={() => handleSimulate(sop.id)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                        isHero
                          ? 'bg-[#0b7a72] text-white hover:bg-[#0e8f86]'
                          : 'bg-[#f6f9f9] border border-slate-200 text-[#0b2545] hover:bg-[#eaf4f3]'
                      }`}
                    >
                      <Zap className="w-3 h-3" />
                      <span>{isHero ? 'Simulate (5 affected)' : 'Simulate impact'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Change Impact Summary Strip */}
      <div className="px-6 py-5 bg-[#f0f8f7] rounded-xl border border-[#bfe6e2] flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-600">
            <span className="font-mono font-semibold text-[#0b7a72]">Open assessment #CR-2026-0891</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">Veeva Vault QualityDocs</span>
          </div>
          <h3 className="text-base font-bold text-[#0b2545]">
            SOP-QC-014 v3 → v4: Reference Standard Mobile Phase pH Buffer &amp; Tailing Factor
          </h3>
          <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
            14 reference standards scanned. 5 working and impurity standards require risk-based evaluation before batch release.
            1 standard currently documented by QA.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSimulate('SOP-REC-01')}
          className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0b2545] hover:bg-[#13355f] rounded-lg transition-colors flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <Zap className="w-4 h-4 text-[#bfe6e2]" />
          <span>Open Change Impact Simulator</span>
        </button>
      </div>
    </div>
  );
};
