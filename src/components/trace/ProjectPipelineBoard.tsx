import React from 'react';
import { useApp } from '../../context/AppContext';
import { LIFECYCLE_STAGES } from '../../data/traceData';
import { TraceBatchRecord } from '../../types/trace';
import {
  Filter,
  AlertTriangle,
  RotateCcw,
  Search,
} from 'lucide-react';
import { MORPHISUM_COLORS } from '../landing/MorphisumAnimatedLogo';

export const ProjectPipelineBoard: React.FC = () => {
  const {
    traceBatches,
    traceSites,
    traceFilter,
    setTraceFilter,
    setSelectedTraceBatchId,
    setIsTraceSearchOpen,
  } = useApp();

  const projects: Array<{
    id: 'LX-204' | 'NB-77' | 'QZ-12';
    name: string;
    phase: string;
    description: string;
  }> = [
    {
      id: 'LX-204',
      name: 'LX-204 (Oral Small Molecule)',
      phase: 'Commercial Marketed',
      description:
        'Marketed 50mg/100mg coated tablets. Full pipeline from starting material synthesis to 3PL depot.',
    },
    {
      id: 'NB-77',
      name: 'NB-77 (Targeted Kinase Inhibitor)',
      phase: 'Phase 3 Clinical',
      description:
        'Active in pilot scale-up and commercial API tech transfer & validation campaigns.',
    },
    {
      id: 'QZ-12',
      name: 'QZ-12 (Cytotoxic ADC Warhead)',
      phase: 'Early Development',
      description:
        'Route scouting and kilo lab scale-up for upcoming GLP toxicology studies. High-potency OEB 5.',
    },
  ];

  // Apply Filters
  const filteredBatches = traceBatches.filter((b) => {
    if (traceFilter.project && traceFilter.project !== 'All' && b.project !== traceFilter.project)
      return false;
    if (
      traceFilter.siteId &&
      traceFilter.siteId !== 'All' &&
      b.currentLocation.siteId !== traceFilter.siteId
    )
      return false;
    if (traceFilter.status && traceFilter.status !== 'All' && b.status !== traceFilter.status)
      return false;
    if (
      traceFilter.oebBand &&
      traceFilter.oebBand !== 'All' &&
      b.oebBand !== Number(traceFilter.oebBand)
    )
      return false;
    if (traceFilter.isStuckOnly && !b.isStuck) return false;
    if (traceFilter.searchKeywords) {
      const q = traceFilter.searchKeywords.toLowerCase();
      const match =
        b.id.toLowerCase().includes(q) ||
        b.materialName.toLowerCase().includes(q) ||
        b.owner.toLowerCase().includes(q) ||
        b.currentLocation.room.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const stuckTotal = traceBatches.filter((b) => b.isStuck).length;

  const getStatusStyle = (batch: TraceBatchRecord) => {
    if (batch.isStuck) {
      return 'bg-rose-50/80 text-rose-950 border-rose-300 hover:bg-rose-50';
    }
    switch (batch.status) {
      case 'Released':
        return 'bg-[#eef7f6] text-[#0b2545] border-[#bfe6e2] hover:border-[#0e8f86]';
      case 'In process':
        return 'bg-white text-[#0b2545] border-slate-200 hover:border-[#0b2545]/40';
      case 'Quarantine':
        return 'bg-amber-50/70 text-amber-950 border-amber-200 hover:border-amber-300';
      case 'On hold':
        return 'bg-rose-50/80 text-rose-950 border-rose-200 hover:border-rose-300';
      case 'In transit':
        return 'bg-[#f4f9f8] text-[#0b2545] border-[#bfe6e2] hover:border-[#0e8f86]';
      case 'On stability':
        return 'bg-slate-50 text-slate-900 border-slate-200 hover:border-slate-300';
      default:
        return 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50';
    }
  };

  const resetFilters = () => {
    setTraceFilter({
      project: 'All',
      stage: 'All',
      status: 'All',
      siteId: 'All',
      oebBand: 'All',
      isStuckOnly: false,
      searchKeywords: '',
    });
  };

  const hasActiveFilters =
    traceFilter.project !== 'All' ||
    traceFilter.siteId !== 'All' ||
    traceFilter.status !== 'All' ||
    traceFilter.oebBand !== 'All' ||
    traceFilter.isStuckOnly ||
    !!traceFilter.searchKeywords;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Morphisum Trace</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Showing {filteredBatches.length} of {traceBatches.length} batches
            </span>
          </div>
          <h1
            className="text-xl sm:text-2xl font-bold tracking-[-0.02em]"
            style={{ color: MORPHISUM_COLORS.navy }}
          >
            Project pipeline board
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Select any batch card to inspect genealogy, QC release status, hold time, and linked source records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsTraceSearchOpen(true)}
          className="px-4 py-2 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
          style={{ backgroundColor: MORPHISUM_COLORS.navy }}
        >
          <Search className="w-3.5 h-3.5 text-[#bfe6e2]" />
          <span>Ask Where-Is-It (Ctrl+K)</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium mr-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Filters</span>
          </span>

          <select
            value={traceFilter.project || 'All'}
            onChange={(e) => setTraceFilter((prev) => ({ ...prev, project: e.target.value as any }))}
            className="px-2.5 py-1.5 bg-[#f6f9f9] border border-slate-200/90 rounded-lg text-xs font-medium text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
          >
            <option value="All">All Projects</option>
            <option value="LX-204">LX-204 (Commercial)</option>
            <option value="NB-77">NB-77 (Phase 3)</option>
            <option value="QZ-12">QZ-12 (Early Dev)</option>
          </select>

          <select
            value={traceFilter.siteId || 'All'}
            onChange={(e) => setTraceFilter((prev) => ({ ...prev, siteId: e.target.value }))}
            className="px-2.5 py-1.5 bg-[#f6f9f9] border border-slate-200/90 rounded-lg text-xs font-medium text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
          >
            <option value="All">All Sites</option>
            {traceSites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.city})
              </option>
            ))}
          </select>

          <select
            value={traceFilter.status || 'All'}
            onChange={(e) => setTraceFilter((prev) => ({ ...prev, status: e.target.value as any }))}
            className="px-2.5 py-1.5 bg-[#f6f9f9] border border-slate-200/90 rounded-lg text-xs font-medium text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
          >
            <option value="All">All Statuses</option>
            <option value="In process">In Process</option>
            <option value="Quarantine">Quarantine</option>
            <option value="Released">Released</option>
            <option value="On hold">On Hold</option>
            <option value="In transit">In Transit</option>
            <option value="On stability">On Stability</option>
          </select>

          <select
            value={traceFilter.oebBand || 'All'}
            onChange={(e) => setTraceFilter((prev) => ({ ...prev, oebBand: e.target.value as any }))}
            className="px-2.5 py-1.5 bg-[#f6f9f9] border border-slate-200/90 rounded-lg text-xs font-medium text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
          >
            <option value="All">All OEB Bands</option>
            <option value="1">OEB 1 (Low)</option>
            <option value="2">OEB 2</option>
            <option value="3">OEB 3 (Moderate)</option>
            <option value="4">OEB 4 (Potent)</option>
            <option value="5">OEB 5 (Cytotoxic)</option>
          </select>

          <button
            type="button"
            onClick={() => setTraceFilter((prev) => ({ ...prev, isStuckOnly: !prev.isStuckOnly }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              traceFilter.isStuckOnly
                ? 'bg-rose-700 text-white'
                : 'bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="tabular-nums">Stuck only ({stuckTotal})</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-2 py-1.5 text-[#0b7a72] hover:text-[#0b2545] text-xs font-medium flex items-center gap-1 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Clean Legend */}
        <div className="hidden xl:flex items-center gap-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#eef7f6] border border-[#0e8f86]" />
            Released
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-white border border-slate-300" />
            In process
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-50 border border-amber-400" />
            Quarantine
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-50 border border-rose-400" />
            Stuck / hold
          </span>
        </div>
      </div>

      {/* Matrix Board */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1540px]">
          <thead>
            <tr className="bg-[#f4f8f8] text-slate-700 text-xs border-b border-slate-200/80">
              <th className="p-3.5 w-52 sticky left-0 bg-[#f4f8f8] z-10 border-r border-slate-200/80 font-semibold text-[#0b2545]">
                Project &amp; scope
              </th>
              {LIFECYCLE_STAGES.map((stg) => (
                <th key={stg.id} className="p-2.5 border-r border-slate-200/70 min-w-[154px]">
                  <div className="flex items-center justify-between gap-1 mb-0.5 text-[11px] font-mono tabular-nums">
                    <span
                      className={
                        stg.chain === 'API' ? 'text-[#0b2545] font-semibold' : 'text-[#0b7a72] font-semibold'
                      }
                    >
                      {stg.chain === 'API' ? 'API' : 'DP'}
                    </span>
                    <span className="text-slate-400">~{stg.targetDurationDays}d</span>
                  </div>
                  <div className="text-[#0b2545] font-semibold text-xs truncate" title={stg.name}>
                    {stg.shortName}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200/80">
            {projects.map((proj) => {
              const projBatches = filteredBatches.filter((b) => b.project === proj.id);

              return (
                <tr key={proj.id}>
                  <td className="p-4 sticky left-0 bg-white z-10 border-r border-slate-200/80 space-y-1.5 align-top w-52">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className="font-bold text-sm font-mono"
                        style={{ color: MORPHISUM_COLORS.navy }}
                      >
                        {proj.id}
                      </span>
                      <span className="text-[11px] font-medium text-[#0b7a72]">
                        {proj.phase.split(' ')[0]}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 leading-snug">
                      {proj.name}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {proj.description}
                    </p>
                    <div className="pt-1.5 text-[11px] font-mono tabular-nums text-slate-500 flex items-center gap-1.5">
                      <span>{projBatches.length} lots</span>
                      {projBatches.some((b) => b.isStuck) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-rose-700 font-semibold">
                            {projBatches.filter((b) => b.isStuck).length} stuck
                          </span>
                        </>
                      )}
                    </div>
                  </td>

                  {LIFECYCLE_STAGES.map((stg) => {
                    const cellBatches = projBatches.filter((b) => b.stage === stg.id);

                    return (
                      <td
                        key={stg.id}
                        className="p-2 border-r border-slate-200/60 align-top bg-[#f9fbfb] min-w-[154px]"
                      >
                        {cellBatches.length === 0 ? (
                          <div className="h-16 flex items-center justify-center text-xs text-slate-300 font-mono">
                            —
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {cellBatches.map((batch) => {
                              const isHeroNB = batch.id === 'NB-API-3102';

                              return (
                                <button
                                  type="button"
                                  key={batch.id}
                                  onClick={() => setSelectedTraceBatchId(batch.id)}
                                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer block min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72] ${getStatusStyle(
                                    batch
                                  )} ${isHeroNB ? 'ring-1 ring-rose-500/70' : ''}`}
                                >
                                  <div className="flex items-center justify-between gap-1.5 mb-1">
                                    <span className="font-mono font-semibold text-[11px] truncate">
                                      {batch.id}
                                    </span>
                                    {batch.isStuck ? (
                                      <span
                                        title={batch.stuckInfo?.reason}
                                        className="text-[11px] font-mono tabular-nums font-bold text-rose-700 shrink-0 whitespace-nowrap"
                                      >
                                        !{batch.stuckInfo?.daysStuck}d
                                      </span>
                                    ) : (
                                      <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0 whitespace-nowrap">
                                        {batch.daysInStage}d
                                      </span>
                                    )}
                                  </div>

                                  <div
                                    className="text-[11px] font-medium leading-snug truncate mb-1.5 text-slate-800"
                                    title={batch.materialName}
                                  >
                                    {batch.materialName}
                                  </div>

                                  <div className="flex items-center justify-between gap-1.5 text-[11px] font-mono tabular-nums text-slate-500 border-t border-slate-200/60 pt-1">
                                    <span className="truncate min-w-0" title={batch.currentLocation.room}>
                                      {batch.currentLocation.room.split('(')[0].trim()}
                                    </span>
                                    <span
                                      className={`font-semibold shrink-0 whitespace-nowrap ${
                                        batch.oebBand >= 4 ? 'text-rose-700' : 'text-slate-600'
                                      }`}
                                    >
                                      OEB {batch.oebBand}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
