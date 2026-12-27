import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  QualityTabId,
  CapaStatus,
  AuditWalkType,
} from '../../types/trace';
import { FishboneDiagram } from './FishboneDiagram';
import {
  ShieldAlert,
  ClipboardCheck,
  CheckCircle2,
  GitBranch,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Search,
  ChevronDown,
  ChevronUp,
  FileWarning,
  Building2,
  Calendar,
  UserCheck,
  Link2,
  Layers,
  MapPin,
  Factory,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const NEXT_CAPA_STATUS: Record<CapaStatus, CapaStatus | null> = {
  Open: 'In Progress',
  'In Progress': 'Effectiveness Check',
  'Effectiveness Check': 'Closed',
  Closed: null,
};

const SITE_SHORT_LABELS: Record<string, { label: string; kind: string }> = {
  'site-rd': { label: 'Boston R&D & Kilo Lab', kind: 'R&D / Lab' },
  'site-pilot': { label: 'NJ Pilot Plant', kind: 'Pilot Plant' },
  'site-api': { label: 'Cork API Plant', kind: 'API Mfg' },
  'site-dp': { label: 'NC Drug Product Plant', kind: 'DP & Pkg' },
  'site-3pl': { label: '3PL Cold-Chain Hub', kind: 'Logistics' },
};

const AREA_BADGE_STYLES: Record<string, string> = {
  'R&D & Kilo Lab': 'bg-purple-50 text-purple-800 border-purple-200',
  'Pilot Plant': 'bg-sky-50 text-sky-800 border-sky-200',
  'API Manufacturing': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Drug Product & Packaging': 'bg-blue-50 text-blue-800 border-blue-200',
  'Warehouse & 3PL': 'bg-teal-50 text-teal-800 border-teal-200',
  'QC Lab': 'bg-slate-100 text-slate-700 border-slate-200',
};

export const QualityInvestigationsScreen: React.FC = () => {
  const {
    traceSites,
    oosInvestigations,
    capaRecords,
    auditWalks,
    fishboneAnalyses,
    selectedQualityTab,
    setSelectedQualityTab,
    selectedQualitySiteId,
    setSelectedQualitySiteId,
    setSelectedFishboneId,
    setSelectedTraceBatchId,
    advanceCapaStatus,
    jumpToSopVariation,
  } = useApp();

  const [oosQuery, setOosQuery] = useState('');
  const [capaStatusFilter, setCapaStatusFilter] = useState<CapaStatus | 'All'>('All');
  const [auditTypeFilter, setAuditTypeFilter] = useState<AuditWalkType | 'All'>('All');
  const [expandedAuditId, setExpandedAuditId] = useState<string>('AUD-GW-016');

  const inSite = (siteId: string) =>
    selectedQualitySiteId === 'All' || siteId === selectedQualitySiteId;

  const siteOos = oosInvestigations.filter((o) => inSite(o.siteId));
  const siteCapas = capaRecords.filter((c) => inSite(c.siteId));
  const siteAudits = auditWalks.filter((a) => inSite(a.siteId));
  const siteFishbones = fishboneAnalyses.filter((f) => inSite(f.siteId));

  const openOosCount = siteOos.filter((o) => o.status !== 'Closed').length;
  const activeCapaCount = siteCapas.filter((c) => c.status !== 'Closed').length;
  const openFindingsCount = siteAudits.reduce(
    (sum, a) => sum + a.findings.filter((f) => f.status === 'Open').length,
    0
  );
  const confirmedRootCausesCount = siteFishbones.reduce(
    (sum, f) =>
      sum +
      Object.values(f.categories).reduce(
        (s, list) => s + list.filter((item) => item.isRootCause).length,
        0
      ),
    0
  );

  // Plant / Lab / Manufacturing Site rollup
  const siteSummaryRows = useMemo(() => {
    return traceSites.map((site) => {
      const sOos = oosInvestigations.filter((o) => o.siteId === site.id && o.status !== 'Closed').length;
      const sCapa = capaRecords.filter((c) => c.siteId === site.id && c.status !== 'Closed').length;
      const sAudits = auditWalks.filter((a) => a.siteId === site.id);
      const sOpenFindings = sAudits.reduce(
        (sum, a) => sum + a.findings.filter((f) => f.status === 'Open').length,
        0
      );
      const scored = sAudits.filter((a) => typeof a.scorePercent === 'number');
      const avgScore =
        scored.length > 0
          ? Math.round(scored.reduce((sum, a) => sum + (a.scorePercent || 0), 0) / scored.length)
          : null;
      const meta = SITE_SHORT_LABELS[site.id] || { label: site.name, kind: site.type };
      return {
        id: site.id,
        name: site.name,
        shortName: meta.label,
        kind: meta.kind,
        city: site.city,
        openEvents: sOos,
        activeCapas: sCapa,
        openFindings: sOpenFindings,
        totalOpen: sOos + sCapa + sOpenFindings,
        auditsCount: sAudits.length,
        avgScore,
        fishboneCount: fishboneAnalyses.filter((f) => f.siteId === site.id).length,
      };
    });
  }, [traceSites, oosInvestigations, capaRecords, auditWalks, fishboneAnalyses]);

  const filteredOos = siteOos.filter((o) => {
    const q = oosQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      o.id.toLowerCase().includes(q) ||
      o.batchId.toLowerCase().includes(q) ||
      o.testName.toLowerCase().includes(q) ||
      o.locationRoom.toLowerCase().includes(q) ||
      o.areaType.toLowerCase().includes(q) ||
      o.project.toLowerCase().includes(q)
    );
  });

  const filteredCapas = siteCapas.filter(
    (c) => capaStatusFilter === 'All' || c.status === capaStatusFilter
  );

  const filteredAudits = siteAudits.filter(
    (a) => auditTypeFilter === 'All' || a.auditType === auditTypeFilter
  );

  const activeSiteMeta =
    selectedQualitySiteId === 'All'
      ? null
      : siteSummaryRows.find((s) => s.id === selectedQualitySiteId) || null;

  const tabs: {
    id: QualityTabId;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Site Overview', count: siteSummaryRows.length, icon: Factory },
    { id: 'oos', label: 'Process & OOS Events', count: siteOos.length, icon: FileWarning },
    { id: 'capa', label: 'CAPA Tracker', count: siteCapas.length, icon: ShieldAlert },
    { id: 'audits', label: 'Audits & Gemba Walks', count: siteAudits.length, icon: ClipboardCheck },
    { id: 'fishbone', label: 'Fishbone (6M)', count: siteFishbones.length, icon: GitBranch },
  ];

  const openFishbone = (fishboneId?: string, siteId?: string) => {
    if (siteId) setSelectedQualitySiteId(siteId);
    if (fishboneId) setSelectedFishboneId(fishboneId);
    setSelectedQualityTab('fishbone');
  };

  return (
    <div className="p-4 lg:p-6 max-w-[1600px] mx-auto space-y-5">
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-sm border border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 border border-rose-400/30 text-[11px] font-bold uppercase tracking-wider">
                Morphisum Trace · Site Quality &amp; Ops
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-mono">
                Read-only visibility · Synthetic demo data
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight">
              Quality &amp; Investigations — By Plant, Lab &amp; Site
            </h1>
            <p className="text-xs lg:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Site-based findings across <strong className="text-white">R&amp;D &amp; kilo labs</strong>,{' '}
              <strong className="text-white">pilot suites</strong>,{' '}
              <strong className="text-white">API manufacturing</strong>,{' '}
              <strong className="text-white">drug product packaging lines</strong>, and{' '}
              <strong className="text-white">warehouse / 3PL logistics</strong> — linked to Fishbone (6M)
              root causes, CAPAs, and SOP Variations.
            </p>
          </div>
          <button
            onClick={() => openFishbone(siteFishbones[0]?.id || 'FISH-001')}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <GitBranch className="w-4 h-4" />
            Open Fishbone (6M)
          </button>
        </div>
      </div>

      {/* Site / Plant / Lab Switcher Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            Filter by Plant / Lab / Manufacturing Site
          </span>
          {activeSiteMeta && (
            <span className="text-[11px] text-slate-600 font-medium">
              Viewing <strong className="text-slate-900">{activeSiteMeta.name}</strong> ({activeSiteMeta.city})
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedQualitySiteId('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer inline-flex items-center gap-2 ${
              selectedQualitySiteId === 'All'
                ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span>All 5 Sites</span>
            <span
              className={`text-[11px] font-mono px-1.5 py-0.5 rounded leading-none ${
                selectedQualitySiteId === 'All'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {siteSummaryRows.reduce((s, r) => s + r.totalOpen, 0)} open
            </span>
          </button>

          {siteSummaryRows.map((site) => {
            const isSelected = selectedQualitySiteId === site.id;
            return (
              <button
                key={site.id}
                onClick={() => setSelectedQualitySiteId(site.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer inline-flex items-center gap-2 ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{site.shortName}</span>
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.5 rounded leading-none ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : site.totalOpen > 0
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {site.totalOpen}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => setSelectedQualityTab('oos')}
          className="text-left bg-white p-4 rounded-xl border border-slate-200 hover:border-rose-300 shadow-2xs transition-colors cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Open Process &amp; OOS Events
            </span>
            <FileWarning className="w-4 h-4 text-rose-500 shrink-0" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">{openOosCount}</span>
            <span className="text-[11px] text-rose-700 font-semibold">
              of {siteOos.length} at {activeSiteMeta ? activeSiteMeta.kind : 'all sites'}
            </span>
          </div>
        </button>

        <button
          onClick={() => setSelectedQualityTab('capa')}
          className="text-left bg-white p-4 rounded-xl border border-slate-200 hover:border-amber-300 shadow-2xs transition-colors cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Active CAPAs
            </span>
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">{activeCapaCount}</span>
            <span className="text-[11px] text-slate-600 font-medium">
              {siteCapas.filter((c) => c.linkedSopRecordId).length} linked to SOPs
            </span>
          </div>
        </button>

        <button
          onClick={() => setSelectedQualityTab('audits')}
          className="text-left bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-300 shadow-2xs transition-colors cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Audits &amp; Gemba Walks
            </span>
            <ClipboardCheck className="w-4 h-4 text-blue-600 shrink-0" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">{siteAudits.length}</span>
            <span className="text-[11px] text-amber-700 font-semibold">
              {openFindingsCount} open findings
            </span>
          </div>
        </button>

        <button
          onClick={() => setSelectedQualityTab('fishbone')}
          className="text-left bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-300 shadow-2xs transition-colors cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Flagged Root Causes
            </span>
            <GitBranch className="w-4 h-4 text-indigo-600 shrink-0" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {confirmedRootCausesCount}
            </span>
            <span className="text-[11px] text-slate-600 font-medium">
              across {siteFishbones.length} 6M {siteFishbones.length === 1 ? 'case' : 'cases'}
            </span>
          </div>
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = selectedQualityTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedQualityTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-300' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
              <span
                className={`text-[11px] font-mono px-1.5 py-0.5 rounded leading-none ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ==================== SITE OVERVIEW TAB ==================== */}
      {selectedQualityTab === 'overview' && (
        <div className="space-y-6">
          {/* Site / Facility Cards Grid */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                Quality Posture by Plant, Lab &amp; Logistics Site
              </h2>
              <span className="text-[11px] text-slate-500">
                Click any facility card to focus all tabs on that site
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
              {siteSummaryRows.map((site) => {
                const isSelected = selectedQualitySiteId === site.id;
                return (
                  <button
                    key={site.id}
                    onClick={() =>
                      setSelectedQualitySiteId(isSelected ? 'All' : site.id)
                    }
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 shadow-2xs ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-400 ring-2 ring-blue-100'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          {site.kind}
                        </span>
                        {site.avgScore !== null && (
                          <span
                            className={`text-[11px] font-mono font-bold ${
                              site.avgScore >= 90
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {site.avgScore}%
                          </span>
                        )}
                      </div>
                      <h3 className="text-xs font-bold text-slate-900 leading-snug">
                        {site.shortName}
                      </h3>
                      <p className="text-[11px] text-slate-500">{site.city}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 pt-2.5 border-t border-slate-100 text-center">
                      <div className="bg-rose-50/70 rounded-lg py-1.5">
                        <div className="text-sm font-bold text-rose-700 tabular-nums leading-none">
                          {site.openEvents}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">Events</div>
                      </div>
                      <div className="bg-amber-50/70 rounded-lg py-1.5">
                        <div className="text-sm font-bold text-amber-800 tabular-nums leading-none">
                          {site.activeCapas}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">CAPA</div>
                      </div>
                      <div className="bg-blue-50/70 rounded-lg py-1.5">
                        <div className="text-sm font-bold text-blue-800 tabular-nums leading-none">
                          {site.openFindings}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">Walks</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Grouped Bar Chart: Findings & Actions by Site */}
            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 shadow-2xs p-5 flex flex-col gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Open Findings &amp; CAPAs by Facility
                </h3>
                <p className="text-xs text-slate-500">
                  Operational comparison across R&amp;D/kilo labs, pilot, API, DP packaging &amp; 3PL
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={siteSummaryRows}
                    margin={{ top: 10, right: 12, left: -16, bottom: 26 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="kind"
                      tick={{ fontSize: 11, fill: '#475569' }}
                      interval={0}
                      height={42}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip
                      contentStyle={{
                        fontSize: '12px',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="openEvents" name="Process / OOS Events" fill="#e11d48" radius={[4, 4, 0, 0]} maxBarSize={26} />
                    <Bar dataKey="activeCapas" name="Active CAPAs" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={26} />
                    <Bar dataKey="openFindings" name="Audit / Gemba Findings" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={26} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Active Floor / Site Issues List */}
            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Priority Floor &amp; Process Issues
                  {activeSiteMeta ? ` — ${activeSiteMeta.kind}` : ''}
                </h3>
                <button
                  onClick={() => setSelectedQualityTab('oos')}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
                >
                  All events <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-2.5">
                {siteOos.filter((o) => o.status !== 'Closed').length === 0 ? (
                  <div className="p-6 text-center rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                    No open process or OOS events at this site.
                  </div>
                ) : (
                  siteOos
                    .filter((o) => o.status !== 'Closed')
                    .slice(0, 4)
                    .map((oos) => {
                      const capa = capaRecords.find((c) => c.id === oos.linkedCapaId);
                      return (
                        <div
                          key={oos.id}
                          className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`text-[11px] font-bold px-1.5 py-0.5 rounded border ${
                                    AREA_BADGE_STYLES[oos.areaType] || AREA_BADGE_STYLES['QC Lab']
                                  }`}
                                >
                                  {oos.areaType}
                                </span>
                                <span className="font-mono text-[11px] font-bold text-rose-700">
                                  {oos.id}
                                </span>
                                <button
                                  onClick={() => setSelectedTraceBatchId(oos.batchId)}
                                  className="font-mono text-[11px] font-bold text-blue-700 hover:underline cursor-pointer"
                                >
                                  {oos.batchId}
                                </button>
                              </div>
                              <p className="text-xs font-semibold text-slate-900 mt-1">
                                {oos.testName}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">{oos.locationRoom}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              {oos.linkedFishboneId && (
                                <button
                                  onClick={() => openFishbone(oos.linkedFishboneId, oos.siteId)}
                                  className="px-2 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <GitBranch className="w-3 h-3" />
                                  6M
                                </button>
                              )}
                              {capa?.linkedSopRecordId && (
                                <button
                                  onClick={() =>
                                    jumpToSopVariation(capa.linkedSopRecordId!, capa.linkedSopCode)
                                  }
                                  className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  {capa.linkedSopCode}
                                  <ExternalLink className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          </div>

          {/* Closed-Loop Flow Strip */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
                <span className="text-[11px] font-bold uppercase text-rose-700">1 · Site Signal</span>
                <p className="font-semibold text-slate-900 mt-0.5">Process Excursion / Gemba / OOS</p>
              </div>
              <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200">
                <span className="text-[11px] font-bold uppercase text-indigo-700">2 · Root Cause</span>
                <p className="font-semibold text-slate-900 mt-0.5">Fishbone (6M) Equipment &amp; Floor Check</p>
              </div>
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                <span className="text-[11px] font-bold uppercase text-amber-800">3 · Remediate</span>
                <p className="font-semibold text-slate-900 mt-0.5">Site CAPA &amp; Effectiveness Review</p>
              </div>
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                <span className="text-[11px] font-bold uppercase text-blue-700">4 · Standardize</span>
                <p className="font-semibold text-slate-900 mt-0.5">Controlled SOP Variation Link</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PROCESS & OOS EVENTS TAB ==================== */}
      {selectedQualityTab === 'oos' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Plant, Lab &amp; Manufacturing Process / OOS Events
              </h2>
              <p className="text-xs text-slate-500">
                Tracks pilot dryers, isolator containment, blister packaging, utility filling, warehouse hold-time, and QC release events.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={oosQuery}
                onChange={(e) => setOosQuery(e.target.value)}
                placeholder="Search site, suite, batch..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4">Event ID</th>
                  <th className="py-3 px-4">Site / Area &amp; Suite</th>
                  <th className="py-3 px-4">Batch &amp; Project</th>
                  <th className="py-3 px-4">Condition / Spec vs. Observed</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Owner &amp; Target</th>
                  <th className="py-3 px-4 text-right">Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOos.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 px-4 text-center text-slate-500">
                      No matching process or OOS events for this site/search filter.
                    </td>
                  </tr>
                ) : (
                  filteredOos.map((oos) => (
                    <tr key={oos.id} className="hover:bg-slate-50/70 transition-colors align-top">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-rose-700">{oos.id}</span>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {oos.sourceSystem}
                        </div>
                        {oos.cfrCitation && (
                          <div className="text-[11px] font-mono font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5 mt-1 inline-block">
                            {oos.cfrCitation}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 max-w-[240px]">
                        <span
                          className={`inline-block text-[11px] font-bold px-1.5 py-0.5 rounded border ${
                            AREA_BADGE_STYLES[oos.areaType] || AREA_BADGE_STYLES['QC Lab']
                          }`}
                        >
                          {oos.areaType}
                        </span>
                        <div className="text-[11px] font-medium text-slate-800 mt-1">
                          {oos.locationRoom}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedTraceBatchId(oos.batchId)}
                          className="font-mono font-bold text-blue-700 hover:underline cursor-pointer"
                        >
                          {oos.batchId}
                        </button>
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          {oos.project} · Stage {oos.stage}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 max-w-[290px]">
                        <div className="font-semibold text-slate-900">{oos.testName}</div>
                        <div className="text-[11px] text-slate-600 font-mono mt-0.5">
                          Spec: {oos.specification}
                        </div>
                        <div className="text-[11px] font-mono font-bold text-rose-700 mt-0.5">
                          Observed: {oos.initialResult}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                            oos.status === 'Closed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : oos.status === 'CAPA Triggered'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {oos.status}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-1">{oos.phase}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-slate-800">{oos.analyst}</div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          Due: {oos.targetCloseDate}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {oos.linkedFishboneId && (
                            <button
                              onClick={() => openFishbone(oos.linkedFishboneId, oos.siteId)}
                              className="px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <GitBranch className="w-3 h-3" />
                              6M
                            </button>
                          )}
                          {oos.linkedCapaId && (
                            <button
                              onClick={() => setSelectedQualityTab('capa')}
                              className="px-2.5 py-1 rounded-md bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-mono font-semibold cursor-pointer"
                            >
                              {oos.linkedCapaId}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== CAPA TRACKER TAB ==================== */}
      {selectedQualityTab === 'capa' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                CAPA Tracker — Assigned by Plant, Lab &amp; Operations Site
              </h2>
              <p className="text-xs text-slate-500">
                Advance workflow states for the demo or jump straight to linked SOP Variations.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Open', 'In Progress', 'Effectiveness Check', 'Closed'] as const).map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => setCapaStatusFilter(status)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      capaStatusFilter === status
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {status}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-3">
            {filteredCapas.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
                No CAPAs match the selected site and status filter.
              </div>
            ) : (
              filteredCapas.map((capa) => {
                const nextStatus = NEXT_CAPA_STATUS[capa.status];
                return (
                  <div
                    key={capa.id}
                    className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            {capa.id}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                              AREA_BADGE_STYLES[capa.areaType] || AREA_BADGE_STYLES['QC Lab']
                            }`}
                          >
                            {capa.areaType}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                              capa.severity === 'Critical'
                                ? 'bg-rose-100 text-rose-800'
                                : capa.severity === 'Major'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {capa.severity}
                          </span>
                          {capa.cfrCitation && (
                            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                              {capa.cfrCitation}
                            </span>
                          )}
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {capa.sourceType}: {capa.sourceRefId}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                              capa.status === 'Closed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : capa.status === 'Effectiveness Check'
                                ? 'bg-indigo-100 text-indigo-800'
                                : capa.status === 'In Progress'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-slate-800'
                            }`}
                          >
                            {capa.status}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">{capa.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed max-w-4xl">
                          {capa.actionSummary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {nextStatus ? (
                          <button
                            onClick={() => advanceCapaStatus(capa.id, nextStatus)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            Move to {nextStatus}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verified Effective
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600">
                      <div className="flex flex-wrap items-center gap-4">
                        <span className="inline-flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                          <strong className="text-slate-800">{capa.owner}</strong> ({capa.ownerRole})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {capa.siteName}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Due: {capa.dueDate}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {capa.batchId && (
                          <button
                            onClick={() => setSelectedTraceBatchId(capa.batchId!)}
                            className="px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-mono font-semibold cursor-pointer"
                          >
                            Batch: {capa.batchId}
                          </button>
                        )}
                        {capa.linkedFishboneId && (
                          <button
                            onClick={() => openFishbone(capa.linkedFishboneId, capa.siteId)}
                            className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <GitBranch className="w-3 h-3" />
                            {capa.linkedFishboneId}
                          </button>
                        )}
                        {capa.linkedSopRecordId && (
                          <button
                            onClick={() =>
                              jumpToSopVariation(capa.linkedSopRecordId!, capa.linkedSopCode)
                            }
                            className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                            title={capa.linkedSopTitle}
                          >
                            <Link2 className="w-3 h-3" />
                            Open {capa.linkedSopCode} in SOP Variations
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== AUDITS & GEMBA WALKS TAB ==================== */}
      {selectedQualityTab === 'audits' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Gemba Walks, Internal GMP Audits &amp; Site Readiness
              </h2>
              <p className="text-xs text-slate-500">
                Every plant, kilo lab, pilot suite, packaging hall, and 3PL dock walk traced to findings and CAPAs.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Gemba Walk', 'Internal Audit', 'Mock Regulatory', 'EHS Walk'] as const).map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => setAuditTypeFilter(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      auditTypeFilter === t
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-3">
            {filteredAudits.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
                No audits or Gemba walks match the selected site and type filter.
              </div>
            ) : (
              filteredAudits.map((audit) => {
                const isExpanded = expandedAuditId === audit.id;
                return (
                  <div
                    key={audit.id}
                    className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedAuditId(isExpanded ? '' : audit.id)}
                      className="w-full p-5 text-left flex flex-wrap items-start justify-between gap-3 hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            {audit.id}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                              AREA_BADGE_STYLES[audit.areaType] || AREA_BADGE_STYLES['QC Lab']
                            }`}
                          >
                            {audit.areaType}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {audit.auditType}
                          </span>
                          {audit.fdaClassification && (
                            <span
                              className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${
                                audit.fdaClassification === 'NAI'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : audit.fdaClassification === 'OAI'
                                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                              title="FDA Data Dashboard inspection classification model"
                            >
                              {audit.fdaClassification}
                            </span>
                          )}
                          {audit.cfrCitation && (
                            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                              {audit.cfrCitation}
                            </span>
                          )}
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                              audit.status === 'Closed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : audit.status === 'Findings Open'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {audit.status}
                          </span>
                          {audit.scorePercent !== undefined && (
                            <span className="text-[11px] font-mono font-bold text-slate-700">
                              Score: {audit.scorePercent}%
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">{audit.title}</h3>
                        <p className="text-[11px] text-slate-600">
                          {audit.siteName} · {audit.buildingRoom} · Lead:{' '}
                          <strong className="text-slate-800">{audit.leadAuditor}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[11px] font-mono text-slate-500">
                          {audit.scheduledDate}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-500" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-4 bg-slate-50/40">
                        <p className="text-xs text-slate-700 leading-relaxed pt-3">{audit.summary}</p>
                        <div className="text-[11px] text-slate-500">
                          Participants:{' '}
                          <span className="text-slate-700 font-medium">{audit.participants}</span> ·
                          Source: <span className="font-mono">{audit.sourceRecordId}</span>
                        </div>

                        {audit.findings.length === 0 ? (
                          <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-500">
                            No findings logged yet — scheduled upcoming walkthrough.
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              Site Findings &amp; Observations ({audit.findings.length})
                            </h4>
                            {audit.findings.map((finding) => (
                              <div
                                key={finding.id}
                                className="p-3.5 bg-white border border-slate-200 rounded-lg flex flex-wrap items-start justify-between gap-3"
                              >
                                <div className="space-y-1 min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-[11px] font-bold text-slate-700">
                                      {finding.id}
                                    </span>
                                    <span
                                      className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
                                        finding.severity === 'Critical'
                                          ? 'bg-rose-100 text-rose-800'
                                          : finding.severity === 'Major'
                                          ? 'bg-amber-100 text-amber-800'
                                          : 'bg-slate-100 text-slate-700'
                                      }`}
                                    >
                                      {finding.severity}
                                    </span>
                                    <span className="text-[11px] font-semibold text-slate-500">
                                      {finding.category}
                                    </span>
                                    <span
                                      className={`text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                                        finding.status === 'Closed'
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : 'bg-rose-50 text-rose-700'
                                      }`}
                                    >
                                      {finding.status}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-800">{finding.description}</p>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  {finding.linkedBatchId && (
                                    <button
                                      onClick={() => setSelectedTraceBatchId(finding.linkedBatchId!)}
                                      className="px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-mono font-semibold cursor-pointer"
                                    >
                                      {finding.linkedBatchId}
                                    </button>
                                  )}
                                  {finding.linkedCapaId && (
                                    <button
                                      onClick={() => setSelectedQualityTab('capa')}
                                      className="px-2 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-mono font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <AlertTriangle className="w-3 h-3" />
                                      {finding.linkedCapaId}
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== FISHBONE (6M) TAB ==================== */}
      {selectedQualityTab === 'fishbone' && <FishboneDiagram />}
    </div>
  );
};
