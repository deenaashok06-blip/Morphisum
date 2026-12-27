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
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Role-tailored Context Banner */}
      <div className="p-4 rounded-xl border border-blue-200/80 bg-blue-50/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-600 text-white shadow-xs">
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
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {currentRole === 'QA'
                ? 'QA Operations Console · Change Impact Active'
                : currentRole === 'Scientist'
                ? 'Analytical Chemist Console · Calibration & Standard Health'
                : currentRole === 'Lab Coordinator'
                ? 'Lab Coordinator Console · Stock Balances & ELN Parser'
                : 'GMP Auditor Console · Cross-System Lineage & 21 CFR Part 11'}
            </h2>
            <p className="text-xs text-slate-600">
              {currentRole === 'QA'
                ? 'Recent QMS method revisions require standard disposition review before upcoming commercial batch releases.'
                : currentRole === 'Scientist'
                ? 'Two reference standards require annual suitability retesting before next month.'
                : currentRole === 'Lab Coordinator'
                ? 'Acetonitrile LC-MS stock is below minimum operating threshold; 1 ELN extraction pending review.'
                : '100% cryptographic checksum alignment across Biovia ELN, LabWare LIMS, and Veeva Vault records.'}
            </p>
          </div>
        </div>

        {currentRole === 'QA' && (
          <button
            onClick={() => handleSimulate('SOP-REC-01')}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 fill-white" />
            <span>Open SOP-QC-014 Impact</span>
          </button>
        )}
      </div>

      {/* KPI Cards: Standards by Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Qualified */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Qualified Standards</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900">{qualifiedCount}</span>
            <span className="text-xs text-slate-500">/ 14 in register</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Active in LIMS & validated for batch release testing</p>
        </div>

        {/* Retest Due */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Retest Due</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-amber-600">{retestDueCount}</span>
            <span className="text-xs text-slate-500">standard (RS-0002)</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Approaching scheduled annual re-qualification</p>
        </div>

        {/* Quarantined */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Quarantined</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-rose-600">{quarantinedCount}</span>
            <span className="text-xs text-slate-500">standard (RS-0005)</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Locked against batch release; pending stability protocol</p>
        </div>

        {/* Expired */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Expired</span>
            <XCircle className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-600">{expiredCount}</span>
            <span className="text-xs text-slate-500">standard (RS-0010)</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Disposal hold in Lab 102; replacement USP lot requisitioned</p>
        </div>
      </div>

      {/* Main 2-Column Section: Retest Timeline & Recent QMS Changes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (7 cols): Standards Due for Retest */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Standards Due for Retest</span>
              </h3>
              <p className="text-xs text-slate-500">Proactive re-qualification forecast across all 3 product APIs</p>
            </div>

            {/* Segmented Filter Control */}
            <div className="flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
              <button
                onClick={() => setRetestWindow('30')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  retestWindow === '30'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                30 Days ({standards.filter((s) => s.id === 'RS-0005' || s.id === 'RS-0002').length})
              </button>
              <button
                onClick={() => setRetestWindow('60')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  retestWindow === '60'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                60 Days ({standards.filter((s) => s.id === 'RS-0005' || s.id === 'RS-0002' || s.id === 'RS-0007').length})
              </button>
              <button
                onClick={() => setRetestWindow('90')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  retestWindow === '90'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                90 Days (4)
              </button>
            </div>
          </div>

          {/* List of Standards */}
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {retestList.map((std) => (
              <div
                key={std.id}
                onClick={() => handleOpenStandard(std.id)}
                className="p-3.5 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-blue-700">{std.id}</span>
                    <span className="text-slate-300 font-sans">·</span>
                    <span className="text-xs font-semibold text-slate-900 truncate">{std.name}</span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{std.product}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">Lot: {std.lot}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-medium text-slate-700">Purity {std.purity}%</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Retest Due</span>
                    <span className="text-xs font-mono font-semibold text-amber-700">{std.retestDate}</span>
                  </div>
                  <SourceBadge system={std.sourceSystem} recordId={std.sourceRecordId} compact />
                </div>
              </div>
            ))}
          </div>

          <div className="text-right">
            <button
              onClick={() => setCurrentScreen('standards')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View full 14 standards in register</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Column (5 cols): Recent QMS SOP Changes */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Recent QMS Events</span>
              </h3>
              <p className="text-xs text-slate-500">Live feed from Veeva Vault QualityDocs</p>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
              QMS Synced
            </span>
          </div>

          <div className="space-y-3">
            {sops.slice(0, 3).map((sop) => {
              const isHero = sop.code === 'SOP-QC-014';
              return (
                <div
                  key={sop.id}
                  className={`p-3.5 rounded-lg border transition-all ${
                    isHero
                      ? 'bg-blue-50/50 border-blue-200 hover:border-blue-300'
                      : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-900">{sop.code}</span>
                        <span className="text-xs font-mono text-purple-700 font-semibold">
                          {sop.previousVersion} → {sop.newVersion}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-800 line-clamp-1 mt-0.5">{sop.title}</p>
                    </div>
                    <SourceBadge system={sop.sourceSystem} recordId={sop.sourceRecordId} compact />
                  </div>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed mb-3">
                    {sop.description}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                    <span className="text-slate-400 text-[11px]">Effective: {sop.effectiveDate}</span>
                    <button
                      onClick={() => handleSimulate(sop.id)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                        isHero
                          ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-2xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Zap className="w-3 h-3" />
                      <span>{isHero ? 'Simulate change (5 affected)' : 'Simulate impact'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hero Callout Strip: Active Change Impact Assessment Status */}
      <div className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-mono">
              OPEN ASSESSMENT #CR-2026-0891
            </span>
            <span className="text-xs text-slate-400 font-mono">Veeva Vault QualityDocs</span>
          </div>
          <h3 className="text-base font-bold text-white">
            SOP-QC-014 v3 → v4: Reference Standard Mobile Phase pH Buffer & Tailing Factor
          </h3>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            14 reference standards scanned. 5 working and impurity standards require risk-based evaluation before batch release.
            1 standard currently documented by QA.
          </p>
        </div>

        <button
          onClick={() => handleSimulate('SOP-REC-01')}
          className="px-5 py-2.5 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg shadow-sm transition-colors flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Zap className="w-4 h-4 text-blue-600 fill-blue-600" />
          <span>Open Change Impact Simulator</span>
        </button>
      </div>
    </div>
  );
};
