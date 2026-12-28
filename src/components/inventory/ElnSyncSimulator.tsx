import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SyntheticElnEntry } from '../../types';
import { SourceBadge } from '../common/SourceBadge';
import {
  Boxes,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  Filter,
  FileCode,
  Check,
  X,
  Layers,
} from 'lucide-react';

export const ElnSyncSimulator: React.FC = () => {
  const {
    elnEntries,
    runElnSync,
    resetElnSync,
    isSyncing,
    setCurrentScreen,
    setSelectedChemicalId,
    chemicals,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<'all' | 'deducted' | 'exceptions' | 'pending'>('all');

  // Counts
  const totalCount = elnEntries.length;
  const autoDeductedCount = elnEntries.filter((e) => e.status === 'Auto-Deducted').length;
  const exceptionsCount = elnEntries.filter((e) => e.status === 'In Exception Queue' || e.status === 'Pending' && e.exceptionType).length;
  const pendingCount = elnEntries.filter((e) => e.status === 'Pending' && !e.exceptionType).length;

  const filteredEntries = elnEntries.filter((e) => {
    if (activeFilter === 'deducted') return e.status === 'Auto-Deducted' || e.status === 'Approved';
    if (activeFilter === 'exceptions') return e.status === 'In Exception Queue' || (e.status === 'Pending' && e.exceptionType);
    if (activeFilter === 'pending') return e.status === 'Pending' && !e.exceptionType;
    return true;
  });

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header and Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs font-mono">
            <span className="font-semibold text-[#0b7a72] uppercase tracking-wider">
              Hero Feature
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-500">Biovia ELN Direct Notebook Ingestion</span>
          </div>
          <h1 className="text-xl font-bold text-[#0b2545] flex items-center gap-2.5 tracking-tight">
            <Boxes className="w-5 h-5 text-[#0b7a72]" />
            <span>ELN Sync Simulator (Zero-Entry Pipeline)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Demonstrates real-time consumption parsing from chemists' raw notebook narratives into normalized container deductions.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={resetElnSync}
            disabled={isSyncing}
            className="px-3.5 py-2 text-xs font-medium text-[#0b2545] bg-white border border-slate-200 hover:bg-[#f6f9f9] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span>Reset Demo</span>
          </button>

          <button
            onClick={() => runElnSync()}
            disabled={isSyncing}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#0b7a72] hover:bg-[#09645e] disabled:bg-slate-400 rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Play className={`w-4 h-4 fill-white ${isSyncing ? 'animate-pulse' : ''}`} />
            <span>{isSyncing ? 'Processing Feed...' : 'Run ELN Sync (30 Entries)'}</span>
          </button>
        </div>
      </div>

      {/* Hairline-divided Live Pipeline Statistics Strip */}
      <div className="bg-white rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200 overflow-hidden">
        {/* Total Feed */}
        <div className="p-4">
          <span className="text-xs text-slate-500 font-medium block mb-1">Total ELN Entries</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#0b2545] tabular-nums">{totalCount}</span>
            <span className="text-xs text-slate-400">notebook logs</span>
          </div>
        </div>

        {/* Auto Deducted */}
        <div className="p-4 bg-[#f0f8f7]">
          <span className="text-xs text-[#0b7a72] font-medium block mb-1">Auto-Deducted (&gt;85% Conf.)</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#0b7a72] tabular-nums">{autoDeductedCount}</span>
            <span className="text-xs text-[#0b7a72] font-medium">auto-processed</span>
          </div>
        </div>

        {/* Flagged to Exceptions Queue */}
        <div className="p-4 bg-rose-50/25">
          <span className="text-xs text-rose-700 font-medium block mb-1">Exceptions Flagged</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-rose-700 tabular-nums">{exceptionsCount}</span>
            <span className="text-xs text-rose-700 font-medium">to Coordinator</span>
          </div>
        </div>

        {/* Automation Rate */}
        <div className="p-4">
          <span className="text-xs text-slate-500 font-medium block mb-1">Automation Rate</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#0b2545] tabular-nums">
              {totalCount > 0 ? ((autoDeductedCount / totalCount) * 100).toFixed(0) : '0'}%
            </span>
            <span className="text-xs text-slate-500 font-medium">zero-click</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Queue Shortcut */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeFilter === 'all'
                ? 'bg-[#0b2545] text-white font-semibold'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            All Entries ({totalCount})
          </button>
          <button
            onClick={() => setActiveFilter('deducted')}
            className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeFilter === 'deducted'
                ? 'bg-[#0b2545] text-white font-semibold'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            Auto-Deducted ({autoDeductedCount})
          </button>
          <button
            onClick={() => setActiveFilter('exceptions')}
            className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeFilter === 'exceptions'
                ? 'bg-[#0b2545] text-white font-semibold'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            Exceptions ({exceptionsCount})
          </button>
        </div>

        {exceptionsCount > 0 && (
          <button
            onClick={() => setCurrentScreen('inv_exceptions')}
            className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>Review Exceptions Queue ({exceptionsCount}) →</span>
          </button>
        )}
      </div>

      {/* Live Feed Table of Entries */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Experiment & Chemist</th>
                <th className="py-3 px-4">Raw Notebook Entry</th>
                <th className="py-3 px-4">Normalized Chemical</th>
                <th className="py-3 px-4">Deduction & Unit</th>
                <th className="py-3 px-4">Matched Container</th>
                <th className="py-3 px-4 text-center">Confidence</th>
                <th className="py-3 px-4">Stock Before → After</th>
                <th className="py-3 px-4">Pipeline Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredEntries.map((entry) => {
                const isAutoDeducted = entry.status === 'Auto-Deducted' || entry.status === 'Approved';
                const isException = entry.status === 'In Exception Queue' || (entry.status === 'Pending' && entry.exceptionType);
                const matchedChem = chemicals.find((c) => c.containerId === entry.matchedContainerId);

                return (
                  <tr
                    key={entry.id}
                    className={`transition-colors ${
                      isAutoDeducted
                        ? 'bg-emerald-50/15 hover:bg-emerald-50/30'
                        : isException
                        ? 'bg-rose-50/20 hover:bg-rose-50/35'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    {/* Experiment & Chemist */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900">{entry.experimentId}</div>
                      <div className="text-[11px] text-slate-500">{entry.chemist} · {entry.labName.split(' ')[0]}</div>
                    </td>

                    {/* Raw Text */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="p-2 bg-slate-50 rounded border border-slate-200 font-mono text-[11px] text-slate-800 leading-snug">
                        "{entry.rawText}"
                      </div>
                    </td>

                    {/* Normalized Chemical */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{entry.parsedChemical}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{entry.reason}</div>
                    </td>

                    {/* Deduction & Unit */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900">
                        {entry.convertedQty !== undefined ? entry.convertedQty : entry.extractedQty}{' '}
                        {entry.convertedUnit || entry.extractedUnit}
                      </div>
                      {entry.convertedQty && entry.convertedQty !== entry.extractedQty && (
                        <div className="text-[11px] text-slate-500 font-mono">
                          (from {entry.extractedQty} {entry.extractedUnit})
                        </div>
                      )}
                    </td>

                    {/* Matched Container */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {entry.matchedContainerId ? (
                        <button
                          onClick={() => {
                            if (matchedChem) {
                              setSelectedChemicalId(matchedChem.id);
                            }
                          }}
                          className="font-mono text-xs font-semibold text-[#0b7a72] hover:underline block text-left cursor-pointer"
                        >
                          {entry.matchedContainerId}
                          <span className="text-[11px] text-slate-500 font-sans block">
                            {matchedChem?.location}
                          </span>
                        </button>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Unmatched</span>
                      )}
                    </td>

                    {/* Confidence */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-block font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                          entry.confidence >= 0.85
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {(entry.confidence * 100).toFixed(0)}%
                      </span>
                    </td>

                    {/* Stock Before -> After */}
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-xs">
                      {isAutoDeducted && entry.beforeStock !== undefined && entry.afterStock !== undefined ? (
                        <div className="text-slate-700">
                          <span className="text-slate-400">{entry.beforeStock}</span>
                          <span className="text-slate-400 mx-1">→</span>
                          <span className="font-bold text-emerald-700">{entry.afterStock}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">—</span>
                      )}
                    </td>

                    {/* Pipeline Action */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {isAutoDeducted ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Auto-Deducted
                        </span>
                      ) : isException ? (
                        <button
                          onClick={() => setCurrentScreen('inv_exceptions')}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-800 bg-rose-100/80 hover:bg-rose-200 px-2 py-0.5 rounded transition-colors cursor-pointer"
                        >
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          <span>Flagged: {entry.exceptionType || 'Review'}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Pending Sync
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
