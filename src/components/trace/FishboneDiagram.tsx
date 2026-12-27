import React, { useState } from 'react';
import {
  FishboneAnalysis,
  FishboneCategoryKey,
} from '../../types/trace';
import { useApp } from '../../context/AppContext';
import {
  Plus,
  Flag,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  GitBranch,
  Layers,
} from 'lucide-react';

const CATEGORY_META: {
  key: FishboneCategoryKey;
  label: string;
  subtitle: string;
  position: 'top' | 'bottom';
  colIndex: number;
}[] = [
  { key: 'Man', label: 'Man (People)', subtitle: 'Training, shift handover, execution', position: 'top', colIndex: 0 },
  { key: 'Machine', label: 'Machine (Equipment)', subtitle: 'Hardware, calibration, maintenance', position: 'top', colIndex: 1 },
  { key: 'Method', label: 'Method (Process)', subtitle: 'SOP, MBR, sequence, controls', position: 'top', colIndex: 2 },
  { key: 'Material', label: 'Material', subtitle: 'Inputs, solvents, foil, intermediates', position: 'bottom', colIndex: 0 },
  { key: 'Measurement', label: 'Measurement', subtitle: 'Testing, sampling, sensors, gauges', position: 'bottom', colIndex: 1 },
  { key: 'Environment', label: 'Environment', subtitle: 'HVAC, light, ambient conditions', position: 'bottom', colIndex: 2 },
];

function wrapLabel(text: string, maxChars: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
    if (lines.length === 2) break;
  }
  if (current && lines.length < 2) {
    lines.push(current);
  }
  if (lines.length === 2 && text.length > maxChars * 2) {
    lines[1] = lines[1].slice(0, Math.max(0, maxChars - 1)) + '…';
  }
  return lines;
}

