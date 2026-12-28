import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  VerifySupplier,
  InspectionFinding,
  VerifyCapaRecord,
  SupplierConsentMap,
  ProfileSectionKey,
  BuyerRequestType,
} from '../../types/verify';
import {
  VERIFY_REFERENCE_DATE,
  getOpenMajorFindingsCount,
  getExpiredApprovalsCount,
  getLastInspectionOutcome,
  getEvidenceBreakdown,
  getMedianCapaDays,
  isExpiringWithin90Days,
  daysUntilDate,
} from '../../data/verifyData';
import {
  DEFAULT_CONSENT_MAP,
  getIndependentVerifications,
  getTraceLineageForSupplier,
} from '../../data/verifyTrustData';
import {
  EvidenceBadge,
  EVIDENCE_META,
  getApprovalVisualState,
} from './VerifyShared';
import {
  ArrowLeft,
  MapPin,
  AlertTriangle,
  ShieldAlert,
  ClipboardCheck,
  CheckCircle2,
  Repeat,
  ChevronDown,
  ChevronUp,
  GitCompareArrows,
  Check,
  Snowflake,
  Globe,
  Package,
  Factory,
  Users,
  Bookmark,
  BookmarkCheck,
  KeyRound,
  CalendarClock,
  FileSpreadsheet,
  Database,
  Lock,
  ShieldCheck,
  X,
  FileText,
  HelpCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from 'recharts';

interface SupplierProfileViewProps {
  supplier: VerifySupplier;
  isCompared: boolean;
  compareFull: boolean;
  isWatched?: boolean;
  consentMap?: SupplierConsentMap;
  highlightTarget?: 'capa-evidence' | null;
  onToggleCompare: (id: string) => void;
  onToggleWatchlist?: (id: string) => void;
  onSubmitRequest?: (payload: {
    type: BuyerRequestType;
    supplierId: string;
    buyerOrg: string;
    buyerEmail: string;
    details: string;
    targetDateOrWindow?: string;
  }) => void;
  onLogSectionView?: (sectionTitle: string, consentApplied: 'Summary only' | 'Summary + metrics' | 'Hidden' | 'Mandatory') => void;
  onOpenVerificationLog?: () => void;
  onBack: () => void;
  onOpenCompare: () => void;
  compareCount: number;
}

const CAPA_TARGET_DAYS = 45;

// Custom tooltip helper displaying evidence badge + last verified date
const EvidenceTooltipCard: React.FC<{
  title: string;
  rows: { label: string; value: string; color?: string }[];
  evidenceLevel?: 'self-declared' | 'system-generated' | 'third-party-verified';
  lastVerified?: string;
  note?: string;
}> = ({ title, rows, evidenceLevel, lastVerified, note }) => (
  <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs space-y-1.5 min-w-[200px]">
    <div className="font-bold text-slate-900 border-b border-slate-100 pb-1">{title}</div>
    {rows.map((r, i) => (
      <div key={i} className="flex items-center justify-between gap-4">
        <span className="text-slate-600">{r.label}</span>
        <span className="font-mono font-bold" style={{ color: r.color || '#0f172a' }}>
          {r.value}
        </span>
      </div>
    ))}
    {note && <div className="text-[11px] text-slate-600 pt-0.5">{note}</div>}
    {evidenceLevel && lastVerified && (
      <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <EvidenceBadge level={evidenceLevel} lastVerified={lastVerified} compact />
        <span className="text-[11px] font-mono text-slate-500">Ver: {lastVerified}</span>
      </div>
    )}
  </div>
);

export const SupplierProfileView: React.FC<SupplierProfileViewProps> = ({
  supplier,
  isCompared,
  compareFull,
  isWatched = false,
  consentMap = DEFAULT_CONSENT_MAP,
  highlightTarget = null,
  onToggleCompare,
  onToggleWatchlist,
  onSubmitRequest,
  onLogSectionView,
  onOpenVerificationLog,
  onBack,
  onOpenCompare,
  compareCount,
}) => {
  const [expandedFindingId, setExpandedFindingId] = useState<string | null>(null);
  const [trendMode, setTrendMode] = useState<'count' | 'rate'>('count');
  const [requestModalType, setRequestModalType] = useState<BuyerRequestType | null>(null);
  const [buyerOrg, setBuyerOrg] = useState('NordicMed Sourcing AB (Illustrative)');
  const [buyerEmail, setBuyerEmail] = useState('qa-sourcing@example-buyer.com');
  const [requestDetails, setRequestDetails] = useState('');
  const [requestWindow, setRequestWindow] = useState('Q1 2027 (Feb–Mar)');
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);

  const capaRef = useRef<HTMLElement | null>(null);
  const evidenceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (highlightTarget === 'capa-evidence' && capaRef.current) {
      capaRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [highlightTarget]);

  const openMajorCount = getOpenMajorFindingsCount(supplier);
  const expiredCount = getExpiredApprovalsCount(supplier);
  const lastOutcome = getLastInspectionOutcome(supplier);
  const medianCapa = getMedianCapaDays(supplier);
  const evidence = getEvidenceBreakdown(supplier);

  const verifications = useMemo(
    () => getIndependentVerifications(supplier),
    [supplier]
  );
  const traceLineage = useMemo(
    () => getTraceLineageForSupplier(supplier),
    [supplier]
  );

  const openRequestModal = (type: BuyerRequestType) => {
    setRequestModalType(type);
    setRequestSuccess(null);
    if (type === 'access') {
      setRequestDetails('Requesting full metrics visibility for pre-qualification review.');
    } else if (type === 'audit-slot') {
      setRequestDetails('On-site GMP quality systems qualification audit (2 days).');
    } else {
      setRequestDetails(`Indicative commercial quote enquiry for ${supplier.productCategories[0] || supplier.type} (volume band only).`);
    }
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestModalType || !buyerOrg.trim() || !requestDetails.trim()) return;
    onSubmitRequest?.({
      type: requestModalType,
      supplierId: supplier.id,
      buyerOrg: buyerOrg.trim(),
      buyerEmail: buyerEmail.trim() || 'buyer@example.com',
      details: requestDetails.trim(),
      targetDateOrWindow: requestModalType === 'audit-slot' ? requestWindow : undefined,
    });
    const label =
      requestModalType === 'access'
        ? 'Access request'
        : requestModalType === 'audit-slot'
        ? 'Audit slot request'
        : 'Quote request';
    setRequestSuccess(`${label} recorded for ${supplier.name}. View status in Watchlist.`);
    setRequestModalType(null);
  };

  const renderConsentGate = (sectionKey: ProfileSectionKey, title: string, summaryLine: string) => {
    const level = consentMap[sectionKey];
    if (level === 'Hidden') {
      return (
        <section className="bg-white rounded-2xl border border-dashed border-slate-300 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-600" />
              {title}
            </h2>
            <p className="text-xs text-slate-600">
              Hidden by plant consent settings. Mandatory header disclosures remain visible above.
            </p>
          </div>
          <button
            onClick={() => openRequestModal('access')}
            className="px-3.5 py-2 rounded-lg bg-[#0b2545] hover:bg-[#13355f] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Request access
          </button>
        </section>
      );
    }
    if (level === 'Summary only') {
      return (
        <section className="bg-white rounded-2xl border border-amber-200 shadow-2xs p-6 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0b2545]">{title}</h2>
            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold">
              Consent: Summary only
            </span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">{summaryLine}</p>
          <button
            onClick={() => {
              onLogSectionView?.(title, 'Summary only');
              openRequestModal('access');
            }}
            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-[#eaf4f3] hover:border-[#bfe6e2] text-xs font-bold text-[#0b7a72] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Request full metrics
          </button>
        </section>
      );
    }
    return null;
  };

  // Horizontal timeline bounds (2022-01-01 to 2029-06-01)
  const timelineStart = new Date('2022-01-01T00:00:00Z').getTime();
  const timelineEnd = new Date('2029-06-01T00:00:00Z').getTime();
  const timelineSpan = timelineEnd - timelineStart;
  const pctForDate = (iso: string) => {
    const t = new Date(iso + 'T00:00:00Z').getTime();
    return Math.min(100, Math.max(0, ((t - timelineStart) / timelineSpan) * 100));
  };
  const todayPct = pctForDate(VERIFY_REFERENCE_DATE);

  const sortedInspections = useMemo(
    () => [...supplier.inspections].sort((a, b) => b.date.localeCompare(a.date)),
    [supplier.inspections]
  );

  const capaChartData = useMemo(
    () =>
      supplier.capas.map((c) => ({
        ...c,
        shortId: c.id.replace(/^[A-Z]+-CAPA-/, 'C-'),
      })),
    [supplier.capas]
  );

  const trendData = useMemo(
    () =>
      supplier.monthlyTrend.map((m) => ({
        ...m,
        devValue:
          trendMode === 'count'
            ? m.deviations
            : Number(((m.deviations / m.batchesProduced) * 100).toFixed(1)),
        oosValue:
          trendMode === 'count'
            ? m.oos
            : Number(((m.oos / m.batchesProduced) * 100).toFixed(1)),
      })),
    [supplier.monthlyTrend, trendMode]
  );

  const evidencePieData = [
    { name: 'Third-party verified', value: evidence.thirdPartyVerified, color: '#059669' },
    { name: 'System-generated', value: evidence.systemGenerated, color: '#0b2545' },
    { name: 'Self-declared', value: evidence.selfDeclared, color: '#f59e0b' },
  ].filter((d) => d.value > 0);

  const severityBadge = (sev: InspectionFinding['severity']) => {
    if (sev === 'Critical' || sev === 'Major') return 'bg-rose-100 text-rose-800 border-rose-200';
    if (sev === 'Minor') return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="p-4 lg:p-6 max-w-[1440px] mx-auto space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-[#f6f9f9] text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Buyer Explorer
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onToggleCompare(supplier.id)}
            disabled={compareFull}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isCompared
                ? 'bg-[#0b7a72] text-white border-[#0b7a72] cursor-pointer'
                : compareFull
                ? 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-[#eaf4f3] hover:border-[#bfe6e2] cursor-pointer'
            }`}
          >
            {isCompared && <Check className="w-3.5 h-3.5" />}
            {isCompared ? 'Selected for Compare' : 'Add to Compare'}
          </button>
          {compareCount >= 2 && (
            <button
              onClick={onOpenCompare}
              className="px-3 py-1.5 rounded-lg bg-[#0b2545] hover:bg-[#13355f] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              Compare ({compareCount}/3)
            </button>
          )}
        </div>
      </div>

      {/* SECTION 1: HEADER (Mandatory always-visible compliance fields) */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
              <span className="font-bold px-2 py-0.5 rounded bg-[#0b2545] text-white uppercase tracking-wider">
                {supplier.type}
              </span>
              <span className="font-mono text-slate-600">
                ID: {supplier.id}
              </span>
              <span className="text-slate-300">·</span>
              <span className="font-mono">
                Profile verified: {supplier.profileLastVerified}
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#0b2545] tracking-tight">
              {supplier.name}
            </h1>
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0b7a72] shrink-0" />
              <span>
                {supplier.siteLabel} · {supplier.city}, {supplier.state}, India
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {supplier.productCategories.map((cat) => (
                <span
                  key={cat}
                  className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#f0f8f7] text-[#0b7a72] border border-[#bfe6e2]"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {/* Buyer Action Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => openRequestModal('access')}
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-[#f6f9f9] text-xs font-bold text-[#0b2545] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5 text-slate-600" />
              Request access
            </button>
            <button
              onClick={() => openRequestModal('audit-slot')}
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-[#f6f9f9] text-xs font-bold text-[#0b2545] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <CalendarClock className="w-3.5 h-3.5 text-slate-600" />
              Request audit slot
            </button>
            <button
              onClick={() => openRequestModal('quote')}
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-[#f6f9f9] text-xs font-bold text-[#0b2545] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-600" />
              Request quote
            </button>
            {onToggleWatchlist && (
              <button
                onClick={() => onToggleWatchlist(supplier.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  isWatched
                    ? 'bg-[#0b7a72] text-white border-[#0b7a72] hover:bg-[#09645e]'
                    : 'bg-[#0b2545] text-white border-[#0b2545] hover:bg-[#13355f]'
                }`}
              >
                {isWatched ? (
                  <BookmarkCheck className="w-3.5 h-3.5" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5" />
                )}
                {isWatched ? 'On watchlist' : 'Add to watchlist'}
              </button>
            )}
          </div>
        </div>

        {requestSuccess && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              {requestSuccess}
            </span>
            <button
              onClick={() => setRequestSuccess(null)}
              aria-label="Dismiss confirmation"
              className="p-1 text-emerald-700 hover:bg-emerald-100 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Mandatory Always-Visible Fields (cannot be hidden) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-200">
          <div
            className={`p-4 rounded-xl border ${
              openMajorCount > 0
                ? 'bg-rose-50 border-rose-300'
                : 'bg-emerald-50/70 border-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <span>Open Major Findings</span>
              <AlertTriangle
                className={`w-4 h-4 ${openMajorCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}
              />
            </div>
            <div
              className={`text-2xl font-bold tabular-nums mt-1 ${
                openMajorCount > 0 ? 'text-rose-800' : 'text-emerald-800'
              }`}
            >
              {openMajorCount}
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Mandatory disclosure · includes critical &amp; major
            </p>
          </div>

          <div
            className={`p-4 rounded-xl border ${
              expiredCount > 0
                ? 'bg-rose-50 border-rose-300'
                : 'bg-emerald-50/70 border-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <span>Expired Approvals</span>
              <ShieldAlert
                className={`w-4 h-4 ${expiredCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}
              />
            </div>
            <div
              className={`text-2xl font-bold tabular-nums mt-1 ${
                expiredCount > 0 ? 'text-rose-800' : 'text-emerald-800'
              }`}
            >
              {expiredCount}
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Mandatory disclosure · lapsed regulatory certificates
            </p>
          </div>

          <div
            className={`p-4 rounded-xl border ${
              lastOutcome.includes('OAI')
                ? 'bg-rose-50 border-rose-300'
                : lastOutcome.includes('Pending') || lastOutcome.includes('VAI')
                ? 'bg-amber-50/80 border-amber-300'
                : 'bg-emerald-50/70 border-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <span>Last Inspection Outcome</span>
              <ClipboardCheck className="w-4 h-4 text-slate-600" />
            </div>
            <div className="text-lg font-bold text-slate-900 mt-1.5 leading-tight">
              {lastOutcome}
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5 font-mono">
              {sortedInspections[0]?.date || '—'} · {sortedInspections[0]?.authority.replace(' (Illustrative)', '') || ''}
            </p>
          </div>
        </div>
      </section>

      {/* DATA LINEAGE: SOURCED FROM TRACE (READ-ONLY) VS MANUALLY DECLARED */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#0b2545] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#0b7a72]" />
              Data Lineage — Connected Read-Only to Morphisum Trace
            </h2>
            <p className="text-[11px] text-slate-600">
              {traceLineage.connectedSiteLabel}. Shows which operational metrics are pulled from Trace system records vs. manually declared by the site.
            </p>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#f0f8f7] text-[#0b7a72] border border-[#bfe6e2] text-[11px] font-bold">
            No Trace files modified
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {traceLineage.metrics.map((m) => (
            <div key={m.id} className="p-3 rounded-xl bg-[#f6f9f9] border border-slate-200 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-[#0b2545]">Sourced from Trace</span>
                <EvidenceBadge level="system-generated" lastVerified={supplier.profileLastVerified} compact />
              </div>
              <div className="text-xs font-bold text-slate-900">{m.label}</div>
              <div className="text-[11px] font-mono text-slate-800">{m.value}</div>
              <div className="text-[11px] font-mono text-slate-500">
                Refs: {m.sourceRecordIds.join(', ') || 'Summary'}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-bold text-slate-700 inline-flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-amber-700" />
            Manually declared:
          </span>
          {traceLineage.manuallyDeclaredFields.map((f) => (
            <span
              key={f.recordId}
              title={f.note}
              className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-semibold"
            >
              {f.label} ({f.recordId})
            </span>
          ))}
        </div>
      </section>

      {/* SECTION 2: APPROVALS TIMELINE */}
      {consentMap.approvals !== 'Summary + metrics' ? (
        renderConsentGate(
          'approvals',
          '2. Approvals & Licensing Timeline',
          `${supplier.approvals.filter((a) => a.status === 'Valid').length} valid, ${supplier.approvals.filter((a) => a.status === 'Expiring Soon').length} expiring within 90 days, ${expiredCount} expired.`
        )
      ) : (
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">2. Approvals &amp; Licensing Timeline</h2>
            <p className="text-xs text-slate-500">
              Horizontal validity span (2022–2029). Hover any row for evidence badge and verification date. All names are illustrative &amp; unverified.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
            Reference date: {VERIFY_REFERENCE_DATE}
          </span>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[760px] space-y-2">
            {/* Year ruler */}
            <div className="grid grid-cols-12 items-center text-[11px] font-mono text-slate-500 pb-1 border-b border-slate-200">
              <div className="col-span-3 font-bold uppercase tracking-wider">Approval</div>
              <div className="col-span-7 relative h-5 flex justify-between px-0.5">
                {['2022', '2023', '2024', '2025', '2026', '2027', '2028', '2029'].map((yr) => (
                  <span key={yr}>{yr}</span>
                ))}
              </div>
              <div className="col-span-2 text-right font-bold uppercase tracking-wider">Status / Ev.</div>
            </div>

            {supplier.approvals.map((app) => {
              const visual = getApprovalVisualState(app);
              const isNA = app.status === 'Not Applicable';
              const leftPct = isNA ? 0 : pctForDate(app.validFrom);
              const rightPct = isNA ? 0 : pctForDate(app.validUntil);
              const widthPct = Math.max(2, rightPct - leftPct);
              const daysLeft = daysUntilDate(app.validUntil);
              const barColor =
                app.status === 'Expired' || app.status === 'Gap Identified'
                  ? 'bg-rose-500'
                  : app.status === 'Expiring Soon' || isExpiringWithin90Days(app)
                  ? 'bg-amber-500'
                  : 'bg-emerald-600';

              return (
                <div
                  key={app.id}
                  title={`${app.type} (${app.authority}) · ${app.referenceSummary} · ${EVIDENCE_META[app.evidenceLevel].label} · Last verified: ${app.lastVerified}`}
                  className="grid grid-cols-12 items-center py-2.5 px-1 rounded-lg hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-b-0 gap-2"
                >
                  <div className="col-span-3 min-w-0 pr-2">
                    <div className="text-xs font-bold text-slate-900 truncate">{app.type}</div>
                    <div className="text-[11px] text-slate-500 truncate">{app.authority}</div>
                  </div>

                  <div className="col-span-7 relative h-7 bg-slate-100 rounded-md overflow-hidden">
                    {/* Today marker */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900 z-10"
                      style={{ left: `${todayPct}%` }}
                      title={`Reference date: ${VERIFY_REFERENCE_DATE}`}
                    />
                    {!isNA ? (
                      <div
                        className={`absolute top-1.5 bottom-1.5 rounded ${barColor} flex items-center justify-end pr-1.5 text-white text-[11px] font-mono font-bold shadow-2xs`}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      >
                        {widthPct > 18 && (
                          <span className="truncate">{app.validUntil}</span>
                        )}
                      </div>
                    ) : (
                      <div className="h-full flex items-center px-3 text-[11px] text-slate-600 italic">
                        Not applicable / not held
                      </div>
                    )}
                  </div>

                  <div className="col-span-2 flex flex-col items-end gap-1">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded border whitespace-nowrap ${visual.classes}`}
                    >
                      {isNA
                        ? 'N/A'
                        : app.status === 'Expired'
                        ? `Expired (${Math.abs(daysLeft)}d)`
                        : app.status === 'Gap Identified'
                        ? 'Gap Identified'
                        : isExpiringWithin90Days(app)
                        ? `Expires ${daysLeft}d`
                        : 'Valid'}
                    </span>
                    <EvidenceBadge level={app.evidenceLevel} lastVerified={app.lastVerified} compact />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* SECTION 3: INSPECTION AND AUDIT HISTORY */}
      {consentMap.inspections !== 'Summary + metrics' ? (
        renderConsentGate(
          'inspections',
          '3. Inspection & Audit History (3 Years)',
          `${supplier.inspections.length} inspection summary record(s) logged over 3 years. Latest outcome: ${lastOutcome}.`
        )
      ) : (
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">3. Inspection &amp; Audit History (3 Years)</h2>
          <p className="text-xs text-slate-500">
            Click any finding chip to inspect its closure status, target date, evidence level, and verification timestamp.
          </p>
        </div>

        <div className="space-y-4 relative pl-5 border-l-2 border-slate-200 ml-2">
          {sortedInspections.map((insp) => {
            const dotColor = insp.outcome.includes('OAI')
              ? 'bg-rose-600'
              : insp.outcome.includes('VAI') || insp.outcome.includes('Pending')
              ? 'bg-amber-500'
              : 'bg-emerald-600';
            return (
              <div key={insp.id} className="relative pl-4">
                <span
                  className={`absolute -left-[27px] top-4 w-3.5 h-3.5 rounded-full border-2 border-white shadow-2xs ${dotColor}`}
                />
                <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {insp.date}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                          {insp.inspectionType}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                            insp.outcome.includes('OAI')
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : insp.outcome.includes('VAI') || insp.outcome.includes('Pending')
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {insp.outcome}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{insp.authority}</h3>
                      <p className="text-xs text-slate-600">{insp.scopeSummary}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <EvidenceBadge level={insp.evidenceLevel} lastVerified={insp.lastVerified} />
                      <span className="text-[11px] font-mono text-slate-500">
                        Verified {insp.lastVerified}
                      </span>
                    </div>
                  </div>

                  {insp.findings.length === 0 ? (
                    <div className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Zero findings recorded in summary.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Findings ({insp.findings.length}) — click to view status
                      </div>
                      <div className="space-y-2">
                        {insp.findings.map((f) => {
                          const isExpanded = expandedFindingId === f.id;
                          return (
                            <div
                              key={f.id}
                              className="bg-white border border-slate-200 rounded-lg overflow-hidden"
                            >
                              <button
                                onClick={() => setExpandedFindingId(isExpanded ? null : f.id)}
                                className="w-full px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-slate-50 cursor-pointer"
                              >
                                <div className="flex flex-wrap items-center gap-2 min-w-0">
                                  <span className="font-mono text-[11px] font-bold text-slate-700">
                                    {f.id}
                                  </span>
                                  <span
                                    className={`text-[11px] font-bold px-1.5 py-0.5 rounded border ${severityBadge(f.severity)}`}
                                  >
                                    {f.severity}
                                  </span>
                                  <span className="text-xs font-semibold text-slate-800">
                                    {f.category}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span
                                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                                      f.status === 'Closed'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-rose-100 text-rose-800'
                                    }`}
                                  >
                                    {f.status}
                                  </span>
                                  {isExpanded ? (
                                    <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                  )}
                                </div>
                              </button>
                              {isExpanded && (
                                <div className="px-3.5 pb-3 pt-1.5 border-t border-slate-100 space-y-2 text-xs">
                                  <p className="text-slate-700 leading-relaxed">{f.summary}</p>
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                    <span className="font-mono text-slate-600">
                                      Status: <strong>{f.status}</strong>
                                      {f.targetCloseDate ? ` · Target close: ${f.targetCloseDate}` : ''}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <EvidenceBadge level={f.evidenceLevel} lastVerified={f.lastVerified} compact />
                                      <span className="font-mono text-slate-500">
                                        Verified {f.lastVerified}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      )}

      {/* SECTION 4: CAPA PERFORMANCE */}
      {consentMap.capas !== 'Summary + metrics' ? (
        renderConsentGate(
          'capas',
          '4. CAPA Performance (Days to Close)',
          `Median closure: ${medianCapa} days across ${supplier.capas.length} records (${supplier.capas.filter((c) => c.recurrenceFlag).length} recurrent).`
        )
      ) : (
      <section
        ref={capaRef}
        className={`bg-white rounded-2xl border shadow-2xs p-6 space-y-4 transition-all ${
          highlightTarget === 'capa-evidence'
            ? 'border-[#0b7a72] ring-2 ring-[#bfe6e2]'
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">4. CAPA Performance (Days to Close)</h2>
            <p className="text-xs text-slate-500">
              Bar chart vs. {CAPA_TARGET_DAYS}-day target reference line. Hover bars for evidence badge &amp; verification date.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700">
              Median: <strong>{medianCapa} days</strong>
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-800 inline-flex items-center gap-1">
              <Repeat className="w-3 h-3" />
              {supplier.capas.filter((c) => c.recurrenceFlag).length} recurrent
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={capaChartData} margin={{ top: 14, right: 16, left: -10, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="shortId" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="d" />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const c = payload[0].payload as VerifyCapaRecord;
                  return (
                    <EvidenceTooltipCard
                      title={`${c.id} · ${c.category}`}
                      rows={[
                        { label: c.isOpen ? 'Days elapsed (Open)' : 'Days to close', value: `${c.daysToClose} days`, color: c.daysToClose > CAPA_TARGET_DAYS ? '#be123c' : '#047857' },
                        { label: 'Recurrence flag', value: c.recurrenceFlag ? 'Yes (Recurrent)' : 'No', color: c.recurrenceFlag ? '#be123c' : '#475569' },
                        { label: 'Effectiveness', value: c.effectivenessCheck },
                      ]}
                      note={c.summary}
                      evidenceLevel={c.evidenceLevel}
                      lastVerified={c.lastVerified}
                    />
                  );
                }}
              />
              <ReferenceLine
                y={CAPA_TARGET_DAYS}
                stroke="#0f172a"
                strokeDasharray="5 4"
                label={{ value: `Target ${CAPA_TARGET_DAYS}d`, position: 'insideTopRight', fontSize: 11, fill: '#0f172a' }}
              />
              <Bar dataKey="daysToClose" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {capaChartData.map((c, idx) => (
                  <Cell
                    key={idx}
                    fill={c.recurrenceFlag ? '#e11d48' : c.daysToClose > CAPA_TARGET_DAYS ? '#f59e0b' : '#059669'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* CAPA summary table with recurrence & effectiveness */}
        <div className="border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="bg-[#f6f9f9] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-2.5 px-3">CAPA ID</th>
                <th className="py-2.5 px-3">Category &amp; Summary</th>
                <th className="py-2.5 px-3">Opened / Closed</th>
                <th className="py-2.5 px-3 text-right">Days</th>
                <th className="py-2.5 px-3">Flags</th>
                <th className="py-2.5 px-3">Effectiveness</th>
                <th className="py-2.5 px-3 text-right">Evidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {supplier.capas.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-800 whitespace-nowrap">
                    {c.id}
                  </td>
                  <td className="py-2.5 px-3 max-w-[280px]">
                    <div className="font-semibold text-slate-900">{c.category}</div>
                    <div className="text-[11px] text-slate-600">{c.summary}</div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {c.openedDate} → {c.closedDate || 'Open'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                    {c.daysToClose}d
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="flex flex-wrap gap-1">
                      {c.recurrenceFlag && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[11px] font-bold inline-flex items-center gap-0.5">
                          <Repeat className="w-3 h-3" />
                          Recurrent
                        </span>
                      )}
                      {c.isOpen && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">
                          Open
                        </span>
                      )}
                      {!c.recurrenceFlag && !c.isOpen && (
                        <span className="text-[11px] text-slate-500">—</span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        c.effectivenessCheck === 'Effective'
                          ? 'bg-emerald-100 text-emerald-800'
                          : c.effectivenessCheck === 'Partially Effective'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {c.effectivenessCheck}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <EvidenceBadge level={c.evidenceLevel} lastVerified={c.lastVerified} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      )}

      {/* SECTION 5: DEVIATION AND OOS TREND (36 MONTHS) */}
      {consentMap.deviations !== 'Summary + metrics' ? (
        renderConsentGate(
          'deviations',
          '5. Deviation & OOS Trend (36 Months)',
          `Aggregated 36-month quality trend tracked via Trace pipeline; full monthly chart restricted by plant consent.`
        )
      ) : (
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">5. Deviation &amp; OOS Trend (36 Months)</h2>
            <p className="text-xs text-slate-500">
              Monthly aggregated trend from Jan 2024 to Dec 2026. Toggle between raw counts and normalized rate per 100 batches.
            </p>
          </div>
          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs shrink-0">
            <button
              onClick={() => setTrendMode('count')}
              className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                trendMode === 'count' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Monthly Counts
            </button>
            <button
              onClick={() => setTrendMode('rate')}
              className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                trendMode === 'rate' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Per 100 Batches
            </button>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 16, left: -12, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#475569' }}
                interval={3}
              />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const pt = payload[0].payload;
                  return (
                    <EvidenceTooltipCard
                      title={pt.label}
                      rows={[
                        {
                          label: trendMode === 'count' ? 'Deviations' : 'Deviations / 100 batches',
                          value: `${pt.devValue}`,
                          color: '#0b7a72',
                        },
                        {
                          label: trendMode === 'count' ? 'OOS events' : 'OOS / 100 batches',
                          value: `${pt.oosValue}`,
                          color: '#e11d48',
                        },
                        { label: 'Est. monthly volume', value: `${pt.batchesProduced} batches` },
                      ]}
                      evidenceLevel={pt.evidenceLevel}
                      lastVerified={pt.lastVerified}
                    />
                  );
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line
                type="monotone"
                dataKey="devValue"
                name={trendMode === 'count' ? 'Deviations (count)' : 'Deviations / 100 batches'}
                stroke="#0b7a72"
                strokeWidth={2.2}
                dot={{ r: 2 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="oosValue"
                name={trendMode === 'count' ? 'OOS Events (count)' : 'OOS / 100 batches'}
                stroke="#e11d48"
                strokeWidth={2.2}
                dot={{ r: 2 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
      )}

      {/* SECTION 6: BATCH-RELEASE TIME & ON-TIME DELIVERY (2 CHARTS BY QUARTER) */}
      {consentMap.operations !== 'Summary + metrics' ? (
        renderConsentGate(
          'operations',
          '6. Batch-Release Time & On-Time Delivery (By Quarter)',
          `Latest quarterly metrics restricted by plant consent. Request access to view the full 12-quarter breakdown.`
        )
      ) : (
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">6. Batch-Release Time &amp; On-Time Delivery (By Quarter)</h2>
          <p className="text-xs text-slate-500">
            12-quarter operational summary (Q1 2024 – Q4 2026). Hover bars or points for evidence level and verification date.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Batch Release Time */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Average Batch-Release Days</h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={supplier.quarterlyOps} margin={{ top: 10, right: 12, left: -12, bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: '#475569' }} angle={-28} textAnchor="end" interval={0} height={50} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="d" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const q = payload[0].payload;
                      return (
                        <EvidenceTooltipCard
                          title={q.quarter}
                          rows={[{ label: 'Avg release time', value: `${q.avgBatchReleaseDays} days`, color: '#0b2545' }]}
                          evidenceLevel={q.evidenceLevel}
                          lastVerified={q.lastVerified}
                        />
                      );
                    }}
                  />
                  <Bar dataKey="avgBatchReleaseDays" name="Release days" fill="#0b2545" radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* On-Time Delivery % */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">On-Time Delivery (%)</h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={supplier.quarterlyOps} margin={{ top: 10, right: 12, left: -12, bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: '#475569' }} angle={-28} textAnchor="end" interval={0} height={50} />
                  <YAxis domain={[75, 100]} tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const q = payload[0].payload;
                      return (
                        <EvidenceTooltipCard
                          title={q.quarter}
                          rows={[{ label: 'On-time delivery', value: `${q.onTimeDeliveryPct}%`, color: '#059669' }]}
                          evidenceLevel={q.evidenceLevel}
                          lastVerified={q.lastVerified}
                        />
                      );
                    }}
                  />
                  <ReferenceLine y={95} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: '95% ref', position: 'insideBottomRight', fontSize: 11, fill: '#64748b' }} />
                  <Line type="monotone" dataKey="onTimeDeliveryPct" stroke="#059669" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* SECTION 7: EVIDENCE & VERIFICATION PANEL */}
      {consentMap.evidence !== 'Summary + metrics' ? (
        renderConsentGate(
          'evidence',
          '7. Evidence & Verification Panel',
          `${evidence.thirdPartyVerified} third-party verified, ${evidence.systemGenerated} system-generated, and ${evidence.selfDeclared} self-declared points.`
        )
      ) : (
      <section
        ref={evidenceRef}
        className={`bg-white rounded-2xl border shadow-2xs p-6 space-y-5 transition-all ${
          highlightTarget === 'capa-evidence'
            ? 'border-[#0b7a72] ring-2 ring-[#bfe6e2]'
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">7. Evidence &amp; Verification Panel</h2>
            <p className="text-xs text-slate-600">
              Shows the three evidence levels, independent auditor credentials, fixed flat fees demonstrating independence, and how verification works.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              {evidence.total} total metadata points
            </span>
            {onOpenVerificationLog && (
              <button
                onClick={onOpenVerificationLog}
                className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                View SHA-256 log
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={evidencePieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={2}
                >
                  {evidencePieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name: any) => [
                    `${value} points (${Math.round((Number(value) / Math.max(1, evidence.total)) * 100)}%)`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="md:col-span-7 space-y-3">
            {(['third-party-verified', 'system-generated', 'self-declared'] as const).map((lvl) => {
              const count =
                lvl === 'third-party-verified'
                  ? evidence.thirdPartyVerified
                  : lvl === 'system-generated'
                  ? evidence.systemGenerated
                  : evidence.selfDeclared;
              const pct = Math.round((count / Math.max(1, evidence.total)) * 100);
              const meta = EVIDENCE_META[lvl];
              return (
                <div key={lvl} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <EvidenceBadge level={lvl} lastVerified={supplier.profileLastVerified} />
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {count} pts ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-full ${meta.barClass}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-600">{meta.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Independent Verification Ledger (Auditor, Date, Ref ID, Fixed Fee) */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Who Verified Each Item ({verifications.length} independent checks · Illustrative)
            </h3>
            <span className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
              Fixed flat fee · no outcome contingency
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Item Verified</th>
                  <th className="py-2.5 px-3">Independent Auditor</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Evidence Ref ID</th>
                  <th className="py-2.5 px-3 text-right">Fixed Fee Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {verifications.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">{v.itemLabel}</div>
                      <div className="text-[11px] text-slate-600">{v.scopeNote}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">{v.auditorName}</div>
                      <div className="text-[11px] text-slate-600">{v.auditorFirm}</div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                      {v.verifiedDate}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] font-bold text-slate-800 whitespace-nowrap">
                      {v.evidenceRefId}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900">
                        INR {v.fixedFeeInr.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-emerald-800">Flat fee · independent</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Plain-language "How verification works" */}
        <div className="p-4 rounded-xl bg-[#f6f9f9] border border-slate-200 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-[#0b7a72]" />
            How verification works
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed">
            Every profile separates facts into three transparent tiers: <strong>Third-party verified</strong> items are checked by an independent QA auditor who receives a disclosed fixed flat fee regardless of whether gaps or findings exist; <strong>System-generated</strong> items are pulled automatically read-only from connected site metadata such as Morphisum Trace (never proprietary formulas or batch recipes); and <strong>Self-declared</strong> items are provided directly by the manufacturer and should always be confirmed during your own buyer qualification audit. Each verification event is appended to a SHA-256 hash-chained Verification Log so any retroactive edit breaks the chain.
          </p>
        </div>
      </section>
      )}

      {/* SECTION 8: CAPABILITIES AND CAPACITY */}
      {consentMap.capabilities !== 'Summary + metrics' ? (
        renderConsentGate(
          'capabilities',
          '8. Capabilities & Capacity Summary',
          `${supplier.capabilities.dosageOrFormSummary}. ${supplier.capabilities.estimatedAnnualCapacityNote}`
        )
      ) : (
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">8. Capabilities &amp; Capacity Summary</h2>
            <p className="text-xs text-slate-500">
              High-level commercial suitability metadata only — no proprietary formulas, synthesis routes, or batch records.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <EvidenceBadge
              level={supplier.capabilities.evidenceLevel}
              lastVerified={supplier.capabilities.lastVerified}
            />
            <span className="text-[11px] font-mono text-slate-500">
              Verified {supplier.capabilities.lastVerified}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Factory className="w-3.5 h-3.5 text-slate-500" />
              Dosage / Product Form
            </div>
            <p className="text-slate-800 font-medium leading-relaxed">
              {supplier.capabilities.dosageOrFormSummary}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-slate-500" />
              Capacity Note
            </div>
            <p className="text-slate-800 font-medium leading-relaxed">
              {supplier.capabilities.estimatedAnnualCapacityNote}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              Site Workforce &amp; Heritage
            </div>
            <p className="text-slate-800 font-medium">
              {supplier.capabilities.workforceRange} · Est. {supplier.capabilities.siteEstablishedYear}
            </p>
            <p className="text-[11px] text-slate-600 flex items-center gap-1 pt-0.5">
              <Snowflake className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              Cold-chain capable: <strong>{supplier.capabilities.coldChainCapable ? 'Yes (2–8°C validated)' : 'Ambient / controlled room'}</strong>
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Therapeutic Focus
            </div>
            <div className="flex flex-wrap gap-1.5">
              {supplier.capabilities.therapeuticAreas.map((t) => (
                <span key={t} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-semibold text-[11px]">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Packaging Formats
            </div>
            <ul className="space-y-1 text-slate-700">
              {supplier.capabilities.packagingFormats.map((p) => (
                <li key={p} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              Export Markets Served
            </div>
            <div className="flex flex-wrap gap-1.5">
              {supplier.capabilities.exportMarkets.map((m) => (
                <span key={m} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-semibold text-[11px]">
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Buyer Request Modal */}
      {requestModalType && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0b2545]/55 backdrop-blur-xs p-4">
          <form
            onSubmit={handleRequestSubmit}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4"
            role="dialog"
            aria-label="Submit buyer request"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-[#0b2545]">
                  {requestModalType === 'access'
                    ? 'Request Full Profile Access'
                    : requestModalType === 'audit-slot'
                    ? 'Request Audit Slot'
                    : 'Request Indicative Quote'}
                </h3>
                <p className="text-xs text-slate-600">{supplier.name} ({supplier.id})</p>
              </div>
              <button
                type="button"
                onClick={() => setRequestModalType(null)}
                aria-label="Close request modal"
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Buyer organisation</label>
                <input
                  type="text"
                  required
                  value={buyerOrg}
                  onChange={(e) => setBuyerOrg(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Contact email</label>
                <input
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
                />
              </div>

              {requestModalType === 'audit-slot' && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Preferred window</label>
                  <input
                    type="text"
                    value={requestWindow}
                    onChange={(e) => setRequestWindow(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
                  />
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Scope / notes (no formulas or batch records)
                </label>
                <textarea
                  rows={3}
                  required
                  value={requestDetails}
                  onChange={(e) => setRequestDetails(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRequestModalType(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0b7a72] hover:bg-[#09645e] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                Submit request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
