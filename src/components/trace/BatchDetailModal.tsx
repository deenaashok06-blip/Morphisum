import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LIFECYCLE_STAGES } from '../../data/traceData';
import { SourceBadge } from '../common/SourceBadge';
import {
  X,
  Boxes,
  MapPin,
  Clock,
  ShieldAlert,
  AlertTriangle,
  GitCommit,
  CheckCircle2,
  Calendar,
  Layers,
  FileText,
  Activity,
  ArrowRight,
  ExternalLink,
  Snowflake,
  Send,
  UserCheck,
  GitBranch,
  ClipboardCheck,
} from 'lucide-react';

export const BatchDetailModal: React.FC = () => {
  const {
    selectedTraceBatchId,
    setSelectedTraceBatchId,
    traceBatches,
    stabilityStudies,
    retainSamples,
    escalateStuckBatch,
    updateBatchStatus,
    openLineageModal,
    oosInvestigations,
    capaRecords,
    auditWalks,
    fishboneAnalyses,
    openQualityHub,
    jumpToSopVariation,
  } = useApp();

  const [escalationInput, setEscalationInput] = useState('');
  const [showEscalateBox, setShowEscalateBox] = useState(false);

  if (!selectedTraceBatchId) return null;

  const batch = traceBatches.find((b) => b.id === selectedTraceBatchId);
  if (!batch) return null;

  const stageMeta = LIFECYCLE_STAGES.find((s) => s.id === batch.stage);
  const relatedStability = stabilityStudies.filter(
    (s) => s.batchId === batch.id || (batch.stabilityStudyIds && batch.stabilityStudyIds.includes(s.id))
  );
  const relatedRetain = retainSamples.find(
    (r) => r.batchId === batch.id || r.id === batch.retainSampleId
  );

  // Genealogy Lookups
  const parentBatches = traceBatches.filter((b) => batch.parentBatchIds.includes(b.id));
  const childBatches = traceBatches.filter((b) => batch.childBatchIds.includes(b.id));

  // Linked Quality & Investigations
  const linkedOos = oosInvestigations.filter((o) => o.batchId === batch.id);
  const linkedCapas = capaRecords.filter((c) => c.batchId === batch.id);
  const linkedFishbones = fishboneAnalyses.filter((f) => f.batchId === batch.id);
  const linkedFindings = auditWalks.flatMap((a) =>
    a.findings
      .filter((f) => f.linkedBatchId === batch.id)
      .map((f) => ({ ...f, auditId: a.id, auditType: a.auditType, siteId: a.siteId }))
  );
  const hasQualityLinks =
    linkedOos.length > 0 ||
    linkedCapas.length > 0 ||
    linkedFishbones.length > 0 ||
    linkedFindings.length > 0;

  const handleEscalateSubmit = () => {
    if (!escalationInput.trim()) return;
    escalateStuckBatch(batch.id, escalationInput.trim());
    setEscalationInput('');
    setShowEscalateBox(false);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedTraceBatchId(null);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b2545]/55 backdrop-blur-xs animate-in fade-in duration-100"
    >
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200/90 w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 bg-[#f6f9f9] flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono tabular-nums font-bold text-base text-[#0b7a72]">
                {batch.id}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-base font-bold text-[#0b2545]">
                {batch.materialName}
              </span>
              <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
                · {batch.project}
              </span>
              <span
                className={`text-xs font-semibold whitespace-nowrap ${
                  batch.status === 'Released'
                    ? 'text-[#0b7a72]'
                    : batch.status === 'Quarantine'
                    ? 'text-amber-700'
                    : batch.status === 'On hold'
                    ? 'text-rose-700'
                    : 'text-[#0b2545]'
                }`}
              >
                · {batch.status}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
              <span>Stage {batch.stage}: {stageMeta?.name}</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 font-sans">
                <MapPin className="w-3.5 h-3.5 text-[#0b7a72] shrink-0" />
                {batch.currentLocation.siteName} ({batch.currentLocation.room})
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedTraceBatchId(null)}
            aria-label="Close batch detail"
            className="p-1.5 text-slate-400 hover:text-[#0b2545] rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {/* Prominent Stuck Banner if Stuck */}
          {batch.isStuck && (
            <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-150">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <div className="p-1.5 bg-rose-600 text-white rounded-lg shrink-0 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-xs font-bold text-rose-950 uppercase tracking-wide break-words">
                        CRITICAL BOTTLENECK: {batch.stuckInfo?.reason}
                      </h4>
                      <span className="px-2 py-0.5 bg-rose-200/80 text-rose-900 rounded font-mono font-bold text-[11px] whitespace-nowrap">
                        Stuck {batch.stuckInfo?.daysStuck}d
                      </span>
                    </div>
                    <p className="text-xs text-rose-900 mt-1 leading-snug">
                      <strong>Next Action Required:</strong> {batch.stuckInfo?.nextAction}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] text-rose-800 font-mono">
                      <span>Owner: <strong>{batch.stuckInfo?.ownerName}</strong> ({batch.stuckInfo?.ownerRole})</span>
                      {batch.stuckInfo?.escalatedTo && (
                        <span>· Escalated To: <strong>{batch.stuckInfo?.escalatedTo}</strong></span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowEscalateBox(!showEscalateBox)}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  {showEscalateBox ? 'Cancel' : 'Escalate Action'}
                </button>
              </div>

              {/* Interactive Escalation Input Box */}
              {showEscalateBox && (
                <div className="pt-2 border-t border-rose-200 flex items-center gap-2">
                  <input
                    type="text"
                    value={escalationInput}
                    onChange={(e) => setEscalationInput(e.target.value)}
                    placeholder="Enter immediate action directive or QA / EHS escalation memo..."
                    className="flex-1 px-3 py-2 bg-white border border-rose-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-rose-500"
                  />
                  <button
                    onClick={handleEscalateSubmit}
                    className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Log & Escalate</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Hairline-divided Quick Specifications Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 py-4 border-y border-slate-200/80 gap-y-4 lg:gap-y-0 lg:divide-x lg:divide-slate-200/80">
            <div className="lg:pr-5 min-w-0">
              <span className="text-slate-500 block text-xs">Quantity &amp; scale</span>
              <span className="font-mono tabular-nums font-bold text-lg text-[#0b2545] block mt-0.5">
                {batch.quantity.toLocaleString()} {batch.unit}
              </span>
              <span className="text-[11px] text-slate-500 block font-mono truncate">{batch.materialType.replace('_', ' ')}</span>
            </div>

            <div className="lg:px-5 min-w-0">
              <span className="text-slate-500 block text-xs">OEB containment</span>
              <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
                <span
                  className={`font-mono tabular-nums font-bold text-lg ${
                    batch.oebBand >= 4 ? 'text-rose-700' : 'text-[#0b2545]'
                  }`}
                >
                  OEB {batch.oebBand}
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  max {batch.currentLocation.maxOebBand || 4}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 block truncate" title={batch.hazardNote}>
                {batch.hazardNote}
              </span>
            </div>

            <div className="lg:px-5 min-w-0">
              <span className="text-slate-500 block text-xs">Stage duration</span>
              <span className="font-mono tabular-nums font-bold text-lg text-[#0b2545] block mt-0.5">
                {batch.daysInStage} <span className="text-xs font-normal text-slate-500">days</span>
              </span>
              <span className="text-[11px] text-slate-500 block font-mono">In {batch.dateEnteredStage}</span>
            </div>

            <div className="lg:pl-5 min-w-0">
              <span className="text-slate-500 block text-xs">Hold-time limit</span>
              <span className="font-mono tabular-nums font-bold text-lg text-[#0b2545] block mt-0.5">
                {batch.holdTimeLimitDays ? `${batch.holdTimeLimitDays} days` : 'N/A'}
              </span>
              <span
                className={`text-[11px] font-semibold block ${
                  batch.holdTimeLimitDays && batch.daysInStage >= batch.holdTimeLimitDays * 0.75
                    ? 'text-amber-700'
                    : 'text-[#0b7a72]'
                }`}
              >
                {batch.holdTimeLimitDays
                  ? `${batch.holdTimeLimitDays - batch.daysInStage}d remaining`
                  : 'Ambient stability'}
              </span>
            </div>
          </div>

          {/* Storage & Handling Precautions */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] text-slate-500 font-bold uppercase block">Storage Condition & Spec</span>
              <span className="font-medium text-slate-800">{batch.storageCondition}</span>
            </div>
            <div className="text-xs font-mono text-slate-600 shrink-0">
              Expected Exit: <strong>{batch.expectedExitDate}</strong>
            </div>
          </div>

          {/* Interactive Genealogy Tree (Forward & Backward) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex flex-wrap items-center justify-between gap-2">
              <span>Interactive Material Genealogy</span>
              <span className="text-[11px] font-mono text-slate-500">MES / ELN Lot Genealogy</span>
            </h4>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Parents */}
              <div className="flex-1 min-w-0 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Upstream Parents ({batch.parentBatchIds.length})
                </span>
                {batch.parentBatchIds.length === 0 ? (
                  <div className="p-2.5 text-center text-slate-400 bg-white rounded-lg border border-dashed border-slate-200 text-xs">
                    Raw Starting Material
                  </div>
                ) : (
                  batch.parentBatchIds.map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setSelectedTraceBatchId(pid)}
                      className="w-full p-2.5 bg-white hover:bg-[#f0f8f7] hover:border-[#0b7a72]/50 rounded-lg border border-slate-200 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 min-w-0"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-[#0b7a72] block text-xs truncate">{pid}</span>
                        <span className="text-[11px] text-slate-600 block break-words">
                          {traceBatches.find((b) => b.id === pid)?.materialName || 'Upstream Precursor'}
                        </span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  ))
                )}
              </div>

              {/* Current Node */}
              <div className="shrink-0 px-4 py-3 bg-[#0b2545] text-white rounded-xl text-center">
                <span className="text-[11px] font-mono text-[#bfe6e2] block">Current</span>
                <span className="font-mono font-bold text-xs block">{batch.id}</span>
                <span className="text-[11px] font-mono tabular-nums block text-slate-200">{batch.quantity} {batch.unit}</span>
              </div>

              {/* Children */}
              <div className="flex-1 min-w-0 space-y-2">
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Downstream children ({batch.childBatchIds.length})
                </span>
                {batch.childBatchIds.length === 0 ? (
                  <div className="p-2.5 text-center text-slate-400 bg-white rounded-lg border border-dashed border-slate-200 text-xs">
                    Latest Terminal Batch
                  </div>
                ) : (
                  batch.childBatchIds.map((cid) => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => setSelectedTraceBatchId(cid)}
                      className="w-full p-2.5 bg-white hover:bg-[#f0f8f7] hover:border-[#0b7a72]/50 rounded-lg border border-slate-200 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 min-w-0"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-[#0b7a72] block text-xs truncate">{cid}</span>
                        <span className="text-[11px] text-slate-600 block break-words">
                          {traceBatches.find((b) => b.id === cid)?.materialName || 'Downstream Product'}
                        </span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Stage & Location History Timeline */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex flex-wrap items-center justify-between gap-2">
              <span>Lifecycle Transition Timeline ({batch.stageHistory.length} Stages)</span>
              <span className="text-[11px] font-mono text-slate-500">Chronological Audit Log</span>
            </h4>

            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[620px]">
                <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200 font-mono">
                  <tr>
                    <th className="py-2.5 px-3">Stage</th>
                    <th className="py-2.5 px-3">Entered → Exited</th>
                    <th className="py-2.5 px-3 text-center">Duration</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Source Record</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {batch.stageHistory.map((hist, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900 font-sans whitespace-nowrap">
                        {hist.stageName}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 text-[11px] whitespace-nowrap">
                        {hist.enteredDate} → {hist.exitedDate || 'Current'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-800 whitespace-nowrap">
                        {hist.durationDays}d
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 font-sans text-xs min-w-[150px]">
                        {hist.location}
                      </td>
                      <td className="py-2.5 px-3 text-[11px] whitespace-nowrap">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          {hist.sourceSystem}: {hist.recordId}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Linked QC Results Table */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex flex-wrap items-center justify-between gap-2">
              <span>Linked QC Results ({batch.qcResults.length})</span>
              <span className="text-[11px] font-mono text-slate-500">Direct LIMS Interconnect</span>
            </h4>

            {batch.qcResults.length === 0 ? (
              <div className="p-4 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs">
                In-process synthesis: Release testing scheduled upon crystallizer discharge.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[600px]">
                  <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200 font-mono">
                    <tr>
                      <th className="py-2.5 px-3">Test Name</th>
                      <th className="py-2.5 px-3">Specification</th>
                      <th className="py-2.5 px-3">Result</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3">Analyst</th>
                      <th className="py-2.5 px-3">LIMS ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                    {batch.qcResults.map((qc) => (
                      <tr key={qc.testId} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-sans font-semibold text-slate-800 whitespace-nowrap">{qc.testName}</td>
                        <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{qc.specification}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">{qc.result}</td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              qc.status === 'Pass'
                                ? 'bg-emerald-100 text-emerald-800'
                                : qc.status === 'Pending'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {qc.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-sans text-slate-600 whitespace-nowrap">{qc.analyst}</td>
                        <td className="py-2.5 px-3 text-[#0b7a72] whitespace-nowrap">{qc.sourceLimsId}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Linked Stability Studies & Retains */}
          {(relatedStability.length > 0 || relatedRetain) && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#0b2545]">
                Stability storage &amp; GMP retain samples
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedStability.map((st) => (
                  <div key={st.id} className="p-3 bg-[#f0f8f7] border border-[#bfe6e2] rounded-xl space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#0b2545]">{st.id}</span>
                      <span className="text-[11px] font-mono tabular-nums text-[#0b7a72] whitespace-nowrap">
                        Month {st.nextPullMonth} · {st.nextPullDate}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Chamber: {st.chamberName} ({st.condition})
                    </p>
                    {st.isOverdue && (
                      <span className="text-[11px] font-bold text-rose-700 block">
                        ⚠️ Stability pull is overdue by 15 days
                      </span>
                    )}
                    {st.hasExcursion && (
                      <span className="text-[11px] font-bold text-amber-700 block">
                        ⚡ Chamber excursion recorded (DEV-STAB-094)
                      </span>
                    )}
                  </div>
                ))}

                {relatedRetain && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{relatedRetain.id}</span>
                      <span className="text-[11px] font-mono px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded whitespace-nowrap">
                        Retained 5 Years
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Vault: {relatedRetain.storageRoom} · Qty: {relatedRetain.quantityRetained}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500">
                      Expiry: {relatedRetain.retainExpiry} (Ref: {relatedRetain.sourceRecordId})
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Linked Deviations */}
          {batch.deviations && batch.deviations.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Open Deviations & QMS Investigations ({batch.deviations.length})
              </h4>
              <div className="space-y-2">
                {batch.deviations.map((dev) => (
                  <div key={dev.id} className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-rose-700">{dev.id}</span>
                        <span className="font-semibold text-slate-900 text-xs">{dev.title}</span>
                      </div>
                      <span className="text-[11px] text-slate-600 font-mono block mt-0.5">
                        Opened: {dev.openDate} · Severity: {dev.severity} · Status: {dev.status}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-[#0b7a72] bg-white px-2 py-1 rounded border border-slate-200 shrink-0 whitespace-nowrap">
                      {dev.qmsRecordId}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Linked Quality & Investigations (OOS, CAPA, Fishbone, Audits) */}
          {hasQualityLinks && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-[#0b7a72]" />
                  Linked OOS, CAPA, audits &amp; fishbone (6M)
                </h4>
                <button
                  type="button"
                  onClick={() => openQualityHub('overview')}
                  className="text-[11px] font-semibold text-[#0b7a72] hover:text-[#0b2545] hover:underline cursor-pointer"
                >
                  Open Quality Hub →
                </button>
              </div>

              <div className="space-y-2">
                {linkedOos.map((oos) => (
                  <div
                    key={oos.id}
                    className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[11px] font-bold text-rose-700">
                          {oos.id}
                        </span>
                        <span className="text-xs font-semibold text-[#0b2545]">
                          {oos.testName}
                        </span>
                        <span className="text-[11px] font-medium text-rose-700">
                          · {oos.phase}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 font-mono mt-0.5">
                        Result: {oos.initialResult} · Spec: {oos.specification}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openQualityHub('oos', undefined, oos.siteId)}
                      className="px-2.5 py-1 text-[11px] font-semibold bg-white hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg cursor-pointer shrink-0"
                    >
                      View Event
                    </button>
                  </div>
                ))}

                {linkedFishbones.map((fb) => (
                  <div
                    key={fb.id}
                    className="p-3 bg-[#f0f8f7] border border-[#bfe6e2] rounded-xl flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[11px] font-bold text-[#0b7a72]">
                          {fb.id}
                        </span>
                        <span className="text-xs font-semibold text-[#0b2545]">{fb.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Ishikawa (6M) Root-Cause Map · Owner: {fb.owner} · {fb.status}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openQualityHub('fishbone', fb.id, fb.siteId)}
                      className="px-2.5 py-1 text-[11px] font-semibold bg-[#0b7a72] hover:bg-[#0e8f86] text-white rounded-lg inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <GitBranch className="w-3 h-3" />
                      Open Fishbone
                    </button>
                  </div>
                ))}

                {linkedCapas.map((capa) => (
                  <div
                    key={capa.id}
                    className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[11px] font-bold text-amber-800">
                          {capa.id}
                        </span>
                        <span className="text-xs font-semibold text-[#0b2545]">{capa.title}</span>
                        <span className="text-[11px] font-medium text-amber-800">
                          · {capa.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Owner: {capa.owner} · Due: {capa.dueDate}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openQualityHub('capa', undefined, capa.siteId)}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-white hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg cursor-pointer"
                      >
                        View CAPA
                      </button>
                      {capa.linkedSopRecordId && (
                        <button
                          type="button"
                          onClick={() => jumpToSopVariation(capa.linkedSopRecordId!, capa.linkedSopCode)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-[#eaf4f3] hover:bg-[#dceeed] text-[#0b7a72] border border-[#bfe6e2] rounded-lg inline-flex items-center gap-1 cursor-pointer"
                        >
                          {capa.linkedSopCode}
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {linkedFindings.map((f) => (
                  <div
                    key={f.id}
                    className="p-3 bg-[#f6f9f9] border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <ClipboardCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="font-mono text-[11px] font-bold text-[#0b2545]">
                          {f.auditId}
                        </span>
                        <span className="text-[11px] font-medium text-[#0b7a72]">
                          {f.auditType}
                        </span>
                        <span className="text-[11px] font-semibold text-rose-700">· {f.severity}</span>
                      </div>
                      <p className="text-xs text-slate-700 mt-0.5">{f.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openQualityHub('audits', undefined, f.siteId)}
                      className="px-2.5 py-1 text-[11px] font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg cursor-pointer shrink-0"
                    >
                      View Audit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer with Source Badge and Close Button */}
        <div className="px-6 py-3.5 bg-[#f6f9f9] border-t border-slate-200/80 flex items-center justify-between text-xs shrink-0">
          <SourceBadge
            system={batch.sourceSystem}
            recordId={batch.sourceRecordId}
            lastSynced={batch.lastSynced}
          />
          <button
            type="button"
            onClick={() => setSelectedTraceBatchId(null)}
            className="px-4 py-2 font-semibold text-white bg-[#0b2545] hover:bg-[#13355f] rounded-lg transition-colors cursor-pointer"
          >
            Close batch detail
          </button>
        </div>
      </div>
    </div>
  );
};
