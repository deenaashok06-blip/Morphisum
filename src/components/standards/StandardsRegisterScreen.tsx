import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ReferenceStandard, StandardType, StandardStatus } from '../../types';
import { SourceBadge } from '../common/SourceBadge';
import {
  Search,
  Filter,
  X,
  FlaskConical,
  GitBranch,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Layers,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

export const StandardsRegisterScreen: React.FC = () => {
  const { standards, batches, selectedStandardId, setSelectedStandardId, setCurrentScreen, setActiveSimulationSopId } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const selectedStandard = standards.find((s) => s.id === selectedStandardId) || null;

  // Filtered standards
  const filteredStandards = standards.filter((s) => {
    const matchesSearch =
      s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.casNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.lot.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesProduct = selectedProduct === 'all' || s.product === selectedProduct;
    const matchesType = selectedType === 'all' || s.type === selectedType;
    const matchesStatus = selectedStatus === 'all' || s.status === selectedStatus;

    return matchesSearch && matchesProduct && matchesType && matchesStatus;
  });

  const getStatusBadge = (status: StandardStatus) => {
    switch (status) {
      case 'Qualified':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Qualified
          </span>
        );
      case 'Retest Due':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Retest Due
          </span>
        );
      case 'Quarantined':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            Quarantined
          </span>
        );
      case 'Expired':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <XCircle className="w-3.5 h-3.5 text-slate-400" />
            Expired
          </span>
        );
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0b2545] flex items-center gap-2.5 tracking-tight">
            <FlaskConical className="w-5 h-5 text-[#0b7a72]" />
            <span>Reference Standards Register</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Complete lifecycle, compendial traceability, and cross-system linkage across Biovia ELN, LIMS, and Veeva Vault.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-600 tabular-nums whitespace-nowrap shrink-0">
          Showing <strong className="text-[#0b2545]">{filteredStandards.length}</strong> of <strong className="text-[#0b2545]">{standards.length}</strong> Standards
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ID, name, CAS, lot..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white"
            />
          </div>

          {/* Product Filter */}
          <div>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white cursor-pointer"
            >
              <option value="all">All Products (3 APIs)</option>
              <option value="Atorvastatin Calcium">Atorvastatin Calcium API</option>
              <option value="Metformin HCl">Metformin HCl API</option>
              <option value="Rosuvastatin Calcium">Rosuvastatin Calcium API</option>
            </select>
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white cursor-pointer"
            >
              <option value="all">All Types (Primary / Working / Impurity)</option>
              <option value="Primary Standard">Primary Standards</option>
              <option value="Working Standard">Working / Secondary Standards</option>
              <option value="Impurity Standard">Impurity Standards</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white cursor-pointer"
            >
              <option value="all">All Statuses (Qualified, Retest, Quarantined)</option>
              <option value="Qualified">Qualified</option>
              <option value="Retest Due">Retest Due</option>
              <option value="Quarantined">Quarantined</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Standard ID</th>
                <th className="py-3 px-4">Standard Name & Product</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">CAS Number</th>
                <th className="py-3 px-4">Lot Number</th>
                <th className="py-3 px-4 text-right">Purity %</th>
                <th className="py-3 px-4">Retest Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Source System</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredStandards.map((std) => (
                <tr
                  key={std.id}
                  onClick={() => setSelectedStandardId(std.id)}
                  className={`hover:bg-[#f6f9f9] transition-colors cursor-pointer ${
                    selectedStandardId === std.id ? 'bg-[#f0f8f7]' : ''
                  }`}
                >
                  <td className="py-3 px-4 font-mono font-bold text-[#0b7a72] whitespace-nowrap tabular-nums">
                    {std.id}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0b2545] max-w-xs truncate">{std.name}</div>
                    <div className="text-[11px] text-slate-500">{std.product}</div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="text-slate-700">{std.type}</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                    {std.casNumber}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-800 whitespace-nowrap tabular-nums">
                    {std.lot}
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-[#0b2545] text-right whitespace-nowrap tabular-nums">
                    {std.purity.toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                    {std.retestDate}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {getStatusBadge(std.status)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <SourceBadge system={std.sourceSystem} recordId={std.sourceRecordId} lastSynced={std.lastSynced} compact />
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedStandardId(std.id);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold text-[#0b7a72] hover:text-[#0b2545] hover:bg-[#eaf4f3] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Lifecycle →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Standard Detail Modal / Drawer */}
      {selectedStandard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b2545]/55 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#f6f9f9] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-[#eaf4f3] text-[#0b7a72] shrink-0">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-[#0b2545]">{selectedStandard.name}</h3>
                    <span className="font-mono font-semibold text-xs text-[#0b7a72] tabular-nums">
                      · {selectedStandard.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Product: {selectedStandard.product} · CAS: {selectedStandard.casNumber} · Lot: {selectedStandard.lot}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStandardId(null)}
                className="p-1.5 text-slate-400 hover:text-[#0b2545] rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 space-y-6 overflow-y-auto">
              {/* Hairline-divided Quick Specs Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-[#f6f9f9]/60 text-xs overflow-hidden">
                <div className="p-3.5">
                  <span className="text-slate-500 block mb-0.5">Assay Purity</span>
                  <span className="font-mono font-bold text-base text-[#0b2545] tabular-nums">
                    {selectedStandard.purity.toFixed(2)}%
                  </span>
                </div>
                <div className="p-3.5">
                  <span className="text-slate-500 block mb-0.5">Qty Remaining</span>
                  <span className="font-mono font-bold text-base text-[#0b2545] tabular-nums">
                    {selectedStandard.qtyRemaining}
                  </span>
                </div>
                <div className="p-3.5">
                  <span className="text-slate-500 block mb-0.5">Retest Date</span>
                  <span className="font-mono font-semibold text-sm text-amber-700 tabular-nums">
                    {selectedStandard.retestDate}
                  </span>
                </div>
                <div className="p-3.5">
                  <span className="text-slate-500 block mb-0.5">Current Status</span>
                  <div className="mt-1">{getStatusBadge(selectedStandard.status)}</div>
                </div>
              </div>

              {/* Full Lifecycle & Traceability Chain (Primary -> Secondary -> In-use) */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#0b2545] uppercase tracking-wider flex items-center gap-1.5">
                  <GitBranch className="w-4 h-4 text-[#0b7a72]" />
                  <span>Full Lifecycle & Traceability Chain</span>
                </h4>
                <div className="p-4 bg-[#f0f8f7] rounded-xl border border-[#bfe6e2] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                    <div>
                      <span className="text-slate-500 font-mono block text-[11px]">Level 1: Primary Compendial Standard</span>
                      <strong className="text-[#0b2545]">{selectedStandard.parentPrimaryStandard}</strong>
                    </div>
                    <span className="text-[#0b7a72] text-xs font-mono font-semibold">Traceability: 100% Verified</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
                    <ArrowRight className="w-4 h-4 text-[#0b7a72] shrink-0" />
                    <span className="text-slate-600">Standardized via 6-replicate chromatographic assay (RSD &lt; 0.5%)</span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2 pt-2 border-t border-[#bfe6e2]">
                    <div>
                      <span className="text-slate-500 font-mono block text-[11px]">Level 2: In-House Working Standard</span>
                      <strong className="text-[#0b2545]">{selectedStandard.id} (Lot: {selectedStandard.lot})</strong>
                    </div>
                    <span className="text-emerald-700 font-medium">Storage: {selectedStandard.storageCondition}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
                    <ArrowRight className="w-4 h-4 text-[#0b7a72] shrink-0" />
                    <span className="text-slate-600">Aliquoted under dry inert nitrogen into amber borosilicate vials</span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2 pt-2 border-t border-[#bfe6e2]">
                    <div>
                      <span className="text-slate-500 font-mono block text-[11px]">Level 3: In-Use Working Aliquots</span>
                      <span className="text-[#0b2545] font-mono">Active in Lab 101 Desiccator Cabinet C-4 (Daily Batch Release)</span>
                    </div>
                    <span className="font-mono text-slate-600 tabular-nums">{selectedStandard.qtyRemaining} remaining</span>
                  </div>
                </div>
              </div>

              {/* Qualification History */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Qualification & Analytical Verification History
                </h4>
                <div className="border border-slate-200 rounded-lg overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[620px]">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Event Type</th>
                        <th className="py-2.5 px-3">Assay Purity</th>
                        <th className="py-2.5 px-3">Karl Fischer</th>
                        <th className="py-2.5 px-3">Analyst</th>
                        <th className="py-2.5 px-3">Instrument</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedStandard.qualificationHistory.map((q) => (
                        <tr key={q.id}>
                          <td className="py-2 px-3 font-mono">{q.date}</td>
                          <td className="py-2 px-3 font-medium text-slate-900">{q.eventType}</td>
                          <td className="py-2 px-3 font-mono font-bold text-slate-900 tabular-nums">
                            {q.purityResult.toFixed(2)}%
                          </td>
                          <td className="py-2 px-3 font-mono text-slate-600 tabular-nums">
                            {q.karlFischerWater ? `${q.karlFischerWater.toFixed(2)}%` : 'N/A'}
                          </td>
                          <td className="py-2 px-3 text-slate-700">{q.analyst}</td>
                          <td className="py-2 px-3 text-slate-600 text-[11px] truncate max-w-[140px]" title={q.instrument}>
                            {q.instrument}
                          </td>
                          <td className="py-2 px-3">
                            <span className="text-emerald-700 font-semibold">{q.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Linked Method & SOP Versions */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Linked Analytical Methods & SOP Versions
                </h4>
                <div className="space-y-2">
                  {selectedStandard.linkedMethodVersions.map((m, idx) => (
                    <div key={idx} className="p-3 bg-[#f6f9f9] rounded-lg border border-slate-200 flex items-center justify-between text-xs gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap font-mono">
                          <span className="font-bold text-[#0b7a72]">{m.methodId}</span>
                          <span className="text-slate-600">{m.version}</span>
                          <span className="text-slate-300">·</span>
                          <span className="font-bold text-[#0b2545]">{m.sopId}</span>
                          <span className="text-slate-600">{m.sopVersion}</span>
                        </div>
                        <p className="text-slate-600">{m.methodName}</p>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedStandardId(null);
                          setActiveSimulationSopId('SOP-REC-01');
                          setCurrentScreen('simulator');
                        }}
                        className="px-2.5 py-1 text-xs font-semibold text-[#0b7a72] hover:text-[#0b2545] hover:bg-[#eaf4f3] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Simulate Impact →
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Batches Released using this Standard */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#0b2545] uppercase tracking-wider">
                  Batches Tested & Released with this Standard ({selectedStandard.batchesUsedIn.length})
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {selectedStandard.batchesUsedIn.map((batchNum) => {
                    const batchInfo = batches.find((b) => b.batchNumber === batchNum);
                    return (
                      <div key={batchNum} className="p-2.5 bg-[#f6f9f9] rounded border border-slate-200 text-xs">
                        <span className="font-mono font-bold text-[#0b2545] block">{batchNum}</span>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                          <span>Status:</span>
                          <span className={`font-semibold ${
                            batchInfo?.releaseStatus === 'Released' ? 'text-emerald-700' : 'text-amber-700'
                          }`}>
                            {batchInfo?.releaseStatus || 'Released'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-3.5 bg-[#f6f9f9] border-t border-slate-200 text-xs shrink-0">
              <SourceBadge
                system={selectedStandard.sourceSystem}
                recordId={selectedStandard.sourceRecordId}
                lastSynced={selectedStandard.lastSynced}
              />
              <button
                onClick={() => setSelectedStandardId(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0b2545] hover:bg-[#13355f] rounded-lg transition-colors cursor-pointer"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
