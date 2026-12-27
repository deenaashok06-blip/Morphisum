import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { TraceBatchRecord } from '../../types/trace';
import {
  Search,
  X,
  Sparkles,
  MapPin,
  Clock,
  AlertTriangle,
  ArrowRight,
  Boxes,
  ShieldAlert,
  CheckCircle2,
  Filter,
} from 'lucide-react';

export const WhereIsItSearchModal: React.FC = () => {
  const {
    traceBatches,
    isTraceSearchOpen,
    setIsTraceSearchOpen,
    setSelectedTraceBatchId,
    addTraceAuditEntry,
  } = useApp();

  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiInterpretation, setAiInterpretation] = useState<{
    explanation?: string;
    isAiGenerated?: boolean;
    filters?: any;
  } | null>(null);
  const [searchResults, setSearchResults] = useState<TraceBatchRecord[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);

  // Suggested Demo Queries
  const suggestedQueries = [
    'where is the final API for NB-77?',
    'where is LX-204 drug product for market X?',
    'what is stuck in quarantine?',
    'which batches have high potency OEB 5?',
    'batches with hold time nearly exceeded',
  ];

  // Hotkey listener (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsTraceSearchOpen(true);
      } else if (e.key === 'Escape' && isTraceSearchOpen) {
        setIsTraceSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTraceSearchOpen, setIsTraceSearchOpen]);

  useEffect(() => {
    if (isTraceSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      if (!query.trim()) {
        setSearchResults(traceBatches.filter((b) => b.isStuck).slice(0, 8));
        setAiInterpretation(null);
      }
    }
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [isTraceSearchOpen, traceBatches]);

  // Deterministic client-side intent & token matcher
  const runClientMatch = (q: string): { matches: TraceBatchRecord[]; explanation: string } => {
    const lower = q.toLowerCase();
    const isHoldQuery =
      lower.includes('hold time') ||
      lower.includes('hold-time') ||
      lower.includes('nearly exceeded') ||
      lower.includes('hold limit') ||
      lower.includes('hold expiration');
    const isMarketX = lower.includes('market x');
    const isQuarantine = lower.includes('quarantine');
    const isStuckQuery = lower.includes('stuck') || lower.includes('bottleneck') || lower.includes('blocked') || lower.includes('delay');
    const isOeb5 = /oeb\s*5/.test(lower) || lower.includes('high potency') || lower.includes('cytotoxic');
    const oebMatch = lower.match(/oeb\s*([1-5])/);
    const targetOeb = oebMatch ? parseInt(oebMatch[1], 10) : isOeb5 ? 5 : null;
    const project = lower.includes('lx-204') || lower.includes('lx204')
      ? 'LX-204'
      : lower.includes('nb-77') || lower.includes('nb77')
      ? 'NB-77'
      : lower.includes('qz-12') || lower.includes('qz12')
      ? 'QZ-12'
      : null;

    let matches = traceBatches.filter((b) => {
      if (project && b.project !== project) return false;
      if (isHoldQuery) {
        const hasHoldAlert =
          (typeof b.holdTimeLimitDays === 'number' && b.daysInStage / b.holdTimeLimitDays >= 0.75) ||
          (b.stuckInfo?.reason || '').toLowerCase().includes('hold');
        if (!hasHoldAlert) return false;
      }
      if (isQuarantine && b.status !== 'Quarantine') return false;
      if (isStuckQuery && !b.isStuck) return false;
      if (targetOeb !== null && b.oebBand !== targetOeb) return false;
      if (isMarketX && !(b.marketDestination || '').toLowerCase().includes('market x')) return false;
      if (lower.includes('final api') && b.materialType !== 'final_api') return false;
      if (lower.includes('drug product') && b.materialType !== 'drug_product') return false;
      return true;
    });

    const hasStructuredIntent = Boolean(
      project || isHoldQuery || isMarketX || isQuarantine || isStuckQuery || targetOeb !== null || lower.includes('final api') || lower.includes('drug product')
    );

    if (!hasStructuredIntent || matches.length === 0) {
      const stopWords = new Set(['where', 'is', 'the', 'for', 'what', 'which', 'are', 'with', 'in', 'of', 'to', 'and', 'a', 'an', 'batches', 'have', 'show', 'me', 'find']);
      const tokens = lower.split(/[^a-z0-9-]+/).filter((t) => t.length >= 2 && !stopWords.has(t));
      matches = traceBatches.filter((b) => {
        const haystack = [
          b.id,
          b.materialName,
          b.materialType.replace('_', ' '),
          b.project,
          b.status,
          `stage ${b.stage}`,
          `oeb ${b.oebBand}`,
          b.currentLocation.siteName,
          b.currentLocation.building,
          b.currentLocation.room,
          b.owner,
          b.marketDestination || '',
          b.hazardNote || '',
          b.stuckInfo?.reason || '',
          b.stuckInfo?.nextAction || '',
        ]
          .join(' ')
          .toLowerCase();
        return tokens.length > 0 ? tokens.every((t) => haystack.includes(t)) : haystack.includes(lower);
      });
    }

    const explanationParts = [
      project && `Project ${project}`,
      lower.includes('final api') && 'Final API',
      lower.includes('drug product') && 'Drug Product',
      isMarketX && 'Market X',
      isQuarantine && 'Quarantine',
      isStuckQuery && 'Stuck Only',
      isHoldQuery && 'Hold Time ≥ 75%',
      targetOeb !== null && `OEB ${targetOeb}`,
    ].filter(Boolean);

    return {
      matches,
      explanation: explanationParts.length > 0
        ? `Showing matches for: ${explanationParts.join(' • ')}`
        : `Keyword match for "${q}" across IDs, materials, rooms, and owners.`,
    };
  };

  const executeSearch = async (searchQuery: string) => {
    const q = searchQuery.trim();
    const currentReqId = ++requestIdRef.current;

    if (!q) {
      setIsLoading(false);
      setSearchResults(traceBatches.filter((b) => b.isStuck).slice(0, 8));
      setAiInterpretation(null);
      return;
    }

    // Show immediate deterministic results so the UI feels instant & never blank
    const localResult = runClientMatch(q);
    setSearchResults(localResult.matches);
    setAiInterpretation({
      explanation: localResult.explanation,
      isAiGenerated: false,
    });
    setIsLoading(true);
    addTraceAuditEntry('SEARCH', `Where-Is-It search: "${q}"`, undefined, 'SEARCH-CTRL-K');

    try {
      const res = await fetch('/api/gemini/trace-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });

      if (currentReqId !== requestIdRef.current) return;

      if (res.ok) {
        const data = await res.json();
        const isHoldAlert = Boolean(
          data.holdTimeAlert ||
            q.toLowerCase().includes('hold time') ||
            q.toLowerCase().includes('nearly exceeded')
        );
        const siteFilter = data.siteId || data.site;
        const statusFilter = isHoldAlert && data.status === 'On hold' ? undefined : data.status;

        const apiMatches = traceBatches.filter((b) => {
          if (data.project && b.project !== data.project) return false;
          if (data.stage && b.stage !== data.stage) return false;
          if (statusFilter && b.status !== statusFilter) return false;
          if (data.isStuck && !b.isStuck) return false;
          if (data.oebBand && b.oebBand !== data.oebBand) return false;
          if (data.materialType && b.materialType !== data.materialType) return false;
          if (siteFilter && b.currentLocation.siteId !== siteFilter) return false;
          if (isHoldAlert) {
            const hasHoldAlert =
              (typeof b.holdTimeLimitDays === 'number' && b.daysInStage / b.holdTimeLimitDays >= 0.75) ||
              (b.stuckInfo?.reason || '').toLowerCase().includes('hold');
            if (!hasHoldAlert) return false;
          }
          if (q.toLowerCase().includes('market x') && !(b.marketDestination || '').toLowerCase().includes('market x')) {
            return false;
          }
          return true;
        });

        // Only replace local matches when API returned relevant rows (prevents over-restrictive 0-result screens)
        if (apiMatches.length > 0) {
          setSearchResults(apiMatches);
          setAiInterpretation({
            explanation: data.explanation || localResult.explanation,
            isAiGenerated: Boolean(data.isAiGenerated),
            filters: data,
          });
        }
      }
    } catch {
      // Keep deterministic local results silently on transient network error
    } finally {
      if (currentReqId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  const handleTyping = (value: string) => {
    setQuery(value);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    if (!value.trim()) {
      executeSearch('');
      return;
    }
    debounceTimerRef.current = setTimeout(() => {
      executeSearch(value);
    }, 220);
  };

  if (!isTraceSearchOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsTraceSearchOpen(false);
      }}
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-4 pt-12 sm:pt-20 bg-slate-900/60 backdrop-blur-xs"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[84vh]">
        {/* Search Bar Header */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
            executeSearch(query);
          }}
          className="p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50/80 flex items-center gap-2.5 sm:gap-3"
        >
          <Search className="w-5 h-5 text-blue-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleTyping(e.target.value)}
            placeholder="Ask where any batch is... (e.g. 'where is the final API for NB-77?')"
            className="flex-1 min-w-0 bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
                executeSearch('');
              }}
              aria-label="Clear search"
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsTraceSearchOpen(false)}
            className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-200/70 rounded-md cursor-pointer shrink-0"
          >
            ESC
          </button>
        </form>

        {/* Suggested Queries — wraps cleanly so every prompt is readable without clipping */}
        <div className="px-4 py-2.5 bg-slate-100/70 border-b border-slate-200 flex flex-wrap items-center gap-1.5 text-xs shrink-0">
          <span className="text-slate-500 font-bold uppercase text-[11px] shrink-0 flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Try:
          </span>
          {suggestedQueries.map((sq, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
                setQuery(sq);
                executeSearch(sq);
              }}
              className={`px-2.5 py-1 border rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                query === sq
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 border-slate-200 text-slate-700'
              }`}
            >
              {sq}
            </button>
          ))}
        </div>

        {/* AI Interpretation Banner */}
        {aiInterpretation && (
          <div className="px-4 py-2 bg-blue-50/80 border-b border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${isLoading ? 'bg-amber-500' : 'bg-blue-600'}`}></span>
              <span className="font-medium break-words">{aiInterpretation.explanation}</span>
            </div>
            {aiInterpretation.isAiGenerated && (
              <span className="text-[11px] font-mono font-semibold bg-blue-200/70 text-blue-900 px-2 py-0.5 rounded shrink-0">
                AI Parsed
              </span>
            )}
          </div>
        )}

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-2.5">
          {!query.trim() && (
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1 pb-1">
              Stuck & Attention Batches (Quick Access)
            </div>
          )}

          {searchResults.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Boxes className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No matching batches found</p>
              <p className="text-xs text-slate-500">Try a Batch ID (e.g. NB-API-3102), project (LX-204, NB-77, QZ-12), or click one of the prompts above.</p>
            </div>
          ) : (
            searchResults.map((batch) => (
              <div
                key={batch.id}
                onClick={() => {
                  setSelectedTraceBatchId(batch.id);
                  setIsTraceSearchOpen(false);
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                  batch.isStuck
                    ? 'bg-rose-50/60 border-rose-200 hover:border-rose-400'
                    : 'bg-white border-slate-200 hover:border-blue-400'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="font-mono font-bold text-sm text-blue-700 shrink-0">
                      {batch.id}
                    </span>
                    <span className="font-bold text-xs text-slate-900 break-words">
                      {batch.materialName}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold shrink-0">
                      {batch.project}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded whitespace-nowrap ${
                        batch.status === 'Released'
                          ? 'bg-emerald-100 text-emerald-800'
                          : batch.status === 'Quarantine'
                          ? 'bg-amber-100 text-amber-800'
                          : batch.status === 'On hold'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {batch.status}
                    </span>
                    <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold whitespace-nowrap">
                      OEB {batch.oebBand}
                    </span>
                  </div>
                </div>

                {/* Location & Status Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600 bg-white/85 p-2.5 rounded-lg border border-slate-200/70">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate font-medium text-slate-800" title={`${batch.currentLocation.siteName} → ${batch.currentLocation.room}`}>
                      {batch.currentLocation.siteName.split(' ')[0]} → {batch.currentLocation.room}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 min-w-0">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      Stage {batch.stage} • {batch.daysInStage}d elapsed
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-slate-400 shrink-0">Owner:</span>
                    <span className="font-semibold text-slate-800 truncate">{batch.owner}</span>
                  </div>
                </div>

                {/* Stuck Banner Callout if Applicable */}
                {batch.isStuck && (
                  <div className="mt-2.5 p-2.5 bg-rose-100/80 rounded-lg text-rose-900 text-xs flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-2 border border-rose-200">
                    <div className="flex items-start gap-2 min-w-0">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <strong className="font-bold">Stuck ({batch.stuckInfo?.daysStuck}d):</strong>{' '}
                        <span className="break-words">{batch.stuckInfo?.reason}</span>
                        <span className="block text-[11px] text-rose-800 mt-0.5 break-words">
                          Action: {batch.stuckInfo?.nextAction}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-rose-700 flex items-center shrink-0 whitespace-nowrap">
                      Inspect <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </span>
                  </div>
                )}

                {batch.marketDestination && (
                  <div className="mt-2 text-[11px] font-mono text-cyan-800 bg-cyan-50 px-2.5 py-1.5 rounded-lg border border-cyan-200 flex flex-wrap items-center justify-between gap-2">
                    <span className="break-words">Destination: {batch.marketDestination}</span>
                    <span className="font-bold shrink-0">Qty: {batch.quantity.toLocaleString()} {batch.unit}</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 shrink-0 font-mono">
          <span>
            {searchResults.length} {searchResults.length === 1 ? 'batch' : 'batches'} shown
            {isLoading ? ' • Refining...' : ''}
          </span>
          <span>Click any row to open full trace</span>
        </div>
      </div>
    </div>
  );
};
