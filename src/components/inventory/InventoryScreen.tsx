import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SourceBadge } from '../common/SourceBadge';
import {
  Boxes,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Send,
  Plus,
  Clock,
  Check,
  X,
  Edit2,
  FileCode,
} from 'lucide-react';

export const InventoryScreen: React.FC = () => {
  const {
    inventory,
    deductInventory,
    elnParsedQueue,
    addElnParsedItem,
    approveElnItem,
    rejectElnItem,
    showToast,
    addAuditLog,
    currentRole,
  } = useApp();

  const [inputText, setInputText] = useState('HPLC grade MeOH 500 mL used in prep');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<number>(1);

  // Preset synthetic ELN notes for quick testing
  const presetElnNotes = [
    { text: 'HPLC grade MeOH 500 mL used in mobile phase preparation for run LC-04', desc: 'High confidence MeOH deduction' },
    { text: 'weighed 250 mg of Impurity B RS-0004 for standard solution', desc: 'Impurity Standard extraction' },
    { text: 'consumed Acetonitrile LC-MS 1.2 L on bench 3', desc: 'High-confidence solvent consumption' },
    { text: 'dissolved 1 vial in unknown aqueous buffer ~50 ml', desc: 'Low-confidence ambiguous entry (Routes to Queue)' },
  ];

  const filteredInventory = inventory.filter((item) => {
    if (selectedFloor === 'all') return true;
    return item.floor === parseInt(selectedFloor);
  });

  const handleSimulateElnSync = async (textToProcess?: string) => {
    const text = textToProcess || inputText;
    if (!text.trim()) return;

    setIsProcessing(true);

    try {
      const response = await fetch('/api/gemini/parse-eln', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const parsed = await response.json();

      const newItemId = `ELN-Q-${Date.now().toString().slice(-4)}`;
      const isHighConfidence = parsed.confidence >= 0.85;

      const queueItem = {
        id: newItemId,
        rawText: text,
        chemical: parsed.chemical || 'Unknown Chemical',
        category: parsed.category || 'Reagent',
        quantity: parsed.quantity || 1,
        unit: parsed.unit || 'unit',
        confidence: parsed.confidence || 0.5,
        reason: parsed.reason || 'Parsed from free-text analytical notebook.',
        requiresReview: !isHighConfidence,
        status: (isHighConfidence ? 'Auto-Deducted' : 'Pending Review') as any,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
        analyst: currentRole === 'Scientist' ? 'Dr. Elena Rostova' : 'Sarah Al-Mansoor',
      };

      addElnParsedItem(queueItem);

      if (isHighConfidence) {
        // Auto-deduct matching inventory item
        const matched = inventory.find(
          (inv) =>
            inv.name.toLowerCase().includes(parsed.chemical.toLowerCase().slice(0, 7)) ||
            parsed.chemical.toLowerCase().includes(inv.name.toLowerCase().slice(0, 7))
        );

        if (matched) {
          // Normalize unit if needed (e.g. 500 mL -> 0.5 L)
          let deductAmount = parsed.quantity;
          if (matched.unit.toLowerCase() === 'l' && parsed.unit.toLowerCase() === 'ml') {
            deductAmount = parsed.quantity / 1000;
          }
          deductInventory(matched.id, deductAmount);

          addAuditLog({
            user: 'Biovia ELN Sync Agent',
            userRole: 'Scientist',
            action: 'INVENTORY_DEDUCTED',
            entityId: matched.id,
            entityType: 'Inventory',
            details: `Auto-deducted ${deductAmount} ${matched.unit} of ${matched.name} from ELN entry "${text}". (Confidence: ${(parsed.confidence * 100).toFixed(0)}%)`,
            sourceSystem: 'ELN',
            sourceRecordRef: newItemId,
          });

          showToast(`Auto-deducted ${deductAmount} ${matched.unit} of ${matched.name}`);
        } else {
          showToast(`Parsed: ${parsed.chemical} (${parsed.quantity} ${parsed.unit}) - No matching inventory item`);
        }
      } else {
        showToast('Low confidence match: Routed to Lab Coordinator Exceptions Queue');
      }
    } catch (err) {
      console.error(err);
      showToast('Error parsing ELN note');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-200">
              PHASE 2 TEASER
            </span>
            <span className="text-xs text-slate-500 font-mono">Biovia ELN Notebook Consumer</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <Boxes className="w-6 h-6 text-blue-600" />
            <span>Reagent Inventory & Free-Text ELN Parser</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time chemical stock across Floor 1 & Floor 2 labs. AI parses free-text notebook logs into structured inventory transactions.
          </p>
        </div>

        {/* Floor Filter */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
          <span className="text-xs font-medium text-slate-500">Floor Location:</span>
          <select
            value={selectedFloor}
            onChange={(e) => setSelectedFloor(e.target.value)}
            className="text-xs font-semibold text-slate-800 bg-transparent border-none focus:outline-none cursor-pointer"
          >
            <option value="all">All Floors (Floor 1 & 2)</option>
            <option value="1">Floor 1 (Lab 101 & 102)</option>
            <option value="2">Floor 2 (Lab 201 & 202)</option>
          </select>
        </div>
      </div>

      {/* Hero Interactive Feature: Simulate ELN Sync */}
      <div className="p-6 bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-xl shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-300" />
              <span>Simulate Biovia ELN Sync (AI-Powered Free-Text Parser)</span>
            </h2>
            <p className="text-xs text-slate-300">
              Parse laboratory notebook narratives into normalized chemicals, quantities, and confidence metrics using Gemini.
            </p>
          </div>
          <span className="text-[11px] font-mono text-purple-200 bg-purple-900/60 border border-purple-400/30 px-2 py-0.5 rounded self-start">
            Zero-Click Pipeline
          </span>
        </div>

        {/* Free-text input form */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type or select a free-text ELN entry..."
            className="flex-1 px-4 py-2.5 text-xs bg-slate-800/90 border border-slate-700 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={() => handleSimulateElnSync()}
            disabled={isProcessing}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            {isProcessing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>{isProcessing ? 'Parsing via Gemini...' : 'Parse & Deduct'}</span>
          </button>
        </div>

        {/* Quick Click Preset Test Entries */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[11px] font-semibold text-slate-300 block">
            Click to test synthetic notebook snippets:
          </span>
          <div className="flex flex-wrap gap-2">
            {presetElnNotes.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInputText(preset.text);
                  handleSimulateElnSync(preset.text);
                }}
                disabled={isProcessing}
                className="text-left px-3 py-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-700/80 border border-slate-700 text-xs transition-colors cursor-pointer group"
              >
                <span className="font-mono text-blue-300 group-hover:text-blue-200">"{preset.text}"</span>
                <span className="text-slate-300 text-[11px] block">{preset.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2-Column Section: Inventory Stock Table & Exceptions Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (7 cols): Reagents Stock per Lab & Floor */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Solvents & Reagents on Hand</h3>
              <p className="text-xs text-slate-500">Live inventory balances across analytical benches</p>
            </div>
            <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded whitespace-nowrap">
              {filteredInventory.length} Active Lots
            </span>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Chemical Name</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3 text-right">Qty on Hand</th>
                  <th className="py-2.5 px-3">Lot & Expiry</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInventory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">CAS: {item.casNumber} · {item.grade}</div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="font-medium text-slate-800 block">{item.labLocation}</span>
                      <span className="text-[11px] text-slate-500 font-mono">Floor {item.floor}</span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <span className="font-mono font-bold text-sm text-slate-900 tabular-nums">
                        {item.qtyOnHand}
                      </span>
                      <span className="text-slate-500 font-mono text-xs ml-1">{item.unit}</span>
                      <span className="text-[11px] text-slate-500 block font-mono">Min: {item.minThreshold} {item.unit}</span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px]">
                      <span className="text-slate-800 block">{item.lotNumber}</span>
                      <span className="text-slate-400">Exp: {item.expiryDate}</span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          item.status === 'In Stock'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'Low Stock'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column (5 cols): Coordinator Exceptions Queue */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Exceptions Queue (Lab Coordinator)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Low-confidence (&lt;85%) or ambiguous ELN parsing entries requiring manual verification.
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
              {elnParsedQueue.filter((q) => q.requiresReview).length} Pending
            </span>
          </div>

          <div className="space-y-3">
            {elnParsedQueue.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
                No entries in exception queue.
              </div>
            ) : (
              elnParsedQueue.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-lg border text-xs space-y-2.5 transition-all ${
                    item.status === 'Approved'
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : item.status === 'Rejected'
                      ? 'bg-slate-100 border-slate-200 opacity-60'
                      : 'bg-amber-50/40 border-amber-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500">{item.timestamp}</span>
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded font-semibold ${
                        item.confidence >= 0.85
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      Confidence: {(item.confidence * 100).toFixed(0)}%
                    </span>
                  </div>

                  <div className="p-2 bg-white rounded border border-slate-200 font-mono text-[11px] text-slate-800">
                    "{item.rawText}"
                  </div>

                  <div className="space-y-1 text-slate-700">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Inferred Chemical:</span>
                      <strong className="text-slate-900">{item.chemical}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Extracted Amount:</span>
                      <span className="font-mono font-bold text-slate-900">
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                    <div className="text-[11px] text-amber-800 italic pt-1">
                      {item.reason}
                    </div>
                  </div>

                  {item.requiresReview && item.status === 'Pending Review' && (
                    <div className="pt-2 border-t border-amber-200/80 flex items-center justify-end gap-2">
                      <button
                        onClick={() => rejectElnItem(item.id)}
                        className="px-2.5 py-1 text-xs text-rose-700 hover:bg-rose-50 rounded border border-rose-200 transition-colors cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => approveElnItem(item.id)}
                        className="px-3 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve & Deduct</span>
                      </button>
                    </div>
                  )}

                  {!item.requiresReview && (
                    <div className="pt-1 text-[11px] font-medium text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Status: {item.status}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
