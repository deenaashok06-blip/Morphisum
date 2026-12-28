import React, { useEffect, useMemo, useRef, useState } from 'react';
import { VERIFY_SUPPLIERS } from '../../data/verifyData';
import {
  DEFAULT_CONSENT_MAP,
  INITIAL_ACCESS_LOG,
  buildInitialVerificationLog,
  appendVerificationLogEvent,
  buildWatchlistAlerts,
  PROFILE_SECTION_LABELS,
} from '../../data/verifyTrustData';
import {
  VerifySubView,
  VerifyFilterState,
  SupplierConsentMap,
  ProfileSectionKey,
  ConsentLevel,
  VerificationLogEvent,
  BuyerAccessLogEntry,
  BuyerRequestRecord,
  BuyerRequestType,
} from '../../types/verify';
import {
  QualificationDisclaimerBar,
} from './VerifyShared';
import {
  VerifyExplorerView,
  DEFAULT_VERIFY_FILTERS,
} from './VerifyExplorerView';
import { SupplierProfileView } from './SupplierProfileView';
import { VerifyCompareView } from './VerifyCompareView';
import { VerificationLogView } from './VerificationLogView';
import { VerifyWatchlistView } from './VerifyWatchlistView';
import { PlantView } from './PlantView';
import { VerifyAssistantDrawer } from './VerifyAssistantDrawer';
import {
  VerifyGuidedDemoBar,
  GUIDED_DEMO_STEPS,
} from './VerifyGuidedDemoBar';
import {
  Compass,
  Bookmark,
  Hash,
  GitCompareArrows,
  Building2,
  Eye,
  Play,
  Sparkles,
} from 'lucide-react';

