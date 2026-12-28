import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LAB_LOCATIONS } from '../../data/inventoryData';
import { SourceBadge } from '../common/SourceBadge';
import {
  Boxes,
  Zap,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Building2,
  Sparkles,
} from 'lucide-react';

export const InventoryDashboard: React.FC = () => {
  const {
    chemicals,
    elnEntries,
    setCurrentScreen,
    runElnSync,
    isSyncing,
    setSelectedChemicalId,
  } = useApp();

  const [selectedFloorTab, setSelectedFloorTab] = useState<'all' | '1' | '2' | '3'>('all');
  const [expiryFilter, setExpiryFilter] = useState<'30' | '60' | '90'>('30');

  // Metrics
  const totalContainers = chemicals.length;
  const lowStockItems = chemicals.filter((c) => c.status === 'Low Stock');
  const expiringSoonItems = chemicals.filter((c) => c.status === 'Expiring Soon');
  const autoProcessedCount = elnEntries.filter((e) => e.status === 'Auto-Deducted' || (e.status === 'Pending' && e.confidence >= 0.85 && !e.exceptionType)).length;
  const totalEntries = elnEntries.length;
  const automationRate = totalEntries > 0 ? ((autoProcessedCount / totalEntries) * 100).toFixed(1) : '80.0';
  const pendingExceptionsCount = elnEntries.filter(
    (e) => e.status === 'In Exception Queue' || (e.status === 'Pending' && e.exceptionType)
  ).length;

  // Expiring filter logic
  const getExpiringItems = () => {
    switch (expiryFilter) {
      case '30':
        return chemicals.filter((c) => c.id === 'CHEM-017' || c.id === 'CHEM-037'); // Dioxane (~25d), Impurity B (18d)
      case '60':
        return chemicals.filter((c) => c.id === 'CHEM-014' || c.id === 'CHEM-017' || c.id === 'CHEM-037' || c.id === 'CHEM-039');
      case '90':
        return chemicals.filter(
          (c) =>
            c.id === 'CHEM-004' ||
            c.id === 'CHEM-011' ||
            c.id === 'CHEM-014' ||
            c.id === 'CHEM-017' ||
            c.id === 'CHEM-037' ||
            c.id === 'CHEM-039'
        );
    }
  };

  const expiringList = getExpiringItems();

  // Floor plan labs
  const displayedLabs = LAB_LOCATIONS.filter((lab) => {
    if (selectedFloorTab === 'all') return true;
    return lab.floor === parseInt(selectedFloorTab);
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1360px] mx-auto">
      {/* Anchor Hero Band */}
      <div className="px-6 py-6 sm:px-8 sm:py-7 bg-[#0b2545] text-white rounded-2xl space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#bfe6e2]">
          <span>Morphisum Inventory</span>
          <span aria-hidden="true">·</span>
          <span>Zero extra data entry</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white">
          Automated chemical consumption from electronic lab notebooks
        </h1>
        <p className="text-xs sm:text-sm text-[#d9e5f0] max-w-3xl leading-relaxed">
          Chemists change nothing about how they work: the system reads free-text ELN notes and auto-deducts stock.
          Only exceptions (ambiguous chemicals, missing units, implausible quantities) route to a Lab Coordinator.
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setCurrentScreen('inv_simulator');
              runElnSync();
            }}
            disabled={isSyncing}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0b7a72] hover:bg-[#0e8f86] rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{isSyncing ? 'Simulating sync...' : 'Run ELN Sync Simulator'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentScreen('inv_exceptions')}
            className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/16 border border-white/15 rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
            <span>Review exceptions ({pendingExceptionsCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentScreen('inv_registry')}
            className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/16 border border-white/15 rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Boxes className="w-3.5 h-3.5 text-[#bfe6e2]" />
            <span>Browse all {totalContainers} containers</span>
          </button>
        </div>
      </div>

      {/* Unified Hairline-Divided KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-slate-200/80 pb-6 gap-y-5 lg:gap-y-0 lg:divide-x lg:divide-slate-200/80">
        <div className="lg:pr-6 flex items-start gap-3">
          <span className="p-2 rounded-lg bg-[#eaf4f3] text-[#0b7a72] shrink-0 mt-0.5">
            <TrendingUp className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Automation rate</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-[#0b7a72] tabular-nums">
                {automationRate}%
              </span>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {autoProcessedCount}/{totalEntries}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Auto-deducted from ELN</p>
          </div>
        </div>

        <div className="lg:px-6 flex items-start gap-3">
          <span className="p-2 rounded-lg bg-[#eaf4f3] text-[#0b2545] shrink-0 mt-0.5">
            <Boxes className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Active containers</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-[#0b2545] tabular-nums">
                {totalContainers}
              </span>
              <span className="text-xs text-slate-500">6 labs</span>
            </div>
            <p className="text-[11px] text-slate-500">Solvents, buffers &amp; standards</p>
          </div>
        </div>

        <div className="lg:px-6 flex items-start gap-3">
          <span className="p-2 rounded-lg bg-amber-50 text-amber-700 shrink-0 mt-0.5">
            <AlertTriangle className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-amber-800 font-medium">Below reorder</div>
            <div className="text-2xl font-bold font-mono text-amber-800 tabular-nums">
              {lowStockItems.length}
            </div>
            <p className="text-[11px] text-slate-500 truncate">ACN LC-MS, THF Dry, TEA</p>
          </div>
        </div>

        <div className="lg:pl-6 flex items-start gap-3">
          <span className="p-2 rounded-lg bg-rose-50 text-rose-700 shrink-0 mt-0.5">
            <Clock className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-rose-700 font-medium">Exceptions</div>
            <div className="text-2xl font-bold font-mono text-rose-700 tabular-nums">
              {pendingExceptionsCount}
            </div>
            <p className="text-[11px] text-slate-500">Coordinator review queue</p>
          </div>
        </div>
      </div>

      {/* Floor Plan / Lab Grid View */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0b2545] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0b7a72]" />
              <span>Stock health by lab &amp; floor</span>
            </h3>
            <p className="text-xs text-slate-500">
              Container balances mapped across 3 floors and 6 laboratories.
            </p>
          </div>

          {/* Floor Segmented Filter */}
          <div className="inline-flex flex-wrap items-center p-1 bg-[#f6f9f9] rounded-lg border border-slate-200/80 text-xs">
            <button
              type="button"
              onClick={() => setSelectedFloorTab('all')}
              className={`px-3 py-1 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedFloorTab === 'all'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              All floors
            </button>
            <button
              type="button"
              onClick={() => setSelectedFloorTab('1')}
              className={`px-3 py-1 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedFloorTab === '1'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              Floor 1
            </button>
            <button
              type="button"
              onClick={() => setSelectedFloorTab('2')}
              className={`px-3 py-1 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedFloorTab === '2'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              Floor 2
            </button>
            <button
              type="button"
              onClick={() => setSelectedFloorTab('3')}
              className={`px-3 py-1 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedFloorTab === '3'
                  ? 'bg-[#0b2545] text-white'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              Floor 3
            </button>
          </div>
        </div>

        {/* Clean Lab Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedLabs.map((lab) => {
            const labChems = chemicals.filter((c) => c.labId === lab.id);
            const labLowStock = labChems.filter((c) => c.status === 'Low Stock').length;
            const labExpiring = labChems.filter((c) => c.status === 'Expiring Soon').length;
            const hasAlert = labLowStock > 0 || labExpiring > 0;

            return (
              <div
                key={lab.id}
                className={`p-4 rounded-xl border transition-colors ${
                  hasAlert
                    ? 'bg-amber-50/25 border-amber-200/90'
                    : 'bg-[#f6f9f9]/60 border-slate-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono text-slate-500 block">
                      Floor {lab.floor} · {lab.building.split(' ')[0]}
                    </span>
                    <h4 className="text-sm font-bold text-[#0b2545] truncate">{lab.name}</h4>
                  </div>
                  <span
                    className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                      labLowStock > 0
                        ? 'text-amber-700'
                        : labExpiring > 0
                        ? 'text-rose-700'
                        : 'text-[#0b7a72]'
                    }`}
                  >
                    {labLowStock > 0
                      ? `${labLowStock} low`
                      : labExpiring > 0
                      ? `${labExpiring} expiring`
                      : 'Normal'}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-slate-600 pt-2 border-t border-slate-200/70">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Containers</span>
                    <span className="font-mono tabular-nums font-semibold text-[#0b2545]">{labChems.length} items</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Storage</span>
                    <span className="text-slate-700 font-medium">{lab.temperature}</span>
                  </div>
                </div>

                {/* Chemical Quick Links */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {labChems.slice(0, 3).map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setSelectedChemicalId(c.id)}
                      className="px-2 py-0.5 bg-white border border-slate-200/90 rounded-md text-[11px] font-mono tabular-nums text-slate-700 hover:border-[#0b7a72]/60 hover:text-[#0b7a72] transition-colors cursor-pointer truncate max-w-[150px]"
                      title={`${c.name} (${c.quantityRemaining} ${c.unit})`}
                    >
                      {c.name.split(' ')[0]} {c.quantityRemaining}{c.unit}
                    </button>
                  ))}
                  {labChems.length > 3 && (
                    <span className="px-1 py-0.5 text-[11px] text-slate-500 font-mono tabular-nums">
                      +{labChems.length - 3}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2-Column Section: Below Reorder Level & Expiring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0b2545] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Below reorder threshold</span>
              </h3>
              <p className="text-xs text-slate-500">
                Safety buffer breaches detected from ELN deductions.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-amber-700">
              {lowStockItems.length} low
            </span>
          </div>

          <div className="divide-y divide-slate-100 border-t border-b border-slate-200/80">
            {lowStockItems.map((chem) => (
              <div
                key={chem.id}
                onClick={() => setSelectedChemicalId(chem.id)}
                className="py-3.5 px-2 hover:bg-[#f8fbfb] transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-x-2">
                    <span className="font-mono font-bold text-xs text-[#0b7a72]">{chem.containerId}</span>
                    <span className="text-slate-300">·</span>
                    <span className="font-semibold text-xs text-[#0b2545] truncate">{chem.name}</span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-x-2">
                    <span>{chem.labName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{chem.location}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono tabular-nums text-xs font-bold text-amber-700">
                    {chem.quantityRemaining} {chem.unit}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-400">
                    Min {chem.minThreshold} {chem.unit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0b2545] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0b7a72]" />
                <span>Expiring chemicals</span>
              </h3>
              <p className="text-xs text-slate-500">Expiration forecast</p>
            </div>

            <div className="inline-flex items-center p-0.5 bg-[#f6f9f9] rounded-lg border border-slate-200/80 text-xs">
              {(['30', '60', '90'] as const).map((days) => (
                <button
                  type="button"
                  key={days}
                  onClick={() => setExpiryFilter(days)}
                  className={`px-2.5 py-1 font-semibold rounded-md transition-colors cursor-pointer ${
                    expiryFilter === days
                      ? 'bg-[#0b2545] text-white'
                      : 'text-slate-600 hover:text-[#0b2545]'
                  }`}
                >
                  {days}d
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 border-t border-b border-slate-200/80">
            {expiringList.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedChemicalId(item.id)}
                className="py-3 px-2 hover:bg-[#f8fbfb] transition-colors flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-xs text-[#0b2545] truncate">{item.name}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {item.containerId} · {item.labName.split(' ')[0]}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] font-mono tabular-nums text-[#0b7a72] font-semibold block">
                    Exp {item.expiryDate}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {item.quantityRemaining} {item.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
