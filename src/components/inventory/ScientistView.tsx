import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SourceBadge } from '../common/SourceBadge';
import {
  Search,
  Sparkles,
  AlertTriangle,
  Clock,
  CheckCircle2,
  MapPin,
  Building2,
  Boxes,
  ArrowRight,
  Info,
} from 'lucide-react';

export const ScientistView: React.FC = () => {
  const { chemicals, elnEntries, setSelectedChemicalId, setCurrentScreen } = useApp();

  const [searchQuery, setSearchQuery] = useState('ACN');

  // Search logic for "Find Chemical Nearby"
  const searchResults = chemicals.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      c.name.toLowerCase().includes(q) ||
      c.casNumber.toLowerCase().includes(q) ||
      c.containerId.toLowerCase().includes(q) ||
      c.synonyms.some((s) => s.toLowerCase().includes(q))
    );
  });

  // Recent entries by Marcus Chen (the default chemist)
  const marcusEntries = elnEntries.filter((e) => e.chemist.includes('Marcus') || e.chemist.includes('Elena'));

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Zero Data Entry Principle Banner */}
      <div className="p-6 bg-[#0b2545] text-white rounded-xl space-y-2">
        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className="uppercase tracking-wider text-[#bfe6e2] font-semibold">
            Chemist Experience · Zero Data Entry
          </span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-300">Just Write Your ELN Normally</span>
        </div>
        <h1 className="text-lg font-bold tracking-tight">
          Welcome, Chemist Workspace (Marcus Chen · Analytical QC Lab 1)
        </h1>
        <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
          You never have to log inventory deductions or scan bottles at the bench. Simply record your reaction steps in your Biovia ELN, and Morphisum handles stock synchronization in the background.
        </p>
      </div>

      {/* Chemist Proactive Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Alert 1: Low stock on your floor */}
        <div className="p-4 bg-amber-50/70 rounded-xl border border-amber-200 text-xs space-y-2">
          <div className="flex items-center gap-2 text-amber-900 font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Low Stock Alert on Your Floor (Floor 1)</span>
          </div>
          <p className="text-amber-900/90 leading-relaxed">
            <strong>Acetonitrile (LC-MS Grade)</strong> is down to <strong>450 mL</strong> in Lab 101 Flammables Cabinet FC-1. A replacement 4 L bottle is on requisition from central stores.
          </p>
          <div className="pt-1 text-[11px] text-amber-800 font-mono">
            Safety threshold: 800 mL · Container: CNT-ACN-101B
          </div>
        </div>

        {/* Alert 2: Impurity standard expiring before next week */}
        <div className="p-4 bg-rose-50/60 rounded-xl border border-rose-200 text-xs space-y-2">
          <div className="flex items-center gap-2 text-rose-900 font-bold">
            <Clock className="w-4 h-4 text-rose-600" />
            <span>Expiry Warning for Planned Testing</span>
          </div>
          <p className="text-rose-900/90 leading-relaxed">
            <strong>Atorvastatin Impurity B (Desfluoro)</strong> in Deep Freezer DF-1 (Floor 3) expires on <strong>2026-11-02 (in 18 days)</strong>. Re-order before starting your stability verification next week.
          </p>
          <div className="pt-1 text-[11px] text-rose-800 font-mono">
            Lot: IMP-ATV-B-03 · 85 mg remaining
          </div>
        </div>
      </div>

      {/* "Find Chemical Nearby" Search Feature */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#0b2545] flex items-center gap-2">
            <Search className="w-5 h-5 text-[#0b7a72]" />
            <span>Find Chemical Nearby</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Search any chemical name, acronym, or synonym (e.g. "ACN", "MeOH", "DCM", "TEA") to locate stock across all 6 labs.
          </p>
        </div>

        {/* Search Bar & Quick Chips */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chemical synonym (e.g. MeOH, ACN, DCM, THF, TEA, Impurity B, buffer)..."
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-[#f6f9f9] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 text-[11px]">Quick Searches:</span>
            {['MeOH', 'ACN', 'DCM', 'THF', 'TEA', 'Impurity B', 'Water', 'Hexane'].map((q) => (
              <button
                key={q}
                onClick={() => setSearchQuery(q)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  searchQuery.toLowerCase() === q.toLowerCase()
                    ? 'bg-[#0b2545] text-white border-[#0b2545] font-semibold'
                    : 'bg-[#f6f9f9] text-slate-700 border-slate-200 hover:bg-[#eaf4f3]'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Search Results Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {searchResults.length === 0 ? (
            <div className="col-span-full p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
              No chemical matching "{searchQuery}" found in the 6 active laboratories.
            </div>
          ) : (
            searchResults.map((chem) => (
              <div
                key={chem.id}
                onClick={() => {
                  setSelectedChemicalId(chem.id);
                }}
                className="p-3.5 bg-[#f6f9f9]/70 hover:bg-white border border-slate-200 hover:border-[#0e8f86] rounded-xl transition-colors text-xs space-y-2 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-xs text-[#0b7a72] block">{chem.containerId}</span>
                    <h4 className="font-bold text-[#0b2545] line-clamp-1">{chem.name}</h4>
                  </div>
                  <span
                    className={`text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                      chem.status === 'In Stock'
                        ? 'text-emerald-700'
                        : chem.status === 'Low Stock'
                        ? 'text-amber-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {chem.status}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-medium text-slate-800">{chem.labName} (Floor {chem.floor})</span>
                </div>
                <div className="text-[11px] text-slate-500 pl-5">
                  Location: {chem.location}
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-slate-500">Available:</span>
                  <strong className="text-slate-900 font-bold">{chem.quantityRemaining} {chem.unit}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chemist's Auto-Processed Entries Stream */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Your Recent ELN Entries (Auto-Synchronized)</span>
          </h3>
          <p className="text-xs text-slate-500">
            Notebook lines you authored that were automatically parsed and deducted without any manual paperwork.
          </p>
        </div>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden text-xs">
          {marcusEntries.slice(0, 5).map((entry) => (
            <div key={entry.id} className="p-3.5 flex items-center justify-between gap-4 hover:bg-slate-50">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-900">{entry.experimentId}</span>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono text-slate-700 font-medium">"{entry.rawText}"</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  Parsed: {entry.parsedChemical} ({entry.extractedQty} {entry.extractedUnit}) · {entry.timestamp}
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Auto-Processed ({(entry.confidence * 100).toFixed(0)}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
