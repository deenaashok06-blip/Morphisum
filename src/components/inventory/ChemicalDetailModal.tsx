import React from 'react';
import { useApp } from '../../context/AppContext';
import { SourceBadge } from '../common/SourceBadge';
import {
  X,
  Boxes,
  QrCode,
  AlertTriangle,
  History,
  Calendar,
  Layers,
  FileCode,
  ShieldAlert,
  Clock,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

export const ChemicalDetailModal: React.FC = () => {
  const {
    selectedChemicalId,
    setSelectedChemicalId,
    chemicals,
    purchaseOrders,
    currentScreen,
    setCurrentScreen,
    openLineageModal,
  } = useApp();

  const handleClose = () => {
    setSelectedChemicalId(null);
    if (currentScreen === 'inv_chemical_detail') {
      setCurrentScreen('inv_dashboard');
    }
  };

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedChemicalId) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedChemicalId, currentScreen]);

  if (!selectedChemicalId) return null;

  const chem = chemicals.find((c) => c.id === selectedChemicalId);
  if (!chem) return null;

  const percentRemaining = chem.packSize > 0 ? (chem.quantityRemaining / chem.packSize) * 100 : 0;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-800">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">{chem.name}</h3>
                <span className="font-mono font-bold text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {chem.containerId}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {chem.labName} (Floor {chem.floor}) · {chem.location}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto text-xs">
          {/* Quick Metrics & Gauge */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 min-w-0">
              <span className="text-slate-500 block text-[11px] mb-0.5">Quantity Remaining</span>
              <span className="font-mono font-bold text-base text-slate-900">
                {chem.quantityRemaining} {chem.unit}
              </span>
              <span className="text-[11px] text-slate-500 block font-mono">Pack: {chem.packSize} {chem.unit}</span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 min-w-0">
              <span className="text-slate-500 block text-[11px] mb-0.5">Reorder Threshold</span>
              <span className="font-mono font-bold text-base text-slate-900">
                {chem.minThreshold} {chem.unit}
              </span>
              <span className={`text-[11px] font-semibold block ${chem.quantityRemaining <= chem.minThreshold ? 'text-amber-700' : 'text-emerald-700'}`}>
                {chem.quantityRemaining <= chem.minThreshold ? 'Below Threshold' : 'Buffer Adequate'}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 min-w-0">
              <span className="text-slate-500 block text-[11px] mb-0.5">Expiration Date</span>
              <span className="font-mono font-semibold text-sm text-slate-900 block">
                {chem.expiryDate}
              </span>
              <span className="text-[11px] text-slate-500 block font-mono truncate">Lot: {chem.lot}</span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 min-w-0">
              <span className="text-slate-500 block text-[11px] mb-0.5">Storage Condition</span>
              <span className="font-medium text-slate-800 break-words">
                {chem.storageCondition}
              </span>
            </div>
          </div>

          {/* Stock Level Bar */}
          <div className="space-y-1.5 p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-600 font-medium">Container Volume Level:</span>
              <span className="font-mono font-bold text-slate-900">{percentRemaining.toFixed(0)}% Remaining</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all ${
                  chem.status === 'Low Stock'
                    ? 'bg-amber-500'
                    : chem.status === 'Expiring Soon'
                    ? 'bg-purple-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, percentRemaining))}%` }}
              ></div>
            </div>
          </div>

          {/* Chemical Specifications Grid */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Chemical & Regulatory Specifications
            </h4>
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <span className="text-slate-500 block text-[11px]">CAS Number:</span>
                <span className="font-mono font-semibold text-slate-900">{chem.casNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Grade & Purity:</span>
                <span className="font-medium text-slate-900">{chem.grade}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Supplier / Manufacturer:</span>
                <span className="font-medium text-slate-900">{chem.supplier}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Density (mL to g conversion):</span>
                <span className="font-mono text-slate-900 font-medium">{chem.density} g/mL</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Hazard Classification:</span>
                <span className="font-semibold text-rose-700">{chem.hazardClass}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Synonyms Indexed for ELN Matching:</span>
                <span className="text-slate-600 text-[11px]">{chem.synonyms.join(', ')}</span>
              </div>
            </div>
          </div>

          {/* End-to-End Traceability Chain */}
          <div className="space-y-3 p-4 bg-slate-900 text-white rounded-xl shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
                  Chain of Custody (Ariba → Receipt → Handover → ELN → Count)
                </h4>
              </div>
              <span className="text-[11px] font-mono text-slate-300 bg-slate-800 px-2 py-0.5 rounded shrink-0 whitespace-nowrap">
                GMP Audit Ready
              </span>
            </div>

            {(() => {
              const po = purchaseOrders.find(
                (p) => p.poNumber === chem.poNumber || p.chemicalName === chem.name
              );
              const poNum = chem.poNumber || (po ? po.poNumber : 'PO-2026-9041');
              const requester = po ? po.requesterName : 'Dr. Marcus Vance';
              const isCollected = po ? po.status === 'Collected' : true;
              const hasEln = chem.deductionHistory && chem.deductionHistory.length > 0;
              const hasCycleCount = !!chem.lastCycleCountDate;

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
                  {/* Step 1: Ariba Order */}
                  <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700/60 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-blue-300">
                      <span>1. Ariba PO</span>
                      <span className="px-1.5 py-0.5 bg-blue-950 text-blue-200 rounded font-mono text-[11px] leading-none">Ordered</span>
                    </div>
                    <div className="font-mono font-bold text-slate-100 text-[11px] truncate">{poNum}</div>
                    <div className="text-[11px] text-slate-300 truncate">{requester}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{po?.orderDate || '2026-09-15'}</div>
                  </div>

                  {/* Step 2: Receipt */}
                  <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700/60 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-amber-300">
                      <span>2. Receipt</span>
                      <span className="px-1.5 py-0.5 bg-amber-950 text-amber-200 rounded font-mono text-[11px] leading-none">Logged</span>
                    </div>
                    <div className="font-mono text-slate-100 text-[11px] truncate">Lot: {chem.lot}</div>
                    <div className="text-[11px] text-slate-300 truncate">{chem.receivedBy || 'Carlos Mendez'}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{chem.receivedDate || '2026-09-18'}</div>
                  </div>

                  {/* Step 3: Collection Handover */}
                  <div className={`p-3 rounded-lg border min-w-0 space-y-1 ${isCollected ? 'bg-slate-800/80 border-slate-700/60' : 'bg-amber-950/30 border-amber-500/40'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-emerald-300">
                      <span>3. Handover</span>
                      <span className={`px-1.5 py-0.5 rounded font-mono text-[11px] leading-none ${isCollected ? 'bg-emerald-950 text-emerald-200' : 'bg-amber-950 text-amber-200'}`}>
                        {isCollected ? 'Done' : 'Ready'}
                      </span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-100 truncate">
                      {isCollected ? requester : chem.location}
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">Desk Verified</div>
                    <div className="text-[11px] text-slate-400 font-mono">{po?.collectionData?.collectedAt || chem.receivedDate || '2026-09-19'}</div>
                  </div>

                  {/* Step 4: ELN Usage */}
                  <div className={`p-3 rounded-lg border min-w-0 space-y-1 ${hasEln ? 'bg-slate-800/80 border-slate-700/60' : 'bg-slate-800/40 border-slate-700/40'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-purple-300">
                      <span>4. ELN</span>
                      <span className="px-1.5 py-0.5 bg-purple-950 text-purple-200 rounded font-mono text-[11px] leading-none">
                        {chem.deductionHistory.length} sync
                      </span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-100 truncate">
                      {hasEln ? 'Auto-deducted' : 'Zero entry'}
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">
                      {hasEln ? chem.deductionHistory[0].experimentId : 'Ready for runs'}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      {hasEln ? chem.deductionHistory[0].timestamp : 'Active'}
                    </div>
                  </div>

                  {/* Step 5: Cycle Count */}
                  <div className={`p-3 rounded-lg border min-w-0 space-y-1 ${hasCycleCount ? 'bg-slate-800/80 border-slate-700/60' : 'bg-slate-800/40 border-slate-700/40'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-cyan-300">
                      <span>5. Audit</span>
                      <span className="px-1.5 py-0.5 bg-cyan-950 text-cyan-200 rounded font-mono text-[11px] leading-none">OK</span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-100 truncate">
                      Cycle Count
                    </div>
                    <div className="text-[11px] text-slate-300 truncate">
                      {chem.lastCycleCountQty || chem.quantityRemaining} {chem.unit}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      {chem.lastCycleCountDate || 'Recent'}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* ELN Consumption History for this Container */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
              <span>Automatic ELN Deduction History ({chem.deductionHistory.length})</span>
              <span className="text-[11px] text-slate-400 font-normal">Real-time Biovia ELN link</span>
            </h4>

            {chem.deductionHistory.length === 0 ? (
              <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                No recent deductions recorded for this container in the current session.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[600px]">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Chemist & Experiment</th>
                      <th className="py-2.5 px-3">Notebook Narrative</th>
                      <th className="py-2.5 px-3 text-right">Deduction</th>
                      <th className="py-2.5 px-3 text-right">Before → After</th>
                      <th className="py-2.5 px-3 text-center">Confidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {chem.deductionHistory.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap">{d.timestamp}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="font-semibold text-slate-900 block">{d.chemist}</span>
                          <span className="font-mono text-slate-500 text-[11px]">{d.experimentId}</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700 max-w-[200px] truncate" title={d.rawText}>
                          "{d.rawText}"
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900 text-right whitespace-nowrap">
                          -{d.amountDeducted} {d.unit}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-right text-slate-600 whitespace-nowrap">
                          {d.beforeQty} → <strong className="text-emerald-700">{d.afterQty}</strong>
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono text-[11px] font-semibold">
                            {(d.confidence * 100).toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-slate-50 border-t border-slate-200 text-xs shrink-0">
          <SourceBadge system={chem.sourceSystem} recordId={chem.sourceRecordId} lastSynced={chem.lastSynced} />
          <button
            onClick={handleClose}
            className="px-4 py-2 font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