export const FishboneDiagram: React.FC = () => {
  const {
    fishboneAnalyses,
    selectedFishboneId,
    setSelectedFishboneId,
    selectedQualitySiteId,
    setSelectedQualitySiteId,
    toggleFishboneRootCause,
    addFishboneCause,
    setSelectedTraceBatchId,
    setSelectedQualityTab,
  } = useApp();

  const [addingCategory, setAddingCategory] = useState<FishboneCategoryKey | null>(null);
  const [newCause, setNewCause] = useState('');
  const [newEvidence, setNewEvidence] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<FishboneCategoryKey | 'All'>('All');

  const visibleAnalyses =
    selectedQualitySiteId === 'All'
      ? fishboneAnalyses
      : fishboneAnalyses.filter((f) => f.siteId === selectedQualitySiteId);

  if (visibleAnalyses.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
        <GitBranch className="w-8 h-8 text-slate-300 mx-auto" />
        <h3 className="text-sm font-bold text-slate-900">
          No active Fishbone (6M) investigations at this site
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          There are currently no open root-cause diagrams logged for the selected facility.
        </p>
        <button
          onClick={() => setSelectedQualitySiteId('All')}
          className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer hover:bg-slate-800"
        >
          View all sites
        </button>
      </div>
    );
  }

  const analysis: FishboneAnalysis =
    visibleAnalyses.find((f) => f.id === selectedFishboneId) || visibleAnalyses[0];

  if (!analysis) return null;

  const totalCauses = CATEGORY_META.reduce(
    (sum, cat) => sum + (analysis.categories[cat.key]?.length || 0),
    0
  );
  const rootCauseCount = CATEGORY_META.reduce(
    (sum, cat) =>
      sum + (analysis.categories[cat.key]?.filter((c) => c.isRootCause).length || 0),
    0
  );

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingCategory || !newCause.trim()) return;
    addFishboneCause(analysis.id, addingCategory, newCause, newEvidence);
    setNewCause('');
    setNewEvidence('');
    setAddingCategory(null);
  };

  // SVG Layout Coordinates
  const spineY = 230;
  const spineStartX = 40;
  const spineEndX = 740;
  const topBoneRoots = [240, 460, 680];
  const bottomBoneRoots = [240, 460, 680];
  const topTipXOffset = -110;
  const bottomTipXOffset = -110;
  const topTipY = 58;
  const bottomTipY = 402;

  const effectLines = wrapLabel(analysis.problemStatement, 24);

  return (
    <div className="space-y-6">
      {/* Selector & Summary Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold uppercase tracking-wider">
                <GitBranch className="w-3.5 h-3.5" />
                Ishikawa (6M) Root-Cause Analysis
              </span>
              <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {analysis.id}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                {analysis.areaType}
              </span>
              {analysis.cfrCitation && (
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                  {analysis.cfrCitation}
                </span>
              )}
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                  analysis.status === 'Confirmed'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {analysis.status}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">{analysis.title}</h3>
            <p className="text-xs text-slate-500 font-medium">
              {analysis.siteName}
              {analysis.ichReference ? ` · ${analysis.ichReference}` : ''}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
              {analysis.problemStatement}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {analysis.batchId && (
              <button
                onClick={() => setSelectedTraceBatchId(analysis.batchId!)}
                className="px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-semibold font-mono cursor-pointer transition-colors"
              >
                Batch: {analysis.batchId}
              </button>
            )}
            {analysis.linkedCapaId && (
              <button
                onClick={() => setSelectedQualityTab('capa')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>{analysis.linkedCapaId}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Investigation Switcher Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">
            Switch Case:
          </span>
          {visibleAnalyses.map((item) => {
            const isSelected = item.id === analysis.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedFishboneId(item.id);
                  setActiveCategoryFilter('All');
                  setAddingCategory(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span className="font-mono text-[11px]">{item.id}</span>
                <span className={`text-[11px] ${isSelected ? 'text-blue-200' : 'text-slate-500'}`}>
                  {item.areaType}
                </span>
              </button>
            );
          })}
          <div className="ml-auto flex flex-wrap items-center gap-3 text-[11px] text-slate-600 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              {rootCauseCount} Root {rootCauseCount === 1 ? 'Cause' : 'Causes'} Flagged
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              {totalCauses} Total Factors
            </span>
          </div>
        </div>
      </div>

      {/* Interactive SVG Fishbone Diagram */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-x-auto">
        <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
          <span className="text-xs font-bold text-slate-800">
            Visual 6M Cause-and-Effect Map (Click any category bone to filter below)
          </span>
          <span className="text-[11px] text-slate-500">
            Source: {analysis.sourceType} ({analysis.sourceRefId}) · Owner: {analysis.owner}
          </span>
        </div>

        <div className="p-4 min-w-[920px]">
          <svg
            viewBox="0 0 980 460"
            className="w-full h-auto block"
            role="img"
            aria-label={`Fishbone diagram for ${analysis.title}`}
          >
            {/* Subtle background grid bands */}
            <rect x="0" y="0" width="980" height="460" fill="#ffffff" rx="8" />

            {/* Central Horizontal Spine */}
            <line
              x1={spineStartX}
              y1={spineY}
              x2={spineEndX}
              y2={spineY}
              stroke="#1e293b"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <polygon
              points={`${spineEndX},${spineY - 8} ${spineEndX + 16},${spineY} ${spineEndX},${spineY + 8}`}
              fill="#1e293b"
            />

            {/* Tail Triangle */}
            <polygon
              points={`${spineStartX - 18},${spineY - 18} ${spineStartX + 4},${spineY} ${spineStartX - 18},${spineY + 18}`}
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="1.5"
            />

            {/* Effect / Problem Statement Head */}
            <g transform={`translate(${spineEndX + 20}, ${spineY - 58})`}>
              <rect
                x="0"
                y="0"
                width="205"
                height="116"
                rx="12"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="2"
              />
              <text
                x="14"
                y="24"
                fill="#fb7185"
                fontSize="11"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                EFFECT / ISSUE
              </text>
              <text
                x="14"
                y="42"
                fill="#e2e8f0"
                fontSize="11"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                {analysis.batchId || analysis.sourceRefId}
              </text>
              {effectLines.map((line, i) => (
                <text
                  key={i}
                  x="14"
                  y={66 + i * 18}
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {line}
                </text>
              ))}
              <text
                x="14"
                y="104"
                fill="#94a3b8"
                fontSize="11"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {rootCauseCount} confirmed root {rootCauseCount === 1 ? 'cause' : 'causes'}
              </text>
            </g>

            {/* 6 Diagonal Category Bones + Horizontal Sub-causes */}
            {CATEGORY_META.map((cat) => {
              const isTop = cat.position === 'top';
              const rootX = isTop ? topBoneRoots[cat.colIndex] : bottomBoneRoots[cat.colIndex];
              const tipX = rootX + (isTop ? topTipXOffset : bottomTipXOffset);
              const tipY = isTop ? topTipY : bottomTipY;
              const causes = analysis.categories[cat.key] || [];
              const hasRootCause = causes.some((c) => c.isRootCause);
              const isActive = activeCategoryFilter === cat.key;

              const strokeColor = hasRootCause ? '#e11d48' : isActive ? '#2563eb' : '#475569';
              const pillFill = isActive
                ? '#2563eb'
                : hasRootCause
                ? '#fff1f2'
                : '#f1f5f9';
              const pillStroke = isActive
                ? '#1d4ed8'
                : hasRootCause
                ? '#fecdd3'
                : '#cbd5e1';
              const pillText = isActive
                ? '#ffffff'
                : hasRootCause
                ? '#be123c'
                : '#1e293b';

              return (
                <g
                  key={cat.key}
                  onClick={() =>
                    setActiveCategoryFilter((prev) => (prev === cat.key ? 'All' : cat.key))
                  }
                  className="cursor-pointer"
                >
                  {/* Diagonal Bone */}
                  <line
                    x1={tipX}
                    y1={tipY}
                    x2={rootX}
                    y2={spineY}
                    stroke={strokeColor}
                    strokeWidth={hasRootCause || isActive ? 3 : 2.2}
                    strokeLinecap="round"
                  />
                  {/* Connector dot on spine */}
                  <circle cx={rootX} cy={spineY} r="4.5" fill={strokeColor} />

                  {/* Category Header Box */}
                  <rect
                    x={tipX - 66}
                    y={isTop ? 12 : bottomTipY + 8}
                    width="132"
                    height="36"
                    rx="8"
                    fill={pillFill}
                    stroke={pillStroke}
                    strokeWidth="1.5"
                  />
                  <text
                    x={tipX}
                    y={isTop ? 35 : bottomTipY + 31}
                    textAnchor="middle"
                    fill={pillText}
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {cat.key} ({causes.length})
                  </text>

                  {/* Sub-cause horizontal branches (up to 3 shown cleanly in SVG) */}
                  {causes.slice(0, 3).map((causeItem, cIdx) => {
                    const t = 0.28 + cIdx * 0.28;
                    const bx = tipX + (rootX - tipX) * t;
                    const by = tipY + (spineY - tipY) * t;
                    const branchLen = 104;
                    const lineStartX = bx - branchLen;
                    const labelLines = wrapLabel(causeItem.cause, 20);
                    return (
                      <g key={causeItem.id}>
                        <line
                          x1={lineStartX}
                          y1={by}
                          x2={bx}
                          y2={by}
                          stroke={causeItem.isRootCause ? '#e11d48' : '#94a3b8'}
                          strokeWidth={causeItem.isRootCause ? 2.2 : 1.4}
                        />
                        <circle
                          cx={bx}
                          cy={by}
                          r={causeItem.isRootCause ? 4 : 3}
                          fill={causeItem.isRootCause ? '#e11d48' : '#64748b'}
                        />
                        <text
                          x={lineStartX + 4}
                          y={by - (labelLines.length > 1 ? 15 : 5)}
                          fill={causeItem.isRootCause ? '#9f1239' : '#334155'}
                          fontSize="11"
                          fontWeight={causeItem.isRootCause ? '700' : '500'}
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {labelLines.map((ln, lIdx) => (
                            <tspan key={lIdx} x={lineStartX + 2} dy={lIdx === 0 ? 0 : 12}>
                              {causeItem.isRootCause && lIdx === 0 ? '● ' : ''}
                              {ln}
                            </tspan>
                          ))}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Paired 5-Why Root-Cause Chain (ICH Q9 / Q10) */}
      {analysis.fiveWhyChain && analysis.fiveWhyChain.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-2xs p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Paired 5-Why Root-Cause Chain
              </h4>
              <p className="text-[11px] text-slate-500">
                Structured per ICH Q9 (Quality Risk Management) &amp; ICH Q10 (PQS) — links the 6M diagram to the systemic CAPA fix
              </p>
            </div>
            {analysis.cfrCitation && (
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                FDA Ref: {analysis.cfrCitation}
              </span>
            )}
          </div>
          <ol className="space-y-2">
            {analysis.fiveWhyChain.map((step, idx) => {
              const parts = step.split('→');
              const question = parts[0]?.trim() || step;
              const answer = parts.slice(1).join('→').trim();
              const isFinal = idx === analysis.fiveWhyChain!.length - 1;
              return (
                <li
                  key={idx}
                  className={`flex items-start gap-3 p-3 rounded-lg border text-xs ${
                    isFinal
                      ? 'bg-rose-50/70 border-rose-200'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 font-mono ${
                      isFinal
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-900 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="font-semibold text-slate-800">{question}</div>
                    {answer && (
                      <div className={isFinal ? 'text-rose-900 font-semibold' : 'text-slate-600'}>
                        → {answer}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Category Filter Reset */}
      {activeCategoryFilter !== 'All' && (
        <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-xs">
          <span className="text-blue-900 font-semibold">
            Filtered to category: <span className="font-mono">{activeCategoryFilter}</span>
          </span>
          <button
            onClick={() => setActiveCategoryFilter('All')}
            className="text-blue-700 font-bold hover:underline cursor-pointer"
          >
            Show all 6M categories
          </button>
        </div>
      )}

      {/* Interactive 6M Factor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {CATEGORY_META.filter(
          (cat) => activeCategoryFilter === 'All' || activeCategoryFilter === cat.key
        ).map((cat) => {
          const causes = analysis.categories[cat.key] || [];
          const hasRoot = causes.some((c) => c.isRootCause);
          return (
            <div
              key={cat.key}
              className={`bg-white rounded-xl border shadow-2xs p-4 flex flex-col justify-between gap-3 ${
                hasRoot ? 'border-rose-200' : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span>{cat.label}</span>
                      {hasRoot && (
                        <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                          Root
                        </span>
                      )}
                    </h4>
                    <p className="text-[11px] text-slate-500">{cat.subtitle}</p>
                  </div>
                  <button
                    onClick={() => setAddingCategory(addingCategory === cat.key ? null : cat.key)}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                    title={`Add ${cat.key} cause`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Add cause inline form */}
                {addingCategory === cat.key && (
                  <form
                    onSubmit={handleAddSubmit}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <input
                      type="text"
                      value={newCause}
                      onChange={(e) => setNewCause(e.target.value)}
                      placeholder={`Potential ${cat.key.toLowerCase()} cause...`}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <input
                      type="text"
                      value={newEvidence}
                      onChange={(e) => setNewEvidence(e.target.value)}
                      placeholder="Observation or evidence (optional)"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setAddingCategory(null)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1 text-[11px] font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-md cursor-pointer"
                      >
                        Add Factor
                      </button>
                    </div>
                  </form>
                )}

                {/* Existing causes */}
                <div className="space-y-2">
                  {causes.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-2">No factors logged yet.</p>
                  ) : (
                    causes.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-lg border text-xs space-y-1.5 transition-colors ${
                          item.isRootCause
                            ? 'bg-rose-50/80 border-rose-200'
                            : 'bg-slate-50 border-slate-200/80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`font-semibold leading-snug ${
                              item.isRootCause ? 'text-rose-900' : 'text-slate-800'
                            }`}
                          >
                            {item.cause}
                          </span>
                          <button
                            onClick={() => toggleFishboneRootCause(analysis.id, cat.key, item.id)}
                            className={`px-2 py-0.5 rounded text-[11px] font-bold shrink-0 inline-flex items-center gap-1 border cursor-pointer transition-colors ${
                              item.isRootCause
                                ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                            }`}
                            title="Toggle confirmed root cause"
                          >
                            {item.isRootCause ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                Root
                              </>
                            ) : (
                              <>
                                <Flag className="w-3 h-3" />
                                Flag
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed flex items-start gap-1.5">
                          <AlertCircle className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                          <span>{item.evidence}</span>
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
