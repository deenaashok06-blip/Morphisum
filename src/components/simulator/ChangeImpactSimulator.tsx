import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RiskTier, DecisionOption, QaDecision } from '../../types';
import { SourceBadge } from '../common/SourceBadge';
import { SignatureModal } from '../common/SignatureModal';
import {
  Zap,
  ShieldAlert,
  Sparkles,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  ArrowRight,
  ChevronDown,
  Info,
  FileCheck,
  RotateCcw,
  Copy,
} from 'lucide-react';

interface AffectedStandardDetail {
  id: string;
  name: string;
  type: string;
  lot: string;
  riskTier: RiskTier;
  reason: string;
  status: string;
  retestDate: string;
  batches: string[];
}

export const ChangeImpactSimulator: React.FC = () => {
  const {
    sops,
    standards,
    batches,
    activeSimulationSopId,
    setActiveSimulationSopId,
    qaDecisions,
    recordQaDecision,
    showToast,
    addAuditLog,
    currentRole,
  } = useApp();

  const [selectedStandardForSignature, setSelectedStandardForSignature] = useState<{
    id: string;
    name: string;
    decision: DecisionOption;
    justification: string;
  } | null>(null);

  const [justifications, setJustifications] = useState<Record<string, string>>({
    'RS-0003': 'Chromatographic tailing factor was 1.34 under v3; exceeds new v4 specification of T ≤ 1.3. Requalification protocol required before release of next commercial lot.',
    'RS-0004': 'Resolution from main peak must be re-verified at pH 4.20 per revised Section 6.4. Requalification protocol recommended.',
    'RS-0005': 'Standard is already in quarantine. Retain under existing quarantine hold pending annual re-test.',
    'RS-0006': 'Tailing factor 1.41 exceeds v4 limit. Initiate requalification under revised column conditions.',
    'RS-0008': 'Standard RS-0008 (Metformin WS-04) is utilized strictly for UV-Vis spectrophotometric identity and dissolution testing; unaffected by chromatographic mobile phase pH or tailing specifications in SOP-QC-014 Section 6.4.',
  });

  const [localDecisions, setLocalDecisions] = useState<Record<string, DecisionOption>>({
    'RS-0003': 'Requalify',
    'RS-0004': 'Requalify',
    'RS-0005': 'Discard',
    'RS-0006': 'Requalify',
    'RS-0008': 'Retain with justification',
  });

  // AI Summary State
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Graph interaction state
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // Active SOP Record
  const activeSop = sops.find((s) => s.id === activeSimulationSopId) || sops[0];

  // Specific 5 affected standards for SOP-QC-014 v4
  const affectedStandards: AffectedStandardDetail[] = [
    {
      id: 'RS-0003',
      name: 'Atorvastatin Working Standard WS-02',
      type: 'Working Standard',
      lot: 'WS-ATV-2024-05',
      riskTier: 'High',
      reason: 'Qualified under v3 using 4.50 pH buffer. Tightened pH 4.20 and tailing factor limit (T ≤ 1.3) directly impacts chromatographic retention and peak symmetry (historical T = 1.34).',
      status: 'Qualified',
      retestDate: '2027-06-20',
      batches: ['BAT-ATV-24-004', 'BAT-ATV-24-006', 'BAT-ATV-24-008', 'BAT-ATV-24-010'],
    },
    {
      id: 'RS-0004',
      name: 'Atorvastatin Impurity B (Desfluoro)',
      type: 'Impurity Standard',
      lot: 'IMP-ATV-B-03',
      riskTier: 'High',
      reason: 'Resolution factor Rs from parent peak defined at pH 4.20 in revised method. Baseline separation may be compromised without revised chromatographic calibration.',
      status: 'Qualified',
      retestDate: '2027-05-18',
      batches: ['BAT-ATV-24-004', 'BAT-ATV-24-006', 'BAT-ATV-24-009'],
    },
    {
      id: 'RS-0005',
      name: 'Atorvastatin Impurity C (Lactone)',
      type: 'Impurity Standard',
      lot: 'IMP-ATV-C-01',
      riskTier: 'Medium',
      reason: 'Lactone degradation equilibrium is sensitive to column temperature (tightened to 35.0°C ± 0.5°C). Currently in quarantine.',
      status: 'Quarantined',
      retestDate: '2026-11-05',
      batches: ['BAT-ATV-24-002', 'BAT-ATV-24-005'],
    },
    {
      id: 'RS-0006',
      name: 'Atorvastatin Impurity H',
      type: 'Impurity Standard',
      lot: 'IMP-ATV-H-02',
      riskTier: 'Medium',
      reason: 'Peak tailing measured at 1.41 in prior qualification dataset; strictly exceeds new v4 limit of T ≤ 1.30.',
      status: 'Qualified',
      retestDate: '2027-04-02',
      batches: ['BAT-ATV-24-004', 'BAT-ATV-24-008', 'BAT-ATV-24-010'],
    },
    {
      id: 'RS-0008',
      name: 'Metformin Working Standard WS-04',
      type: 'Working Standard',
      lot: 'WS-MET-2024-01',
      riskTier: 'Low',
      reason: 'Cross-referenced in general storage SOP; primarily tested via UV-Vis spectrophotometry (AM-SPEC-012) and dissolution. No HPLC buffer dependency.',
      status: 'Qualified',
      retestDate: '2027-03-14',
      batches: ['BAT-MET-24-004', 'BAT-MET-24-007'],
    },
  ];

  // Batches in scope (7 batches)
  const batchesInScopeList = [
    'BAT-ATV-24-004',
    'BAT-ATV-24-006',
    'BAT-ATV-24-008',
    'BAT-ATV-24-009',
    'BAT-ATV-24-010',
    'BAT-MET-24-004',
    'BAT-MET-24-007',
  ];

  const batchesInScope = batches.filter((b) => batchesInScopeList.includes(b.batchNumber));

  // Handler for Gemini AI Draft Risk Summary
  const handleGenerateAiSummary = async () => {
    setIsGeneratingAi(true);
    setAiError(null);

    try {
      const response = await fetch('/api/gemini/risk-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentId: activeSop.code,
          title: activeSop.title,
          currentVersion: activeSop.previousVersion,
          newVersion: activeSop.newVersion,
          changeType: activeSop.changeType,
          changeDescription: activeSop.description,
          affectedStandards: affectedStandards.map((s) => ({
            id: s.id,
            name: s.name,
            riskTier: s.riskTier,
            reason: s.reason,
          })),
          batchesInScope: batchesInScope.map((b) => ({
            batchNumber: b.batchNumber,
            product: b.product,
            releaseStatus: b.releaseStatus,
          })),
        }),
      });

      const data = await response.json();
      if (data.summary) {
        setAiSummary(data.summary);
        addAuditLog({
          user: currentRole === 'QA' ? 'Rachel Vance' : 'David Kim',
          userRole: currentRole,
          action: 'SIMULATION_RUN',
          entityId: activeSop.code,
          entityType: 'Impact Assessment',
          details: `Requested AI risk summary draft for ${activeSop.code} ${activeSop.previousVersion} → ${activeSop.newVersion}.`,
          sourceSystem: 'QMS',
          sourceRecordRef: activeSop.sourceRecordId,
        });
      } else {
        setAiError('Failed to generate summary from AI service.');
      }
    } catch (err: any) {
      console.error(err);
      setAiError('Network error connecting to Gemini API proxy.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleOpenSignature = (std: AffectedStandardDetail) => {
    const decision = localDecisions[std.id] || 'Requalify';
    const justification = justifications[std.id] || '';
    setSelectedStandardForSignature({
      id: std.id,
      name: std.name,
      decision,
      justification,
    });
  };

  const handleConfirmSignature = (signatureData: {
    signedBy: string;
    signatureRole: string;
    signatureHash: string;
  }) => {
    if (!selectedStandardForSignature) return;

    const decisionRecord: QaDecision = {
      standardId: selectedStandardForSignature.id,
      changeCode: activeSop.code,
      decision: selectedStandardForSignature.decision,
      justification: selectedStandardForSignature.justification,
      signedBy: signatureData.signedBy,
      signedAt: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
      signatureRole: signatureData.signatureRole,
      signatureHash: signatureData.signatureHash,
    };

    recordQaDecision(decisionRecord);
  };

  const applyTemplate = (stdId: string, template: string) => {
    setJustifications((prev) => ({
      ...prev,
      [stdId]: template,
    }));
    showToast(`Template applied for ${stdId}`);
  };

  const getRiskBadge = (tier: RiskTier) => {
    switch (tier) {
      case 'High':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            High Risk
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Medium Risk
          </span>
        );
      case 'Low':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
            <Info className="w-3.5 h-3.5 text-blue-600" />
            Low Risk
          </span>
        );
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header & SOP Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
              HERO SCENARIO
            </span>
            <span className="text-xs text-slate-500 font-mono">QMS Change Event CR-2026-0891</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <Zap className="w-6 h-6 text-blue-600 fill-blue-600" />
            <span>Change Impact Simulator</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluate downstream cascade across reference standards and commercial batches when analytical methods or SOPs change.
          </p>
        </div>

        {/* Change Event Selector & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs">
            <span className="text-xs font-medium text-slate-500">Document:</span>
            <select
              value={activeSimulationSopId}
              onChange={(e) => setActiveSimulationSopId(e.target.value)}
              className="text-xs font-bold text-slate-900 bg-transparent border-none focus:outline-none cursor-pointer"
            >
              {sops.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} ({s.previousVersion} → {s.newVersion}) - {s.title.substring(0, 32)}...
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowReportModal(true)}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Export Impact Report</span>
          </button>
        </div>
      </div>

      {/* Concise Description of What Changed */}
      <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-bold text-slate-900">
              {activeSop.code}: {activeSop.title}
            </h2>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              {activeSop.previousVersion} → {activeSop.newVersion}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
              {activeSop.changeType}
            </span>
            <SourceBadge system={activeSop.sourceSystem} recordId={activeSop.sourceRecordId} lastSynced={activeSop.lastSynced} compact />
          </div>
        </div>

        <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed font-sans">
          <strong>Change Description:</strong> {activeSop.description}
        </div>
      </div>

      {/* 3 Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Scanned */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
            Total Standards Scanned
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-slate-900">14</span>
            <span className="text-xs text-slate-500">across 3 API products</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Automated dependency walk across Biovia ELN and LabWare LIMS records
          </p>
        </div>

        {/* Affected */}
        <div className="p-5 bg-white rounded-xl border border-rose-200 shadow-2xs bg-rose-50/20">
          <span className="text-xs font-medium text-rose-700 uppercase tracking-wider block mb-1">
            Potentially Affected
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-rose-600">5</span>
            <span className="text-xs text-rose-700 font-medium">standards flagged</span>
          </div>
          <p className="text-xs text-rose-600/80 mt-2">
            2 High Risk · 2 Medium Risk · 1 Low Risk requiring QA documented decision
          </p>
        </div>

        {/* Batches */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">
            Batches in Scope
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-blue-700">7</span>
            <span className="text-xs text-slate-500">commercial batches</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            5 Released · 1 On QA Hold · 1 In Testing
          </p>
        </div>
      </div>

      {/* Visual Dependency Graph (Interactive SVG Node-Link Diagram) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Visual Dependency Graph</span>
            </h3>
            <p className="text-xs text-slate-500">
              Direct lineage from SOP/Method → Affected Standards → Downstream Commercial Batches. Hover on nodes to trace paths.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span> High Risk
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span> Medium Risk
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block"></span> Low Risk
            </span>
          </div>
        </div>

        {/* Interactive SVG Diagram */}
        <div className="w-full overflow-x-auto bg-slate-50/70 p-4 rounded-xl border border-slate-200 select-none">
          <svg
            viewBox="0 0 1000 420"
            className="w-full min-w-[850px] h-[340px]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="activeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#E11D48" stopOpacity="0.8" />
              </linearGradient>
            </defs>

            {/* Bezier Connectors from SOP to 5 Standards */}
            {/* Standard 1: RS-0003 (y: 50) */}
            <path
              d="M 210 210 C 280 210, 280 50, 360 50"
              fill="none"
              stroke={hoveredNode === 'RS-0003' || hoveredNode === 'SOP' ? '#E11D48' : '#CBD5E1'}
              strokeWidth={hoveredNode === 'RS-0003' ? '3' : '1.5'}
              strokeDasharray={hoveredNode === 'RS-0003' ? 'none' : '4,2'}
            />
            {/* Standard 2: RS-0004 (y: 130) */}
            <path
              d="M 210 210 C 280 210, 280 130, 360 130"
              fill="none"
              stroke={hoveredNode === 'RS-0004' || hoveredNode === 'SOP' ? '#E11D48' : '#CBD5E1'}
              strokeWidth={hoveredNode === 'RS-0004' ? '3' : '1.5'}
            />
            {/* Standard 3: RS-0005 (y: 210) */}
            <path
              d="M 210 210 C 280 210, 280 210, 360 210"
              fill="none"
              stroke={hoveredNode === 'RS-0005' || hoveredNode === 'SOP' ? '#F59E0B' : '#CBD5E1'}
              strokeWidth={hoveredNode === 'RS-0005' ? '3' : '1.5'}
            />
            {/* Standard 4: RS-0006 (y: 290) */}
            <path
              d="M 210 210 C 280 210, 280 290, 360 290"
              fill="none"
              stroke={hoveredNode === 'RS-0006' || hoveredNode === 'SOP' ? '#F59E0B' : '#CBD5E1'}
              strokeWidth={hoveredNode === 'RS-0006' ? '3' : '1.5'}
            />
            {/* Standard 5: RS-0008 (y: 370) */}
            <path
              d="M 210 210 C 280 210, 280 370, 360 370"
              fill="none"
              stroke={hoveredNode === 'RS-0008' || hoveredNode === 'SOP' ? '#3B82F6' : '#CBD5E1'}
              strokeWidth={hoveredNode === 'RS-0008' ? '3' : '1.5'}
            />

            {/* Bezier Connectors from Standards to Batches */}
            {/* RS-0003 -> BAT-04, BAT-06, BAT-08, BAT-10 */}
            <path
              d="M 560 50 C 640 50, 640 40, 720 40"
              fill="none"
              stroke={hoveredNode === 'RS-0003' || hoveredNode === 'BAT-ATV-24-004' ? '#E11D48' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0003' ? '2.5' : '1'}
            />
            <path
              d="M 560 50 C 640 50, 640 90, 720 90"
              fill="none"
              stroke={hoveredNode === 'RS-0003' || hoveredNode === 'BAT-ATV-24-006' ? '#E11D48' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0003' ? '2.5' : '1'}
            />
            <path
              d="M 560 50 C 640 50, 640 140, 720 140"
              fill="none"
              stroke={hoveredNode === 'RS-0003' || hoveredNode === 'BAT-ATV-24-008' ? '#E11D48' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0003' ? '2.5' : '1'}
            />
            <path
              d="M 560 50 C 640 50, 640 240, 720 240"
              fill="none"
              stroke={hoveredNode === 'RS-0003' || hoveredNode === 'BAT-ATV-24-010' ? '#E11D48' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0003' ? '2.5' : '1'}
            />

            {/* RS-0004 -> BAT-04, BAT-06, BAT-09 */}
            <path
              d="M 560 130 C 640 130, 640 40, 720 40"
              fill="none"
              stroke={hoveredNode === 'RS-0004' || hoveredNode === 'BAT-ATV-24-004' ? '#E11D48' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0004' ? '2.5' : '1'}
            />
            <path
              d="M 560 130 C 640 130, 640 190, 720 190"
              fill="none"
              stroke={hoveredNode === 'RS-0004' || hoveredNode === 'BAT-ATV-24-009' ? '#E11D48' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0004' ? '2.5' : '1'}
            />

            {/* RS-0006 -> BAT-04, BAT-08, BAT-10 */}
            <path
              d="M 560 290 C 640 290, 640 140, 720 140"
              fill="none"
              stroke={hoveredNode === 'RS-0006' || hoveredNode === 'BAT-ATV-24-008' ? '#F59E0B' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0006' ? '2.5' : '1'}
            />
            <path
              d="M 560 290 C 640 290, 640 240, 720 240"
              fill="none"
              stroke={hoveredNode === 'RS-0006' || hoveredNode === 'BAT-ATV-24-010' ? '#F59E0B' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0006' ? '2.5' : '1'}
            />

            {/* RS-0008 -> BAT-MET-24-004, BAT-MET-24-007 */}
            <path
              d="M 560 370 C 640 370, 640 290, 720 290"
              fill="none"
              stroke={hoveredNode === 'RS-0008' || hoveredNode === 'BAT-MET-24-004' ? '#3B82F6' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0008' ? '2.5' : '1'}
            />
            <path
              d="M 560 370 C 640 370, 640 340, 720 340"
              fill="none"
              stroke={hoveredNode === 'RS-0008' || hoveredNode === 'BAT-MET-24-007' ? '#3B82F6' : '#E2E8F0'}
              strokeWidth={hoveredNode === 'RS-0008' ? '2.5' : '1'}
            />

            {/* LEVEL 1: SOP Root Node */}
            <g
              transform="translate(20, 175)"
              onMouseEnter={() => setHoveredNode('SOP')}
              onMouseLeave={() => setHoveredNode(null)}
              className="cursor-pointer"
            >
              <rect
                width="190"
                height="70"
                rx="8"
                fill="#1E293B"
                stroke="#3B82F6"
                strokeWidth="2"
              />
              <text x="15" y="25" fill="#93C5FD" fontSize="11" fontFamily="monospace" fontWeight="bold">
                QMS CHANGE EVENT
              </text>
              <text x="15" y="44" fill="#FFFFFF" fontSize="13" fontFamily="sans-serif" fontWeight="bold">
                SOP-QC-014 v4
              </text>
              <text x="15" y="58" fill="#94A3B8" fontSize="10" fontFamily="sans-serif">
                Mobile Phase Buffer pH 4.2
              </text>
            </g>

            {/* LEVEL 2: Affected Standards Nodes */}
            {affectedStandards.map((std, i) => {
              const yPos = 20 + i * 80;
              const isHovered = hoveredNode === std.id;
              const strokeColor =
                std.riskTier === 'High' ? '#E11D48' : std.riskTier === 'Medium' ? '#F59E0B' : '#3B82F6';
              const bgColor =
                std.riskTier === 'High' ? '#FFF1F2' : std.riskTier === 'Medium' ? '#FFFBEB' : '#EFF6FF';

              return (
                <g
                  key={std.id}
                  transform={`translate(360, ${yPos})`}
                  onMouseEnter={() => setHoveredNode(std.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  className="cursor-pointer"
                >
                  <rect
                    width="200"
                    height="58"
                    rx="6"
                    fill={isHovered ? '#FFFFFF' : bgColor}
                    stroke={strokeColor}
                    strokeWidth={isHovered ? '2.5' : '1.5'}
                  />
                  <text x="12" y="20" fill={strokeColor} fontSize="11" fontFamily="monospace" fontWeight="bold">
                    {std.id} · {std.riskTier} Risk
                  </text>
                  <text x="12" y="36" fill="#0F172A" fontSize="11" fontFamily="sans-serif" fontWeight="600">
                    {std.name.length > 24 ? std.name.substring(0, 24) + '...' : std.name}
                  </text>
                  <text x="12" y="49" fill="#64748B" fontSize="9" fontFamily="monospace">
                    Lot: {std.lot}
                  </text>
                </g>
              );
            })}

            {/* LEVEL 3: Batches in Scope Nodes */}
            {[
              { id: 'BAT-ATV-24-004', y: 15, status: 'Released', color: '#059669' },
              { id: 'BAT-ATV-24-006', y: 65, status: 'Released', color: '#059669' },
              { id: 'BAT-ATV-24-008', y: 115, status: 'Released', color: '#059669' },
              { id: 'BAT-ATV-24-009', y: 165, status: 'On QA Hold', color: '#D97706' },
              { id: 'BAT-ATV-24-010', y: 215, status: 'In Testing', color: '#7C3AED' },
              { id: 'BAT-MET-24-004', y: 265, status: 'Released', color: '#059669' },
              { id: 'BAT-MET-24-007', y: 315, status: 'Released', color: '#059669' },
            ].map((batch) => {
              const isHovered = hoveredNode === batch.id;
              return (
                <g
                  key={batch.id}
                  transform={`translate(720, ${batch.y})`}
                  onMouseEnter={() => setHoveredNode(batch.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  className="cursor-pointer"
                >
                  <rect
                    width="190"
                    height="42"
                    rx="6"
                    fill={isHovered ? '#F8FAFC' : '#FFFFFF'}
                    stroke={batch.color}
                    strokeWidth={isHovered ? '2' : '1'}
                  />
                  <text x="12" y="18" fill="#0F172A" fontSize="11" fontFamily="monospace" fontWeight="bold">
                    {batch.id}
                  </text>
                  <text x="12" y="32" fill={batch.color} fontSize="10" fontFamily="sans-serif" fontWeight="600">
                    Status: {batch.status}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* AI Draft Risk Summary Section */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900">AI Risk Analysis Assistant (Gemini)</h3>
            </div>
            <p className="text-xs text-slate-500">
              Generates an objective, plain-language risk assessment draft based solely on on-screen analytical parameters.
            </p>
          </div>

          <button
            onClick={handleGenerateAiSummary}
            disabled={isGeneratingAi}
            className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 rounded-lg shadow-xs transition-colors flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isGeneratingAi ? 'Drafting Analysis...' : 'Draft Risk Summary'}</span>
          </button>
        </div>

        {aiError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
            {aiError}
          </div>
        )}

        {aiSummary && (
          <div className="p-4 bg-purple-50/50 rounded-xl border border-purple-200/80 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-800 bg-purple-100 px-2 py-0.5 rounded">
                AI-generated draft – requires QA review
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(aiSummary);
                  showToast('AI draft copied to clipboard');
                }}
                className="text-xs text-purple-700 hover:text-purple-900 flex items-center gap-1 font-medium cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Draft</span>
              </button>
            </div>

            <div className="text-xs text-slate-800 leading-relaxed whitespace-pre-line font-sans">
              {aiSummary}
            </div>

            <div className="text-[11px] text-slate-500 italic border-t border-purple-200/60 pt-2">
              <strong>GMP Notice:</strong> Morphisum does not decide whether requalification is needed. This draft is provided solely for QA evaluation and must be confirmed via electronic signature.
            </div>
          </div>
        )}
      </div>

      {/* Ranked Table of Affected Standards & QA Decision Panel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <span>Ranked Impact & QA Disposition Console</span>
            </h3>
            <p className="text-xs text-slate-500">
              Select standard disposition (Requalify / Retain with justification / Discard / Defer) and execute 21 CFR Part 11 e-signature.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
            {Object.keys(qaDecisions).filter((k) => k.startsWith('SOP-QC-014')).length} of 5 Signed
          </span>
        </div>

        {/* Affected Standards Cards */}
        <div className="space-y-4">
          {affectedStandards.map((std) => {
            const decisionKey = `SOP-QC-014_${std.id}`;
            const existingDecision = qaDecisions[decisionKey];
            const currentDecision = localDecisions[std.id] || 'Requalify';
            const currentJustification = justifications[std.id] || '';

            return (
              <div
                key={std.id}
                className={`p-5 rounded-xl border transition-all ${
                  existingDecision
                    ? 'bg-slate-50/60 border-slate-200'
                    : std.riskTier === 'High'
                    ? 'bg-white border-rose-300 shadow-xs'
                    : 'bg-white border-slate-200 shadow-2xs'
                }`}
              >
                {/* Standard Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-blue-700">{std.id}</span>
                    <span className="text-sm font-bold text-slate-900">{std.name}</span>
                    <span className="text-xs text-slate-500 font-mono">Lot: {std.lot}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getRiskBadge(std.riskTier)}
                    <span className="text-xs font-mono text-slate-500">Retest: {std.retestDate}</span>
                  </div>
                </div>

                {/* Plain-Language Reason */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed mb-4">
                  <strong>Impact Root Cause:</strong> {std.reason}
                </div>

                {/* If already signed, show signed badge */}
                {existingDecision ? (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold text-emerald-900">
                          QA Decision Documented: {existingDecision.decision}
                        </span>
                        <span className="text-[11px] font-mono text-emerald-700">
                          by {existingDecision.signedBy} ({existingDecision.signedAt})
                        </span>
                      </div>
                      <p className="text-emerald-800 italic">"{existingDecision.justification}"</p>
                    </div>

                    <div className="shrink-0 text-right font-mono text-[11px] text-emerald-700">
                      {existingDecision.signatureHash}
                    </div>
                  </div>
                ) : (
                  /* Interactive QA Decision Form */
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-700">Select Disposition:</span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(['Requalify', 'Retain with justification', 'Discard', 'Defer'] as DecisionOption[]).map((opt) => (
                            <button
                              key={opt}
                              onClick={() =>
                                setLocalDecisions((prev) => ({
                                  ...prev,
                                  [std.id]: opt,
                                }))
                              }
                              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                                currentDecision === opt
                                  ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Quick Rationale Templates */}
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-slate-400 text-[11px]">Templates:</span>
                        <button
                          onClick={() =>
                            applyTemplate(
                              std.id,
                              'Tailing factor exceeds 1.30 under new pH 4.2 buffer. Requalification protocol required before testing subsequent commercial batch.'
                            )
                          }
                          className="px-2 py-0.5 text-[11px] bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded cursor-pointer"
                        >
                          Requalify Protocol
                        </button>
                        <button
                          onClick={() =>
                            applyTemplate(
                              std.id,
                              'Historical 6-month stability data confirms peak retention invariance; retain under documented stability justification.'
                            )
                          }
                          className="px-2 py-0.5 text-[11px] bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded cursor-pointer"
                        >
                          Retain Justification
                        </button>
                      </div>
                    </div>

                    {/* Justification Textarea */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Risk-Based QA Justification (Stored with 21 CFR Part 11 Electronic Signature):
                      </label>
                      <textarea
                        rows={2}
                        value={currentJustification}
                        onChange={(e) =>
                          setJustifications((prev) => ({
                            ...prev,
                            [std.id]: e.target.value,
                          }))
                        }
                        placeholder="Document the scientific and risk-based rationale for this standard disposition..."
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* e-Signature Button */}
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Info className="w-3.5 h-3.5 text-blue-500" />
                        Signature records legal intent and timestamps decision into GMP Audit Trail.
                      </span>

                      <button
                        onClick={() => handleOpenSignature(std)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileCheck className="w-4 h-4" />
                        <span>Sign & Record Decision</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Batches in Scope List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Batches in Scope ({batchesInScope.length} commercial lots)
          </h3>
          <p className="text-xs text-slate-500">
            Batches released or in testing using the affected chromatographic standards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {batchesInScope.map((b) => (
            <div key={b.id} className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-slate-900">{b.batchNumber}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    b.releaseStatus === 'Released'
                      ? 'bg-emerald-100 text-emerald-800'
                      : b.releaseStatus === 'On QA Hold'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-purple-100 text-purple-800'
                  }`}
                >
                  {b.releaseStatus}
                </span>
              </div>
              <p className="text-slate-600 font-medium">{b.product}</p>
              <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-200">
                <span>Assay: {b.assayResult}%</span>
                <span>Mfg: {b.manufacturingDate}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Signature Modal */}
      {selectedStandardForSignature && (
        <SignatureModal
          isOpen={true}
          onClose={() => setSelectedStandardForSignature(null)}
          standardId={selectedStandardForSignature.id}
          standardName={selectedStandardForSignature.name}
          changeCode={activeSop.code}
          decision={selectedStandardForSignature.decision}
          justification={selectedStandardForSignature.justification}
          onConfirmSignature={handleConfirmSignature}
        />
      )}

      {/* Printable Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Actions Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0 no-print">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  QA Change Impact Assessment Report (Formal Summary)
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  onClick={() => setShowReportModal(false)}
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Printable Document View */}
            <div className="p-8 space-y-6 overflow-y-auto text-slate-900">
              <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
                <div>
                  <h1 className="text-lg font-bold tracking-tight">MORPHISUM GMP QUALITY ASSURANCE</h1>
                  <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    Change Impact Assessment & Reference Standard Disposition Report
                  </h2>
                </div>
                <div className="text-right text-xs font-mono">
                  <p><strong>REPORT ID:</strong> CIA-2026-0891</p>
                  <p><strong>DATE:</strong> {new Date().toISOString().substring(0, 10)}</p>
                  <p><strong>CLASSIFICATION:</strong> 21 CFR Part 11 Regulated</p>
                </div>
              </div>

              {/* Scope */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                  <span className="text-slate-500 block mb-0.5">Change Control Reference</span>
                  <span className="font-bold text-slate-900">CR-2026-0891 ({activeSop.code} v3 → v4)</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                  <span className="text-slate-500 block mb-0.5">Change Type</span>
                  <span className="font-bold text-slate-900">{activeSop.changeType}</span>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="p-4 bg-slate-100 rounded text-xs space-y-1">
                <p><strong>Analytical Scope Summary:</strong> 14 reference standards scanned across LIMS and ELN registries. 5 standards identified with direct chromatographic parameter coupling. 7 commercial batch lots identified in retrospective scope.</p>
              </div>

              {/* Standard Dispositions Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider mb-2">Documented QA Dispositions</h4>
                <table className="w-full text-xs text-left border border-slate-300">
                  <thead className="bg-slate-100 border-b border-slate-300">
                    <tr>
                      <th className="p-2 border-r border-slate-300">Standard ID</th>
                      <th className="p-2 border-r border-slate-300">Name & Lot</th>
                      <th className="p-2 border-r border-slate-300">Risk Tier</th>
                      <th className="p-2 border-r border-slate-300">QA Decision</th>
                      <th className="p-2 border-r border-slate-300">Justification</th>
                      <th className="p-2">e-Signature</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {affectedStandards.map((std) => {
                      const decision = qaDecisions[`SOP-QC-014_${std.id}`];
                      return (
                        <tr key={std.id}>
                          <td className="p-2 font-mono font-bold border-r border-slate-200">{std.id}</td>
                          <td className="p-2 border-r border-slate-200">{std.name} ({std.lot})</td>
                          <td className="p-2 border-r border-slate-200 font-semibold">{std.riskTier}</td>
                          <td className="p-2 border-r border-slate-200 font-bold">
                            {decision?.decision || localDecisions[std.id] || 'Pending'}
                          </td>
                          <td className="p-2 border-r border-slate-200 text-[11px]">
                            {decision?.justification || justifications[std.id]}
                          </td>
                          <td className="p-2 font-mono text-[11px]">
                            {decision ? `${decision.signedBy} (${decision.signedAt})` : 'Pending Signature'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Sign-off Block */}
              <div className="pt-6 border-t border-slate-300 grid grid-cols-2 gap-8 text-xs">
                <div>
                  <p className="font-bold">Reviewed by QA Operations:</p>
                  <p className="mt-4 font-mono">Rachel Vance, QA Validation Specialist</p>
                  <p className="text-slate-500 text-[11px]">Electronic Signature Authenticated</p>
                </div>
                <div>
                  <p className="font-bold">Verified by Lead Auditor:</p>
                  <p className="mt-4 font-mono">Arthur Pendelton, Lead GMP Auditor</p>
                  <p className="text-slate-500 text-[11px]">Traceability Lineage Verified</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
