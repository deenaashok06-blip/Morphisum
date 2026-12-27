import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LIFECYCLE_STAGES } from '../../data/traceData';
import { LifecycleStageId, TraceBatchRecord } from '../../types/trace';
import {
  Filter,
  AlertTriangle,
  RotateCcw,
  Boxes,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  ShieldAlert,
} from 'lucide-react';

export const ProjectPipelineBoard: React.FC = () => {
  const {
    traceBatches,
    traceSites,
    traceFilter,
    setTraceFilter,
    setSelectedTraceBatchId,
    setIsTraceSearchOpen,
  } = useApp();

  const projects: Array<{ id: 'LX-204' | 'NB-77' | 'QZ-12'; name: string; phase: string; description: string }> = [
    {
      id: 'LX-204',
      name: 'LX-204 (Oral Small Molecule)',
      phase: 'Commercial Marketed',
      description: 'Marketed 50mg/100mg coated tablets. Full pipeline from starting material synthesis to 3PL depot.',
    },
    {
      id: 'NB-77',
      name: 'NB-77 (Targeted Kinase Inhibitor)',
      phase: 'Phase 3 Clinical',
      description: 'Active in pilot scale-up and commercial API tech transfer & validation campaigns.',
    },
    {
      id: 'QZ-12',
      name: 'QZ-12 (Cytotoxic ADC Warhead)',
      phase: 'Early Development',
      description: 'Route scouting and kilo lab scale-up for upcoming GLP toxicology studies. High-potency OEB 5.',
    },
  ];

  // Apply Filters
  const filteredBatches = traceBatches.filter((b) => {
    if (traceFilter.project && traceFilter.project !== 'All' && b.project !== traceFilter.project) return false;
    if (traceFilter.siteId && traceFilter.siteId !== 'All' && b.currentLocation.siteId !== traceFilter.siteId) return false;
    if (traceFilter.status && traceFilter.status !== 'All' && b.status !== traceFilter.status) return false;
    if (traceFilter.oebBand && traceFilter.oebBand !== 'All' && b.oebBand !== Number(traceFilter.oebBand)) return false;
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

  const getStatusColor = (batch: TraceBatchRecord) => {
    if (batch.isStuck) {
      return 'bg-rose-50 text-rose-900 border-rose-300 ring-1 ring-rose-400/40 hover:bg-rose-100 shadow-2xs';
    }
    switch (batch.status) {
      case 'Released':
        return 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100';
      case 'In process':
        return 'bg-blue-50 text-blue-900 border-blue-300 hover:bg-blue-100';
      case 'Quarantine':
        return 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100';
      case 'On hold':
        return 'bg-rose-50 text-rose-900 border-rose-300 hover:bg-rose-100';
      case 'In transit':
        return 'bg-cyan-50 text-cyan-900 border-cyan-300 hover:bg-cyan-100';
      case 'On stability':
        return 'bg-purple-50 text-purple-900 border-purple-300 hover:bg-purple-100';
      default:
        return 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100';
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
    <div className="p-6 space-y-5 max-w-[1500px] mx-auto animate-in fade-in duration-150">
      {/* Header and Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              Cross-Lifecycle Matrix
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Showing {filteredBatches.length} of {traceBatches.length} Batches
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Project Pipeline Board
          </h1>
          <p className="text-xs text-slate-500">
            Click any batch chip to inspect end-to-end genealogy, QC release data, hold time, and source records.
          </p>
        </div>

        {/* Global Quick Search Button */}
        <button
          onClick={() => setIsTraceSearchOpen(true)}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Search className="w-3.5 h-3.5 text-cyan-400" />
          <span>Ask Where-Is-It (Ctrl+K)</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Filters:</span>
          </div>

          {/* Project Filter */}
          <select
            value={traceFilter.project || 'All'}
            onChange={(e) => setTraceFilter((prev) => ({ ...prev, project: e.target.value as any }))}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-blue-500"
          >
            <option value="All">All Projects</option>
            <option value="LX-204">LX-204 (Commercial)</option>
            <option value="NB-77">NB-77 (Phase 3)</option>
            <option value="QZ-12">QZ-12 (Early Dev)</option>
          </select>

          {/* Site Filter */}
          <select
            value={traceFilter.siteId || 'All'}
            onChange={(e) => setTraceFilter((prev) => ({ ...prev, siteId: e.target.value }))}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-blue-500"
          >
            <option value="All">All Sites</option>
            {traceSites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.city})
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={traceFilter.status || 'All'}
            onChange={(e) => setTraceFilter((prev) => ({ ...prev, status: e.target.value as any }))}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-blue-500"
          >
            <option value="All">All Statuses</option>
            <option value="In process">In Process</option>
            <option value="Quarantine">Quarantine</option>
            <option value="Released">Released</option>
            <option value="On hold">On Hold</option>
            <option value="In transit">In Transit</option>
            <option value="On stability">On Stability</option>
          </select>

          {/* OEB Filter */}
          <select
            value={traceFilter.oebBand || 'All'}
            onChange={(e) => setTraceFilter((prev) => ({ ...prev, oebBand: e.target.value as any }))}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-blue-500"
          >
            <option value="All">All OEB Bands</option>
            <option value="1">OEB 1 (Low)</option>
            <option value="2">OEB 2</option>
            <option value="3">OEB 3 (Moderate)</option>
            <option value="4">OEB 4 (Potent)</option>
            <option value="5">OEB 5 (Cytotoxic)</option>
          </select>

          {/* Stuck Only Toggle Button */}
          <button
            onClick={() => setTraceFilter((prev) => ({ ...prev, isStuckOnly: !prev.isStuckOnly }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              traceFilter.isStuckOnly
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Stuck Only (8)</span>
          </button>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="px-2.5 py-1.5 text-slate-500 hover:text-slate-800 text-xs flex items-center gap-1 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Legend */}
        <div className="hidden lg:flex items-center gap-3 text-[11px] font-mono text-slate-500">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Released
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> In Process
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Quarantine
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Stuck / Hold
          </span>
        </div>
      </div>

      {/* Matrix Board */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1560px]">
          {/* Header Row: 9 Stages */}
          <thead>
            <tr className="bg-slate-100/90 text-slate-700 text-xs font-bold border-b border-slate-200">
              <th className="p-3 w-48 sticky left-0 bg-slate-100 z-10 border-r border-slate-200">
                Project & Scope
              </th>
              {LIFECYCLE_STAGES.map((stg) => (
                <th key={stg.id} className="p-2.5 border-r border-slate-200 min-w-[155px]">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-[11px] font-mono text-slate-500">
                      {stg.chain === 'API' ? 'API' : 'DP'}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      ~{stg.targetDurationDays}d
                    </span>
                  </div>
                  <div className="text-slate-900 font-bold text-xs truncate" title={stg.name}>
                    {stg.shortName}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {projects.map((proj) => {
              const projBatches = filteredBatches.filter((b) => b.project === proj.id);

              return (
                <tr key={proj.id} className="hover:bg-slate-50/50 transition-colors">
                  {/* Sticky Project Info Column */}
                  <td className="p-3.5 sticky left-0 bg-white z-10 border-r border-slate-200 shadow-2xs space-y-1.5 align-top w-48">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-bold text-xs text-slate-900 font-mono">
                        {proj.id}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-1.5 py-0.5 rounded font-mono leading-none ${
                          proj.id === 'LX-204'
                            ? 'bg-emerald-100 text-emerald-800'
                            : proj.id === 'NB-77'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {proj.phase.split(' ')[0]}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 leading-snug">
                      {proj.name}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                      {proj.description}
                    </p>
                    <div className="pt-1 text-[11px] font-mono text-slate-500 flex items-center justify-between gap-1">
                      <span>{projBatches.length} lots</span>
                      {projBatches.some((b) => b.isStuck) && (
                        <span className="text-rose-700 font-bold">
                          {projBatches.filter((b) => b.isStuck).length} stuck
                        </span>
                      )}
                    </div>
                  </td>

                  {/* 9 Stage Cells */}
                  {LIFECYCLE_STAGES.map((stg) => {
                    const cellBatches = projBatches.filter((b) => b.stage === stg.id);

                    return (
                      <td
                        key={stg.id}
                        className="p-2 border-r border-slate-200 align-top bg-slate-50/30 min-w-[155px]"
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
                                  key={batch.id}
                                  onClick={() => setSelectedTraceBatchId(batch.id)}
                                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer block min-w-0 ${getStatusColor(
                                    batch
                                  )} ${isHeroNB ? 'ring-2 ring-rose-500 shadow-xs' : ''}`}
                                >
                                  {/* Chip Header */}
                                  <div className="flex items-center justify-between gap-1.5 mb-1">
                                    <span className="font-mono font-bold text-[11px] truncate">
                                      {batch.id}
                                    </span>
                                    {batch.isStuck ? (
                                      <span
                                        title={batch.stuckInfo?.reason}
                                        className="px-1.5 py-0.5 bg-rose-600 text-white rounded text-[11px] font-mono font-bold shrink-0 leading-none whitespace-nowrap"
                                      >
                                        !{batch.stuckInfo?.daysStuck}d
                                      </span>
                                    ) : (
                                      <span className="text-[11px] font-mono text-slate-500 shrink-0 whitespace-nowrap">
                                        {batch.daysInStage}d
                                      </span>
                                    )}
                                  </div>

                                  {/* Material Name */}
                                  <div className="text-[11px] font-medium leading-snug truncate mb-1.5" title={batch.materialName}>
                                    {batch.materialName}
                                  </div>

                                  {/* Chip Footer: Location & OEB */}
                                  <div className="flex items-center justify-between gap-1.5 text-[11px] font-mono text-slate-600 border-t border-slate-200/60 pt-1">
                                    <span className="truncate min-w-0" title={batch.currentLocation.room}>
                                      {batch.currentLocation.room.split('(')[0].trim()}
                                    </span>
                                    <span
                                      className={`px-1 py-0.5 rounded font-bold shrink-0 leading-none whitespace-nowrap ${
                                        batch.oebBand >= 4 ? 'bg-rose-100 text-rose-800' : 'bg-slate-200/70 text-slate-700'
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