const LS_WATCHLIST = 'morphisum_verify_watchlist_v1';
const LS_CONSENT = 'morphisum_verify_consent_v1';
const LS_REQUESTS = 'morphisum_verify_requests_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const VerifyModule: React.FC = () => {
  const [subView, setSubView] = useState<VerifySubView>('explorer');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(VERIFY_SUPPLIERS[0].id);
  const [plantSupplierId, setPlantSupplierId] = useState<string>(VERIFY_SUPPLIERS[0].id);
  const [compareIds, setCompareIds] = useState<string[]>([
    VERIFY_SUPPLIERS[0].id,
    VERIFY_SUPPLIERS[3].id,
  ]);
  const [filters, setFilters] = useState<VerifyFilterState>(DEFAULT_VERIFY_FILTERS);
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    readJson<string[]>(LS_WATCHLIST, [])
  );
  const [consentBySupplier, setConsentBySupplier] = useState<Record<string, SupplierConsentMap>>(
    () => readJson<Record<string, SupplierConsentMap>>(LS_CONSENT, {})
  );
  const [requests, setRequests] = useState<BuyerRequestRecord[]>(() =>
    readJson<BuyerRequestRecord[]>(LS_REQUESTS, [])
  );
  const [accessLog, setAccessLog] = useState<BuyerAccessLogEntry[]>(INITIAL_ACCESS_LOG);
  const [verificationLog, setVerificationLog] = useState<VerificationLogEvent[]>([]);
  const verificationLogRef = useRef<VerificationLogEvent[]>([]);
  const appendQueueRef = useRef<Promise<void>>(Promise.resolve());
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [demoStep, setDemoStep] = useState<number | null>(null);
  const [highlightTarget, setHighlightTarget] = useState<'capa-evidence' | null>(null);

  // Build real SHA-256 hash-chained log on mount
  useEffect(() => {
    let mounted = true;
    buildInitialVerificationLog().then((chain) => {
      if (mounted) {
        verificationLogRef.current = chain;
        setVerificationLog(chain);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_WATCHLIST, JSON.stringify(watchlistIds));
    } catch {
      // ignore storage quota errors
    }
  }, [watchlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_CONSENT, JSON.stringify(consentBySupplier));
    } catch {
      // ignore
    }
  }, [consentBySupplier]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_REQUESTS, JSON.stringify(requests));
    } catch {
      // ignore
    }
  }, [requests]);

  const watchlistAlerts = useMemo(
    () => buildWatchlistAlerts(watchlistIds, VERIFY_SUPPLIERS),
    [watchlistIds]
  );

  const selectedSupplier =
    VERIFY_SUPPLIERS.find((s) => s.id === selectedSupplierId) || VERIFY_SUPPLIERS[0];
  const comparedSuppliers = VERIFY_SUPPLIERS.filter((s) => compareIds.includes(s.id));

  const getConsentFor = (supplierId: string): SupplierConsentMap => ({
    ...DEFAULT_CONSENT_MAP,
    ...(consentBySupplier[supplierId] || {}),
  });

  const appendChainEvent = (
    entry: Omit<VerificationLogEvent, 'index' | 'prevHash' | 'hash' | 'eventId' | 'timestamp'>
  ) => {
    appendQueueRef.current = appendQueueRef.current.then(async () => {
      const nextChain = await appendVerificationLogEvent(verificationLogRef.current, entry);
      verificationLogRef.current = nextChain;
      setVerificationLog(nextChain);
    });
  };

  const logBuyerView = (
    supplierId: string,
    sectionViewed: string,
    consentApplied: ConsentLevel | 'Mandatory' = 'Summary + metrics'
  ) => {
    const supplier = VERIFY_SUPPLIERS.find((s) => s.id === supplierId);
    if (!supplier) return;
    setAccessLog((prev) => [
      {
        id: `ACC-${Date.now().toString().slice(-5)}`,
        timestamp: new Date().toISOString(),
        buyerOrg: 'Active Buyer Session (Illustrative)',
        buyerContact: 'Buyer Explorer User',
        supplierId: supplier.id,
        supplierName: supplier.name,
        sectionViewed,
        consentApplied,
      },
      ...prev.slice(0, 49),
    ]);
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const handleToggleWatchlist = (id: string) => {
    const supplier = VERIFY_SUPPLIERS.find((s) => s.id === id);
    setWatchlistIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      if (supplier) {
        appendChainEvent({
          eventType: 'WATCHLIST_UPDATED',
          supplierId: supplier.id,
          supplierName: supplier.name,
          recordId: `WL-${supplier.id}`,
          actor: 'Buyer Explorer Session',
          summary: exists
            ? `Removed ${supplier.name} from active alert watchlist.`
            : `Added ${supplier.name} to active alert watchlist.`,
          evidenceLevel: 'system-generated',
        });
      }
      return next;
    });
  };

  const handleOpenProfile = (id: string) => {
    setSelectedSupplierId(id);
    setHighlightTarget(null);
    setSubView('profile');
    logBuyerView(id, 'Full Profile (Mandatory Header + Consented Sections)', 'Mandatory');
  };

  const handleOpenCompare = () => {
    if (compareIds.length >= 2) {
      setSubView('compare');
    }
  };

  const handleUpdateConsent = (section: ProfileSectionKey, level: ConsentLevel) => {
    const supplier = VERIFY_SUPPLIERS.find((s) => s.id === plantSupplierId) || VERIFY_SUPPLIERS[0];
    setConsentBySupplier((prev) => ({
      ...prev,
      [supplier.id]: {
        ...DEFAULT_CONSENT_MAP,
        ...(prev[supplier.id] || {}),
        [section]: level,
      },
    }));
    appendChainEvent({
      eventType: 'CONSENT_UPDATED',
      supplierId: supplier.id,
      supplierName: supplier.name,
      recordId: `CNS-${section.toUpperCase()}`,
      actor: `${supplier.name} Plant Admin`,
      summary: `Set "${PROFILE_SECTION_LABELS[section].title}" visibility to "${level}". Mandatory header fields remain locked.`,
      evidenceLevel: 'system-generated',
    });
  };

  const handleSubmitRequest = (payload: {
    type: BuyerRequestType;
    supplierId: string;
    buyerOrg: string;
    buyerEmail: string;
    details: string;
    targetDateOrWindow?: string;
  }) => {
    const supplier = VERIFY_SUPPLIERS.find((s) => s.id === payload.supplierId);
    if (!supplier) return;
    const reqId = `REQ-${Date.now().toString().slice(-5)}`;
    const record: BuyerRequestRecord = {
      id: reqId,
      type: payload.type,
      supplierId: supplier.id,
      supplierName: supplier.name,
      buyerOrg: payload.buyerOrg,
      buyerEmail: payload.buyerEmail,
      details: payload.details,
      targetDateOrWindow: payload.targetDateOrWindow,
      submittedAt: new Date().toISOString(),
      status: 'Submitted (Illustrative)',
    };
    setRequests((prev) => [record, ...prev]);
    logBuyerView(supplier.id, `Submitted ${payload.type} request (${reqId})`, 'Mandatory');
    appendChainEvent({
      eventType: 'BUYER_REQUEST_LOGGED',
      supplierId: supplier.id,
      supplierName: supplier.name,
      recordId: reqId,
      actor: payload.buyerOrg,
      summary: `Logged ${payload.type} request: ${payload.details.slice(0, 80)}`,
      evidenceLevel: 'self-declared',
    });
  };

  // Guided Demo Runner: search API in Hyderabad -> filter Expiring <=90d -> open profile -> CAPA & Evidence -> compare 2 -> watchlist
  const handleExecuteDemoStep = (step: number) => {
    if (step === 1) {
      setSubView('explorer');
      setFilters({
        ...DEFAULT_VERIFY_FILTERS,
        type: 'API Plant',
        city: 'Hyderabad',
      });
      setDemoStep(2);
    } else if (step === 2) {
      setSubView('explorer');
      setFilters({
        ...DEFAULT_VERIFY_FILTERS,
        type: 'API Plant',
        city: 'Hyderabad',
        onlyExpiringWithin90Days: true,
      });
      setDemoStep(3);
    } else if (step === 3) {
      setSelectedSupplierId('SUP-IN-01');
      setHighlightTarget(null);
      setSubView('profile');
      logBuyerView('SUP-IN-01', 'Guided Demo: Profile Header & Trace Lineage', 'Mandatory');
      setDemoStep(4);
    } else if (step === 4) {
      setSelectedSupplierId('SUP-IN-01');
      setSubView('profile');
      setHighlightTarget('capa-evidence');
      logBuyerView('SUP-IN-01', '4. CAPA Performance & 7. Evidence Panel', 'Summary + metrics');
      setDemoStep(5);
    } else if (step === 5) {
      setCompareIds(['SUP-IN-01', 'SUP-IN-04']);
      setHighlightTarget(null);
      setSubView('compare');
      setDemoStep(6);
    } else if (step === 6) {
      if (!watchlistIds.includes('SUP-IN-01')) {
        handleToggleWatchlist('SUP-IN-01');
      }
      setHighlightTarget(null);
      setSubView('watchlist');
      setDemoStep(null);
    }
  };

  const navBtnClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
      active
        ? 'bg-[#0b2545] text-white'
        : 'text-slate-600 hover:bg-[#f0f6f6] hover:text-[#0b2545]'
    }`;

  return (
    <div className="min-h-full bg-[#f6f9f9] flex flex-col">
      {/* Morphisum Verify Sub-Navigation Bar */}
      <div className="no-print bg-white border-b border-slate-200/90 px-4 sm:px-6 py-2.5 sticky top-0 z-20">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Primary Verify Tabs */}
          <nav
            className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0"
            aria-label="Morphisum Verify navigation"
          >
            <button
              type="button"
              onClick={() => setSubView('explorer')}
              className={navBtnClass(subView === 'explorer' || subView === 'profile')}
            >
              <Compass className="w-3.5 h-3.5" />
              Explorer
            </button>

            <button
              type="button"
              onClick={handleOpenCompare}
              disabled={compareIds.length < 2}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                subView === 'compare'
                  ? 'bg-[#0b2545] text-white'
                  : compareIds.length >= 2
                  ? 'text-slate-600 hover:bg-[#f0f6f6] hover:text-[#0b2545] cursor-pointer'
                  : 'text-slate-400 cursor-not-allowed'
              }`}
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              Compare ({compareIds.length}/3)
            </button>

            <button
              type="button"
              onClick={() => setSubView('watchlist')}
              className={navBtnClass(subView === 'watchlist')}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Watchlist
              {watchlistIds.length > 0 && (
                <span
                  className={`text-[11px] font-mono tabular-nums font-bold ${
                    subView === 'watchlist' ? 'text-[#bfe6e2]' : 'text-amber-700'
                  }`}
                >
                  {watchlistAlerts.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSubView('verification-log')}
              className={navBtnClass(subView === 'verification-log')}
            >
              <Hash className="w-3.5 h-3.5" />
              Verification log
            </button>
          </nav>

          {/* Right Mode Controls: Plant View Toggle + Guided Demo + Assistant */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Buyer View / Plant View Toggle */}
            <div className="inline-flex items-center p-0.5 bg-[#f6f9f9] rounded-lg border border-slate-200/80 text-xs">
              <button
                type="button"
                onClick={() => setSubView(subView === 'plant-view' ? 'explorer' : subView)}
                className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                  subView !== 'plant-view'
                    ? 'bg-white text-[#0b2545] shadow-2xs'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Buyer view
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlantSupplierId(selectedSupplierId);
                  setSubView('plant-view');
                }}
                className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                  subView === 'plant-view'
                    ? 'bg-[#0b2545] text-white'
                    : 'text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                Plant view
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDemoStep(1)}
              className="px-3 py-1.5 rounded-lg bg-[#eaf4f3] hover:bg-[#dceeed] text-[#0b2545] border border-[#bfe6e2] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 text-[#0b7a72]" />
              Guided demo
            </button>

            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-[#0b7a72] hover:bg-[#0e8f86] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Buyer assistant
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Guided Demo Bar */}
      {demoStep !== null && (
        <VerifyGuidedDemoBar
          activeStep={Math.min(GUIDED_DEMO_STEPS.length, Math.max(1, demoStep))}
          onExecuteStep={handleExecuteDemoStep}
          onPrev={() => setDemoStep((s) => (s && s > 1 ? s - 1 : 1))}
          onClose={() => {
            setDemoStep(null);
            setHighlightTarget(null);
          }}
        />
      )}

      {/* Main Sub-View Content */}
      <div className="flex-1">
        {subView === 'explorer' && (
          <VerifyExplorerView
            suppliers={VERIFY_SUPPLIERS}
            compareIds={compareIds}
            watchlistIds={watchlistIds}
            filters={filters}
            onFiltersChange={setFilters}
            onToggleCompare={handleToggleCompare}
            onOpenProfile={handleOpenProfile}
            onOpenCompare={handleOpenCompare}
          />
        )}

        {subView === 'profile' && (
          <SupplierProfileView
            supplier={selectedSupplier}
            isCompared={compareIds.includes(selectedSupplier.id)}
            compareFull={!compareIds.includes(selectedSupplier.id) && compareIds.length >= 3}
            isWatched={watchlistIds.includes(selectedSupplier.id)}
            consentMap={getConsentFor(selectedSupplier.id)}
            highlightTarget={highlightTarget}
            onToggleCompare={handleToggleCompare}
            onToggleWatchlist={handleToggleWatchlist}
            onSubmitRequest={handleSubmitRequest}
            onLogSectionView={(title, applied) => logBuyerView(selectedSupplier.id, title, applied)}
            onOpenVerificationLog={() => setSubView('verification-log')}
            onBack={() => {
              setHighlightTarget(null);
              setSubView('explorer');
            }}
            onOpenCompare={handleOpenCompare}
            compareCount={compareIds.length}
          />
        )}

        {subView === 'compare' && (
          <VerifyCompareView
            suppliers={comparedSuppliers}
            onRemoveSupplier={handleToggleCompare}
            onOpenProfile={handleOpenProfile}
            onBack={() => setSubView('explorer')}
          />
        )}

        {subView === 'watchlist' && (
          <VerifyWatchlistView
            suppliers={VERIFY_SUPPLIERS}
            watchlistIds={watchlistIds}
            alerts={watchlistAlerts}
            requests={requests}
            onRemoveWatchlist={handleToggleWatchlist}
            onOpenProfile={handleOpenProfile}
            onExplore={() => setSubView('explorer')}
          />
        )}

        {subView === 'verification-log' && (
          <VerificationLogView
            events={verificationLog}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {subView === 'plant-view' && (
          <PlantView
            suppliers={VERIFY_SUPPLIERS}
            activeSupplierId={plantSupplierId}
            onSelectSupplier={setPlantSupplierId}
            consentMap={getConsentFor(plantSupplierId)}
            onUpdateConsent={handleUpdateConsent}
            accessLog={accessLog}
            onPreviewAsBuyer={(id) => {
              setSelectedSupplierId(id);
              setSubView('profile');
              logBuyerView(id, 'Plant Admin Buyer-View Preview', 'Mandatory');
            }}
          />
        )}
      </div>

      {/* Persistent Required Qualification Disclaimer */}
      <QualificationDisclaimerBar />

      {/* Buyer Compliance Assistant Drawer */}
      <VerifyAssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        suppliers={VERIFY_SUPPLIERS}
        focusedSupplierId={subView === 'profile' ? selectedSupplierId : undefined}
        onOpenProfile={handleOpenProfile}
      />
    </div>
  );
};
