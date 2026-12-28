import React, { useMemo, useState } from 'react';
import {
  VerifySupplier,
  VerifyFilterState,
  VerifySortMetric,
  VerifySupplierType,
  VerifyCity,
  ApprovalType,
  EvidenceLevel,
} from '../../types/verify';
import {
  ALL_APPROVAL_TYPES,
  getMedianCapaDays,
  getOpenMajorFindingsCount,
  getExpiredApprovalsCount,
  getExpiringSoonCount,
  getRecentDeviationsAvg,
  getLatestBatchReleaseDays,
  getLatestOtdPct,
  getEvidenceBreakdown,
  isExpiringWithin90Days,
} from '../../data/verifyData';
import {
  ApprovalChip,
  DeviationSparkline,
  EvidenceMixBar,
} from './VerifyShared';
import { IndiaSupplierMap } from './IndiaSupplierMap';
import {
  Search,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  ArrowUpDown,
  GitCompareArrows,
  Check,
  X,
  AlertTriangle,
  Clock,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';

interface VerifyExplorerViewProps {
  suppliers: VerifySupplier[];
  compareIds: string[];
  watchlistIds?: string[];
  filters?: VerifyFilterState;
  onFiltersChange?: React.Dispatch<React.SetStateAction<VerifyFilterState>>;
  onToggleCompare: (id: string) => void;
  onOpenProfile: (id: string) => void;
  onOpenCompare: () => void;
}

export const DEFAULT_VERIFY_FILTERS: VerifyFilterState = {
  search: '',
  type: 'All',
  city: 'All',
  approval: 'All',
  evidenceLevel: 'All',
  productCategory: 'All',
  onlyOpenMajorFindings: false,
  onlyExpiringWithin90Days: false,
};

export const VerifyExplorerView: React.FC<VerifyExplorerViewProps> = ({
  suppliers,
  compareIds,
  watchlistIds = [],
  filters: controlledFilters,
  onFiltersChange,
  onToggleCompare,
  onOpenProfile,
  onOpenCompare,
}) => {
  const [localFilters, setLocalFilters] = useState<VerifyFilterState>(DEFAULT_VERIFY_FILTERS);
  const filters = controlledFilters ?? localFilters;
  const setFilters = onFiltersChange ?? setLocalFilters;
  const [sortMetric, setSortMetric] = useState<VerifySortMetric>('name_asc');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  const allProductCategories = useMemo(() => {
    const set = new Set<string>();
    suppliers.forEach((s) => s.productCategories.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [suppliers]);

  const filteredSuppliers = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = suppliers.filter((s) => {
      if (q) {
        const hay = `${s.name} ${s.siteLabel} ${s.city} ${s.state} ${s.type} ${s.productCategories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.type !== 'All' && s.type !== filters.type) return false;
      if (filters.city !== 'All' && s.city !== filters.city) return false;
      if (filters.productCategory !== 'All' && !s.productCategories.includes(filters.productCategory)) {
        return false;
      }
      if (filters.approval !== 'All') {
        const match = s.approvals.find(
          (a) => a.type === filters.approval && a.status !== 'Not Applicable'
        );
        if (!match) return false;
      }
      if (filters.evidenceLevel !== 'All') {
        const ev = getEvidenceBreakdown(s);
        if (filters.evidenceLevel === 'third-party-verified' && ev.thirdPartyVerified === 0) return false;
        if (filters.evidenceLevel === 'system-generated' && ev.systemGenerated === 0) return false;
        if (filters.evidenceLevel === 'self-declared' && ev.selfDeclared === 0) return false;
      }
      if (filters.onlyOpenMajorFindings && getOpenMajorFindingsCount(s) === 0) return false;
      if (
        filters.onlyExpiringWithin90Days &&
        !s.approvals.some((a) => isExpiringWithin90Days(a))
      ) {
        return false;
      }
      return true;
    });

    // Sort by individual metrics ONLY — never a single overall score or ranking
    return [...list].sort((a, b) => {
      switch (sortMetric) {
        case 'capa_median_asc':
          return getMedianCapaDays(a) - getMedianCapaDays(b);
        case 'deviations_recent_asc':
          return getRecentDeviationsAvg(a) - getRecentDeviationsAvg(b);
        case 'release_days_asc':
          return getLatestBatchReleaseDays(a) - getLatestBatchReleaseDays(b);
        case 'otd_latest_desc':
          return getLatestOtdPct(b) - getLatestOtdPct(a);
        case 'last_verified_desc':
          return b.profileLastVerified.localeCompare(a.profileLastVerified);
        case 'open_major_desc':
          return getOpenMajorFindingsCount(b) - getOpenMajorFindingsCount(a);
        case 'name_asc':
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [suppliers, filters, sortMetric]);

  const hasActiveFilters =
    filters.search !== '' ||
    filters.type !== 'All' ||
    filters.city !== 'All' ||
    filters.approval !== 'All' ||
    filters.evidenceLevel !== 'All' ||
    filters.productCategory !== 'All' ||
    filters.onlyOpenMajorFindings ||
    filters.onlyExpiringWithin90Days;

  return (
    <div className="p-4 lg:p-6 max-w-[1600px] mx-auto space-y-5">
      {/* Intro Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
            <span className="font-bold uppercase tracking-wider text-[#0b7a72]">
              Buyer Explorer
            </span>
            <span className="text-slate-300">·</span>
            <span className="font-mono">
              12 Fictional Indian Manufacturing Sites · Metadata &amp; Summaries Only
            </span>
          </div>
          <h1 className="text-xl lg:text-2xl font-bold text-[#0b2545] tracking-tight">
            Explore Verified Compliance Profiles Before Sourcing or Auditing
          </h1>
          <p className="text-xs lg:text-sm text-slate-600 max-w-3xl">
            Compare individual compliance metrics, approval validity windows, CAPA timeliness, and evidence strength across suppliers. No composite score or ranking is calculated.
          </p>
        </div>

        {/* Grid / Map Toggle & Compare Button */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-white text-[#0b2545] shadow-2xs'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Grid
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'map'
                  ? 'bg-white text-[#0b2545] shadow-2xs'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              India Map
            </button>
          </div>

          <button
            onClick={onOpenCompare}
            disabled={compareIds.length < 2}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 ${
              compareIds.length >= 2
                ? 'bg-[#0b2545] text-white border-[#0b2545] hover:bg-[#13355f] cursor-pointer shadow-2xs'
                : 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
            }`}
          >
            <GitCompareArrows className="w-3.5 h-3.5" />
            Compare ({compareIds.length}/3)
          </button>
        </div>
      </div>

      {/* Search & Multi-Facet Filters Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search box */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Search supplier name, city, industrial park, or product category..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#f6f9f9] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white"
            />
          </div>

          {/* Sort by individual metrics */}
          <div className="flex items-center gap-2 shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Sort metric
            </label>
            <select
              value={sortMetric}
              onChange={(e) => setSortMetric(e.target.value as VerifySortMetric)}
              className="px-2.5 py-2 text-xs font-semibold bg-[#f6f9f9] border border-slate-200 rounded-lg text-slate-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
            >
              <option value="name_asc">Supplier Name (A–Z)</option>
              <option value="capa_median_asc">CAPA Median Days (Lowest first)</option>
              <option value="deviations_recent_asc">Avg Deviations / Mo (Lowest first)</option>
              <option value="release_days_asc">Batch Release Days (Fastest first)</option>
              <option value="otd_latest_desc">On-Time Delivery % (Highest first)</option>
              <option value="open_major_desc">Open Major Findings (Highest first)</option>
              <option value="last_verified_desc">Last Verified Date (Newest first)</option>
            </select>
          </div>
        </div>

        {/* Filter dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100">
          <select
            value={filters.type}
            onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value as VerifySupplierType | 'All' }))}
            aria-label="Filter by supplier type"
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
          >
            <option value="All">All Supplier Types</option>
            <option value="API Plant">API Plant (5)</option>
            <option value="Formulation Plant">Formulation Plant (5)</option>
            <option value="Vaccine / Injectable">Vaccine / Injectable (2)</option>
          </select>

          <select
            value={filters.city}
            onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value as VerifyCity | 'All' }))}
            aria-label="Filter by region/city"
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
          >
            <option value="All">All Regions / Cities</option>
            <option value="Hyderabad">Hyderabad (Telangana)</option>
            <option value="Ahmedabad">Ahmedabad (Gujarat)</option>
            <option value="Baddi">Baddi (Himachal Pradesh)</option>
            <option value="Vapi">Vapi (Gujarat)</option>
            <option value="Bengaluru">Bengaluru (Karnataka)</option>
            <option value="Pune">Pune (Maharashtra)</option>
          </select>

          <select
            value={filters.approval}
            onChange={(e) => setFilters((f) => ({ ...f, approval: e.target.value as ApprovalType | 'All' }))}
            aria-label="Filter by approval held"
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
          >
            <option value="All">All Approvals Held</option>
            {ALL_APPROVAL_TYPES.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          <select
            value={filters.evidenceLevel}
            onChange={(e) => setFilters((f) => ({ ...f, evidenceLevel: e.target.value as EvidenceLevel | 'All' }))}
            aria-label="Filter by evidence level"
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
          >
            <option value="All">All Evidence Levels</option>
            <option value="third-party-verified">Contains Third-party Verified</option>
            <option value="system-generated">Contains System-generated</option>
            <option value="self-declared">Contains Self-declared</option>
          </select>

          <select
            value={filters.productCategory}
            onChange={(e) => setFilters((f) => ({ ...f, productCategory: e.target.value }))}
            aria-label="Filter by product category"
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
          >
            <option value="All">All Product Categories</option>
            {allProductCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Toggle chips + results count */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">
              <SlidersHorizontal className="w-3 h-3" />
              Flags:
            </span>
            <button
              onClick={() =>
                setFilters((f) => ({ ...f, onlyOpenMajorFindings: !f.onlyOpenMajorFindings }))
              }
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                filters.onlyOpenMajorFindings
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Open Major Findings
            </button>
            <button
              onClick={() =>
                setFilters((f) => ({ ...f, onlyExpiringWithin90Days: !f.onlyExpiringWithin90Days }))
              }
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                filters.onlyExpiringWithin90Days
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Approvals Expiring &le;90d
            </button>
            {hasActiveFilters && (
              <button
                onClick={() => setFilters(DEFAULT_VERIFY_FILTERS)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#0b7a72] hover:bg-[#eaf4f3] inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Clear all
              </button>
            )}
          </div>

          <span className="text-[11px] font-mono text-slate-600 tabular-nums">
            Showing <strong>{filteredSuppliers.length}</strong> of {suppliers.length} suppliers
          </span>
        </div>
      </div>

      {/* Main Content: Map OR Grid */}
      {filteredSuppliers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-bold text-[#0b2545]">No suppliers match these filters.</p>
          <p className="text-xs text-slate-500">Adjust your search or clear a filter flag to broaden results.</p>
          <button
            onClick={() => setFilters(DEFAULT_VERIFY_FILTERS)}
            className="mt-2 px-4 py-1.5 rounded-lg bg-[#0b2545] text-white text-xs font-semibold cursor-pointer hover:bg-[#13355f]"
          >
            Reset filters
          </button>
        </div>
      ) : viewMode === 'map' ? (
        <IndiaSupplierMap
          suppliers={filteredSuppliers}
          onSelectSupplier={onOpenProfile}
          selectedCity={filters.city}
          onSelectCity={(city) => setFilters((f) => ({ ...f, city }))}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredSuppliers.map((supplier) => {
            const medianCapa = getMedianCapaDays(supplier);
            const openMajor = getOpenMajorFindingsCount(supplier);
            const expiredCount = getExpiredApprovalsCount(supplier);
            const expiringCount = getExpiringSoonCount(supplier);
            const devSeries = supplier.monthlyTrend.map((m) => m.deviations);
            const evidence = getEvidenceBreakdown(supplier);
            const isCompared = compareIds.includes(supplier.id);
            const compareFull = !isCompared && compareIds.length >= 3;

            const capaTone =
              medianCapa <= 35
                ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                : medianCapa <= 60
                ? 'text-amber-800 bg-amber-50 border-amber-200'
                : 'text-rose-800 bg-rose-50 border-rose-200';

            return (
              <div
                key={supplier.id}
                className={`bg-white rounded-xl border shadow-2xs p-5 flex flex-col justify-between gap-4 transition-all ${
                  isCompared
                    ? 'border-[#0b7a72] ring-2 ring-[#bfe6e2]'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-3">
                  {/* Top row: Name + Compare toggle */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="text-[11px] font-semibold text-slate-600">
                          {supplier.type}
                        </span>
                        {openMajor > 0 && (
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                            {openMajor} major open
                          </span>
                        )}
                        {expiredCount > 0 && (
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                            {expiredCount} expired
                          </span>
                        )}
                        {expiringCount > 0 && (
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                            {expiringCount} &le;90d
                          </span>
                        )}
                        {watchlistIds.includes(supplier.id) && (
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#eaf4f3] text-[#0b7a72] border border-[#bfe6e2]">
                            Watched
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => onOpenProfile(supplier.id)}
                        className="text-left text-sm font-bold text-[#0b2545] hover:text-[#0b7a72] transition-colors cursor-pointer leading-snug"
                      >
                        {supplier.name}
                      </button>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {supplier.city}, {supplier.state} · {supplier.siteLabel}
                        </span>
                      </p>
                    </div>

                    <button
                      onClick={() => onToggleCompare(supplier.id)}
                      disabled={compareFull}
                      title={
                        isCompared
                          ? 'Remove from comparison'
                          : compareFull
                          ? 'Maximum 3 suppliers can be compared at once'
                          : 'Add to side-by-side comparison'
                      }
                      className={`px-2 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition-colors ${
                        isCompared
                          ? 'bg-[#0b7a72] text-white border-[#0b7a72] cursor-pointer'
                          : compareFull
                          ? 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
                          : 'bg-[#f6f9f9] text-slate-700 border-slate-200 hover:bg-[#eaf4f3] hover:border-[#bfe6e2] hover:text-[#0b2545] cursor-pointer'
                      }`}
                    >
                      {isCompared && <Check className="w-3 h-3" />}
                      Compare
                    </button>
                  </div>

                  {/* Approval badges row */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {supplier.approvals.map((app) => (
                      <ApprovalChip key={app.id} approval={app} />
                    ))}
                  </div>

                  {/* Sparkline + CAPA median metric row */}
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-[#f6f9f9] border border-slate-200/70">
                    <div className="space-y-1 min-w-0">
                      <span className="text-[11px] font-semibold text-slate-500 block">
                        36-mo deviations
                      </span>
                      <div className="flex items-center gap-2">
                        <DeviationSparkline values={devSeries} />
                      </div>
                      <span className="text-[11px] font-mono text-slate-600 block">
                        6m avg: {getRecentDeviationsAvg(supplier)}/mo
                      </span>
                    </div>

                    <div className="space-y-1 border-l border-slate-200 pl-3 flex flex-col justify-between">
                      <span className="text-[11px] font-semibold text-slate-500">
                        CAPA closure
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span className={`px-2 py-0.5 rounded border font-mono text-sm font-bold tabular-nums ${capaTone}`}>
                          {medianCapa}d
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        Median days to close
                      </span>
                    </div>
                  </div>

                  {/* Evidence-level mix bar */}
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Evidence-level mix
                    </span>
                    <EvidenceMixBar breakdown={evidence} />
                  </div>
                </div>

                {/* Card footer */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-slate-500">
                    Last verified: <strong className="text-slate-700">{supplier.profileLastVerified}</strong>
                  </span>
                  <button
                    onClick={() => onOpenProfile(supplier.id)}
                    className="font-bold text-[#0b7a72] hover:text-[#0b2545] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Open profile
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
