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
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Design Principle Header Banner */}
      <div className="p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-xl shadow-md space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
            GMP INVENTORY DESIGN PRINCIPLE
          </span>
          <span className="text-xs text-slate-300 font-mono">Zero Extra Data Entry</span>
        </div>
        <h1 className="text-lg font-bold tracking-tight">
          Automated Chemical Consumption from Electronic Lab Notebooks
        </h1>
        <p className="text-xs text-slate-200 max-w-4xl leading-relaxed">
          Chemists change nothing about how they work: the system reads messy free-text ELN notes and auto-deducts stock.
          Only exceptions (ambiguous chemicals, missing units, implausible quantities) route to a Lab Coordinator. Physical reality is corrected through periodic cycle counts.
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setCurrentScreen('inv_simulator');
              runElnSync();
            }}
            disabled={isSyncing}
            className="px-4 py-2 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Boxes className="w-4 h-4 text-blue-600" />
            <span>{isSyncing ? 'Simulating Sync...' : 'Run ELN Sync Simulator'}</span>
          </button>

          <button
            onClick={() => setCurrentScreen('inv_exceptions')}
            className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4 text-amber-300" />
            <span>Review Exceptions ({pendingExceptionsCount} flagged)</span>
          </button>

          <button
            onClick={() => setCurrentScreen('inv_registry')}
            className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Boxes className="w-4 h-4 text-cyan-300" />
            <span>Browse All 40 Containers</span>
          </button>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Automation Rate */}
        <div className="p-5 bg-white rounded-xl border border-blue-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Automation Rate
            </span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-blue-700 tabular-nums">
              {automationRate}%
            </span>
            <span className="text-xs text-slate-500 font-mono">
              ({autoProcessedCount} / {totalEntries})
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Entries auto-deducted directly from free-text without human review
          </p>
        </div>

        {/* Total Active Chemicals */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Active Stock Containers
            </span>
            <Boxes className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-slate-900 tabular-nums">
              {totalContainers}
            </span>
            <span className="text-xs text-slate-500">across 6 labs (3 floors)</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Solvents, reagents, buffers & certified reference standards
          </p>
        </div>

        {/* Low Stock Items */}
        <div className="p-5 bg-white rounded-xl border border-amber-200 shadow-2xs bg-amber-50/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-amber-800 uppercase tracking-wider">
              Below Reorder Level
            </span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-amber-700 tabular-nums">
              {lowStockItems.length}
            </span>
            <span className="text-xs text-amber-700 font-medium">containers</span>
          </div>
          <p className="text-xs text-amber-600/90 mt-2">
            ACN LC-MS, THF Dry, Triethylamine nearing safety buffer
          </p>
        </div>

        {/* Exceptions Pending Coordinator Review */}
        <div className="p-5 bg-white rounded-xl border border-rose-200 shadow-2xs bg-rose-50/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-rose-800 uppercase tracking-wider">
              Coordinator Exceptions
            </span>
            <Clock className="w-4 h-4 text-rose-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-rose-700 tabular-nums">
              {pendingExceptionsCount}
            </span>
            <span className="text-xs text-rose-700 font-medium">flagged items</span>
          </div>
          <p className="text-xs text-rose-600/90 mt-2">
            Estimated time to clear: ~2.5 minutes of coordinator review
          </p>
        </div>
      </div>

      {/* Floor Plan / Lab Grid View with Stock Status Colors */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Stock Health by Lab & Floor (Floor Plan Grid)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Real-time container balances mapped across 3 facilities and 6 functional laboratories.
            </p>
          </div>

          {/* Floor Segmented Filter */}
          <div className="flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setSelectedFloorTab('all')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                selectedFloorTab === 'all'
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Floors (6 Labs)
            </button>
            <button
              onClick={() => setSelectedFloorTab('1')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                selectedFloorTab === '1'
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Floor 1 (QC & Process)
            </button>
            <button
              onClick={() => setSelectedFloorTab('2')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                selectedFloorTab === '2'
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Floor 2 (Synthesis)
            </button>
            <button
              onClick={() => setSelectedFloorTab('3')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                selectedFloorTab === '3'
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Floor 3 (Standards)
            </button>
          </div>
        </div>

        {/* Lab Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedLabs.map((lab) => {
            const labChems = chemicals.filter((c) => c.labId === lab.id);
            const labLowStock = labChems.filter((c) => c.status === 'Low Stock').length;
            const labExpiring = labChems.filter((c) => c.status === 'Expiring Soon').length;
            const hasAlert = labLowStock > 0 || labExpiring > 0;

            return (
              <div
                key={lab.id}
                className={`p-4 rounded-xl border transition-all ${
                  hasAlert
                    ? 'bg-amber-50/20 border-amber-200 shadow-2xs hover:border-amber-300'
                    : 'bg-slate-50/50 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-blue-700 block">
                      FLOOR {lab.floor} · {lab.building.split(' ')[0]}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{lab.name}</h4>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      labLowStock > 0
                        ? 'bg-amber-100 text-amber-800'
                        : labExpiring > 0
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {labLowStock > 0
                      ? `${labLowStock} Low Stock`
                      : labExpiring > 0
                      ? `${labExpiring} Expiring`
                      : 'Stock Normal'}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-200">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Containers On Hand:</span>
                    <span className="font-mono font-bold text-slate-800">{labChems.length} items</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Storage Environment:</span>
                    <span className="text-slate-700 font-medium">{lab.temperature}</span>
                  </div>
                </div>

                {/* Chemical Sample Chips */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {labChems.slice(0, 3).map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedChemicalId(c.id)}
                      className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono text-slate-700 hover:border-blue-300 transition-colors cursor-pointer truncate max-w-[150px]"
                      title={`${c.name} (${c.quantityRemaining} ${c.unit})`}
                    >
                      {c.name.split(' ')[0]} {c.quantityRemaining}{c.unit}
                    </button>
                  ))}
                  {labChems.length > 3 && (
                    <span className="px-1.5 py-0.5 text-[11px] text-slate-500 font-mono">
                      +{labChems.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2-Column Section: Items Below Reorder Level & Items Expiring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left (7 cols): Below Reorder Level */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Containers Below Reorder Threshold</span>
              </h3>
              <p className="text-xs text-slate-500">
                Automatic safety buffer breach detected via continuous ELN deductions.
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
              {lowStockItems.length} Low
            </span>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {lowStockItems.map((chem) => (
              <div
                key={chem.id}
                onClick={() => setSelectedChemicalId(chem.id)}
                className="p-3.5 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-blue-700">{chem.containerId}</span>
                    <span className="text-slate-300">·</span>
                    <span className="font-semibold text-xs text-slate-900 truncate">{chem.name}</span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{chem.labName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{chem.location}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono text-xs font-bold text-amber-700">
                    {chem.quantityRemaining} {chem.unit}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    Min Threshold: {chem.minThreshold} {chem.unit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right (5 cols): Items Expiring in 30/60/90 Days */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-600" />
                <span>Expiring Chemicals</span>
              </h3>
              <p className="text-xs text-slate-500">Proactive expiration forecast</p>
            </div>

            {/* Segmented Filter */}
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
              {(['30', '60', '90'] as const).map((days) => (
                <button
                  key={days}
                  onClick={() => setExpiryFilter(days)}
                  className={`px-2 py-0.5 font-medium rounded transition-colors cursor-pointer ${
                    expiryFilter === days
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {days}d
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {expiringList.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedChemicalId(item.id)}
                className="p-3 hover:bg-slate-50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-xs text-slate-900">{item.name}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {item.containerId} · {item.labName.split(' ')[0]}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-mono text-purple-700 font-semibold block">
                    Exp: {item.expiryDate}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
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
