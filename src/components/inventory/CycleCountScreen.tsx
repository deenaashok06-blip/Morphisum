import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ChemicalInventoryItem, CycleCountRecord } from '../../types';
import { SourceBadge } from '../common/SourceBadge';
import {
  QrCode,
  Scale,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Info,
  Calendar,
  History,
  Check,
} from 'lucide-react';

export const CycleCountScreen: React.FC = () => {
  const { chemicals, cycleCounts, applyCycleCountCorrection, showToast } = useApp();

  const [selectedContainerId, setSelectedContainerId] = useState<string>(
    chemicals[0]?.containerId || 'CNT-MEOH-101A'
  );

  const selectedChem = chemicals.find((c) => c.containerId === selectedContainerId) || chemicals[0];

  const [actualQtyInput, setActualQtyInput] = useState<number>(
    selectedChem ? selectedChem.quantityRemaining - 40 : 1800
  );

  const [selectedReasonCode, setSelectedReasonCode] = useState<CycleCountRecord['reasonCode']>(
    'Evaporation (headspace loss)'
  );
  const [notes, setNotes] = useState<string>('Standard 30-day physical volume reconciliation');

  // When container changes, reset actual input default
  const handleSelectContainer = (containerId: string) => {
    setSelectedContainerId(containerId);
    const chem = chemicals.find((c) => c.containerId === containerId);
    if (chem) {
      setActualQtyInput(chem.quantityRemaining > 50 ? chem.quantityRemaining - 30 : chem.quantityRemaining);
    }
  };

  // Variance calculations
  const systemQty = selectedChem ? selectedChem.quantityRemaining : 0;
  const variance = actualQtyInput - systemQty;
  const variancePercent = systemQty > 0 ? (variance / systemQty) * 100 : 0;

  const handleApplyCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChem) return;

    applyCycleCountCorrection({
      containerId: selectedChem.containerId,
      chemicalName: selectedChem.name,
      labName: selectedChem.labName,
      floor: selectedChem.floor,
      coordinator: 'Priya Sharma (Lead Coordinator)',
      systemEstimatedQty: systemQty,
      actualPhysicalQty: actualQtyInput,
      variance,
      variancePercent,
      unit: selectedChem.unit,
      reasonCode: selectedReasonCode,
      notes,
    });
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Principle Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-xl shadow-md space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
            GMP RECONCILIATION PHILOSOPHY
          </span>
          <span className="text-xs text-slate-300 font-mono">21 CFR Part 11 Physical Verification</span>
        </div>
        <h1 className="text-lg font-bold tracking-tight">
          Physical Cycle Count & Drift Correction
        </h1>
        <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
          <strong>"ELN gives the continuous estimate; counts correct the physical drift."</strong> Chemists never spend time logging every evaporation drip or tare weight: periodic physical counts true up the books in seconds.
        </p>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left (7 cols): QR Scanner & Count Entry Form */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-blue-600" />
              <span>Container Barcode / QR Scan</span>
            </h3>
            <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              Optical Scanner Ready
            </span>
          </div>

          {/* Container Selector & Quick QR preview */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700">Select or Scan Container ID:</label>
            <select
              value={selectedContainerId}
              onChange={(e) => handleSelectContainer(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white cursor-pointer"
            >
              {chemicals.map((c) => (
                <option key={c.id} value={c.containerId}>
                  {c.containerId} — {c.name} ({c.quantityRemaining} {c.unit} in {c.labName.split(' ')[0]})
                </option>
              ))}
            </select>
          </div>

          {/* Selected Chemical Specifications Card */}
          {selectedChem && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] text-blue-700 font-bold block">{selectedChem.containerId}</span>
                  <h4 className="text-sm font-bold text-slate-900">{selectedChem.name}</h4>
                  <p className="text-[11px] text-slate-500">
                    CAS: {selectedChem.casNumber} · Lot: {selectedChem.lot} · Pack Size: {selectedChem.packSize} {selectedChem.unit}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block font-mono">Location</span>
                  <span className="font-medium text-slate-800">{selectedChem.location}</span>
                </div>
              </div>

              {/* System Estimated Quantity Gauge */}
              <div className="p-3 bg-white rounded-lg border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-slate-500 block text-[11px]">System Estimated Remaining (from ELN):</span>
                  <span className="font-mono font-bold text-lg text-blue-700">
                    {selectedChem.quantityRemaining} {selectedChem.unit}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  Last Count: {selectedChem.lastCycleCountDate}
                </span>
              </div>
            </div>
          )}

          {/* Actual Count Entry & Variance Form */}
          <form onSubmit={handleApplyCorrection} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Actual Physical Quantity Measured:
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    value={actualQtyInput}
                    onChange={(e) => setActualQtyInput(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-mono">
                    {selectedChem?.unit}
                  </span>
                </div>
              </div>

              {/* Live Variance Calculation */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Physical Variance (Actual - System):
                </label>
                <div
                  className={`px-3 py-2 text-sm font-mono font-bold rounded-lg border flex items-center justify-between ${
                    variance === 0
                      ? 'bg-slate-50 text-slate-700 border-slate-200'
                      : variance < 0
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-blue-50 text-blue-800 border-blue-200'
                  }`}
                >
                  <span>
                    {variance > 0 ? '+' : ''}
                    {variance} {selectedChem?.unit}
                  </span>
                  <span className="text-xs font-semibold">
                    ({variancePercent > 0 ? '+' : ''}
                    {variancePercent.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>

            {/* Standardized Reason Codes Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Standardized Variance Reason Code:
              </label>
              <select
                value={selectedReasonCode}
                onChange={(e) => setSelectedReasonCode(e.target.value as any)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="Evaporation (headspace loss)">Evaporation (headspace / volatile solvent loss)</option>
                <option value="Spill / Bench loss">Spill / Bench loss during dispensing</option>
                <option value="Shared unlogged stock solution">Shared unlogged stock solution prep</option>
                <option value="Waste / Overfill variance">Waste / Overfill calibration variance</option>
                <option value="Transfer holdup">Transfer holdup (syringe/cannula dead volume)</option>
                <option value="Routine reconciliation">Routine reconciliation (nominal tolerance)</option>
              </select>
            </div>

            {/* Free-text Audit Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cycle Count Notes / Observation:
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document specific calibration or observations..."
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Submit Correction */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-blue-500" />
                Physical stock will be updated; event written to 21 CFR Part 11 audit log.
              </span>

              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Scale className="w-4 h-4" />
                <span>Apply Physical Correction</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right (5 cols): Historical Cycle Counts & Drift Analytics */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-purple-600" />
              <span>Historical Reconciliation Log</span>
            </h3>
            <p className="text-xs text-slate-500">
              Audit trail of previous cycle count calibrations across labs.
            </p>
          </div>

          <div className="space-y-3">
            {cycleCounts.map((count) => (
              <div
                key={count.id}
                className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-blue-700">{count.containerId}</span>
                  <span className="text-slate-500 font-mono text-[11px]">{count.timestamp}</span>
                </div>

                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-600 font-medium truncate max-w-[180px]">
                    {count.chemicalName}
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      count.variance < 0 ? 'text-amber-700' : 'text-slate-800'
                    }`}
                  >
                    Variance: {count.variance > 0 ? '+' : ''}
                    {count.variance} {count.unit} ({count.variancePercent.toFixed(1)}%)
                  </span>
                </div>

                <div className="p-2 bg-white rounded border border-slate-200 text-[11px] text-slate-700">
                  <div className="font-semibold text-slate-900">Reason: {count.reasonCode}</div>
                  <div className="text-slate-500 italic mt-0.5">"{count.notes}"</div>
                </div>

                <div className="text-[11px] text-slate-500 flex items-center justify-between gap-2">
                  <span>Coordinator: {count.coordinator}</span>
                  <span className="text-emerald-700 font-semibold">Correction Applied</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
