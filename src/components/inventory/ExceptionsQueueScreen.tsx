import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SyntheticElnEntry } from '../../types';
import { SourceBadge } from '../common/SourceBadge';
import {
  AlertTriangle,
  CheckCircle2,
  Check,
  X,
  Edit2,
  MessageSquare,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Info,
} from 'lucide-react';

export const ExceptionsQueueScreen: React.FC = () => {
  const {
    elnEntries,
    chemicals,
    approveException,
    correctAndApproveException,
    rejectException,
    askChemistException,
    showToast,
  } = useApp();

  const [activeCorrectionEntry, setActiveCorrectionEntry] = useState<SyntheticElnEntry | null>(null);
  const [correctedQty, setCorrectedQty] = useState<number>(10);
  const [correctedUnit, setCorrectedUnit] = useState<string>('mL');
  const [selectedContainerId, setSelectedContainerId] = useState<string>('');

  const [inquiryEntry, setInquiryEntry] = useState<SyntheticElnEntry | null>(null);
  const [inquiryMemo, setInquiryMemo] = useState<string>('');

  // Flagged items in queue
  const pendingExceptions = elnEntries.filter(
    (e) => e.status === 'In Exception Queue' || (e.status === 'Pending' && e.exceptionType)
  );

  const resolvedExceptions = elnEntries.filter(
    (e) => (e.status === 'Approved' || e.status === 'Rejected') && e.exceptionType
  );

  const openCorrectionModal = (entry: SyntheticElnEntry) => {
    setActiveCorrectionEntry(entry);
    setCorrectedQty(entry.extractedQty === 50 && entry.rawText.includes('50 L') ? 50 : entry.extractedQty || 10);
    setCorrectedUnit(entry.extractedUnit === 'unknown' || entry.extractedUnit === 'unclear' ? 'mL' : entry.extractedUnit || 'mL');
    setSelectedContainerId(entry.matchedContainerId || chemicals[0]?.containerId || '');
  };

  const handleApplyCorrection = () => {
    if (!activeCorrectionEntry || !selectedContainerId) return;
    correctAndApproveException(
      activeCorrectionEntry.id,
      selectedContainerId,
      correctedQty,
      correctedUnit
    );
    setActiveCorrectionEntry(null);
  };

  const openInquiryModal = (entry: SyntheticElnEntry) => {
    setInquiryEntry(entry);
    setInquiryMemo(`Hi ${entry.chemist}, regarding your entry in ${entry.experimentId} ("${entry.rawText}"), could you please confirm the exact chemical name and unit?`);
  };

  const handleSendInquiry = () => {
    if (!inquiryEntry) return;
    askChemistException(inquiryEntry.id, inquiryMemo);
    setInquiryEntry(null);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1 text-xs font-mono">
              <span className="font-semibold text-amber-700 uppercase tracking-wider">
                Coordinator Workspace
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-500">Priya Sharma (Lead Inventory Coordinator)</span>
            </div>
            <h1 className="text-xl font-bold text-[#0b2545] flex items-center gap-2.5 tracking-tight">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <span>Lab Coordinator Exceptions Queue</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Entries requiring human confirmation: ambiguous chemical matches, missing units, or implausible volumes.
            </p>
          </div>

          <div className="text-right shrink-0">
            <span className="text-xs font-mono text-slate-500 block">Queue Clearance Rate</span>
            <span className="text-sm font-bold text-[#0b7a72] tabular-nums">~2.5 mins / week</span>
          </div>
        </div>

        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Zero Chemist Burden:</strong> Instead of forcing chemists to fill out tedious inventory deduction forms for every reaction, 
            the system automatically processes 80%+ of entries. Coordinators resolve the few edge cases with a single click.
          </span>
        </div>
      </div>

      {/* Main Section: Pending Exceptions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span>Flagged Entries Awaiting Review</span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
              {pendingExceptions.length} pending
            </span>
          </h2>

          {pendingExceptions.length === 0 && (
            <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Queue completely cleared!
            </span>
          )}
        </div>

        {pendingExceptions.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">All Exceptions Cleared</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              All free-text ELN consumption entries have been verified, normalized, and deducted from chemical inventory.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {pendingExceptions.map((entry) => (
              <div
                key={entry.id}
                className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-all space-y-4"
              >
                {/* Top Row: Experiment, Chemist, Exception Reason */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-slate-900">{entry.experimentId}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs font-medium text-slate-700">Chemist: {entry.chemist}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs font-mono text-slate-500">{entry.labName} (Floor {entry.floor})</span>
                  </div>

                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200 self-start sm:self-auto">
                    {entry.exceptionType} (Confidence: {(entry.confidence * 100).toFixed(0)}%)
                  </span>
                </div>

                {/* Middle: Messy Text & Analysis */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <span className="text-slate-500 font-semibold block text-[11px] uppercase tracking-wider">
                      Raw Chemist Notebook Narrative:
                    </span>
                    <p className="font-mono text-xs text-slate-900 bg-white p-2 rounded border border-slate-200">
                      "{entry.rawText}"
                    </p>
                    <span className="text-slate-500 text-[11px] block">Logged at {entry.timestamp}</span>
                  </div>

                  <div className="p-3 bg-amber-50/50 rounded-lg border border-amber-200/80 space-y-1.5">
                    <span className="text-amber-900 font-semibold block text-[11px] uppercase tracking-wider">
                      Flag Reason & Suggested Action:
                    </span>
                    <p className="text-amber-950 font-medium">{entry.reason}</p>
                    {entry.suggestedMatch && (
                      <div className="p-1.5 bg-white/80 rounded border border-amber-200 text-[11px] text-amber-900">
                        <strong>Suggested:</strong> {entry.suggestedMatch}
                      </div>
                    )}
                  </div>
                </div>

                {/* Coordinator Actions Toolbar */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-500">
                    Source: Biovia ELN (Read-Only) · Event #{entry.id}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openInquiryModal(entry)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Send instant inquiry to chemist"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                      <span>Ask Chemist</span>
                    </button>

                    <button
                      onClick={() => rejectException(entry.id)}
                      className="px-3 py-1.5 text-xs font-medium text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Reject entry"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>

                    <button
                      onClick={() => openCorrectionModal(entry)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#0b7a72] bg-[#eaf4f3] border border-[#bfe6e2] hover:bg-[#d8eeec] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      title="Adjust quantity, unit, or target container"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Correct & Approve</span>
                    </button>

                    {entry.suggestedMatch && (
                      <button
                        onClick={() => approveException(entry.id)}
                        className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0b7a72] hover:bg-[#09645e] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve Suggested Match</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resolved Exceptions History */}
      {resolvedExceptions.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Recently Cleared Exceptions ({resolvedExceptions.length})
          </h3>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden text-xs">
            {resolvedExceptions.map((r) => (
              <div key={r.id} className="p-3 flex items-center justify-between gap-4 bg-slate-50/50">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{r.experimentId}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-600 italic">"{r.rawText}"</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {r.resolutionNote || 'Resolved by Coordinator'} ({r.resolvedAt || 'Recently'})
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${
                    r.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Correct & Approve Modal */}
      {activeCorrectionEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b2545]/55 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#f6f9f9]">
              <div className="flex items-center gap-2.5">
                <Edit2 className="w-4 h-4 text-[#0b7a72]" />
                <h3 className="text-sm font-bold text-[#0b2545]">Correct & Approve Consumption</h3>
              </div>
              <button
                onClick={() => setActiveCorrectionEntry(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-1">
                <span className="text-slate-500 font-semibold text-[11px]">Original Chemist Note:</span>
                <p className="font-mono text-slate-900">"{activeCorrectionEntry.rawText}"</p>
                <span className="text-[11px] text-slate-500">{activeCorrectionEntry.experimentId} ({activeCorrectionEntry.chemist})</span>
              </div>

              {/* Target Container Selector */}
              <div>
                <label className="block font-medium text-slate-700 mb-1">Target Inventory Container:</label>
                <select
                  value={selectedContainerId}
                  onChange={(e) => setSelectedContainerId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {chemicals.map((c) => (
                    <option key={c.id} value={c.containerId}>
                      {c.containerId} - {c.name} ({c.quantityRemaining} {c.unit} in {c.labName.split(' ')[0]})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity and Unit Adjustment */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Corrected Quantity:</label>
                  <input
                    type="number"
                    step="any"
                    value={correctedQty}
                    onChange={(e) => setCorrectedQty(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Unit:</label>
                  <select
                    value={correctedUnit}
                    onChange={(e) => setCorrectedUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-mono"
                  >
                    <option value="mL">mL</option>
                    <option value="L">L</option>
                    <option value="g">g</option>
                    <option value="mg">mg</option>
                    <option value="kg">kg</option>
                    <option value="vial">vial</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-3.5 bg-slate-50 border-t border-slate-200 text-xs">
              <button
                onClick={() => setActiveCorrectionEntry(null)}
                className="px-3.5 py-1.5 text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyCorrection}
                className="px-4 py-1.5 font-semibold text-white bg-[#0b7a72] hover:bg-[#09645e] rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                Save Correction & Deduct Stock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ask Chemist Modal */}
      {inquiryEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b2545]/55 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#f6f9f9]">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-[#0b7a72]" />
                <h3 className="text-sm font-bold text-[#0b2545]">Inquiry to {inquiryEntry.chemist}</h3>
              </div>
              <button
                onClick={() => setInquiryEntry(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-xs">
              <p className="text-slate-600">
                Send a quick clarification note directly to the author of experiment <strong>{inquiryEntry.experimentId}</strong>:
              </p>
              <textarea
                rows={3}
                value={inquiryMemo}
                onChange={(e) => setInquiryMemo(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
              />
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-3.5 bg-slate-50 border-t border-slate-200 text-xs">
              <button
                onClick={() => setInquiryEntry(null)}
                className="px-3.5 py-1.5 text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSendInquiry}
                className="px-4 py-1.5 font-semibold text-white bg-[#0b7a72] hover:bg-[#09645e] rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                Send Inquiry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
