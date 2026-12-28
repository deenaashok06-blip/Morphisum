import React from 'react';
import { useApp } from '../../context/AppContext';
import { Database, FileCode, ShieldCheck, X, CheckCircle2, ArrowRight, ExternalLink } from 'lucide-react';

export const LineageModal: React.FC = () => {
  const { lineageModalData, closeLineageModal } = useApp();

  if (!lineageModalData) return null;

  const { system, recordId, type, title, lastSynced } = lineageModalData;

  const getSystemDetails = () => {
    switch (system) {
      case 'ELN':
        return {
          systemName: 'Biovia Electronic Lab Notebook (Discovery & QC)',
          endpoint: 'https://eln.pharma-morphisum.internal/api/v2/entries',
          dbTable: 'eln_experiment_notebooks_prod',
          icon: FileCode,
          tagColor: 'text-[#0b2545] bg-[#eaf4f3] border-[#bfe6e2]',
        };
      case 'LIMS':
        return {
          systemName: 'LabWare LIMS Enterprise v7.4',
          endpoint: 'https://lims.pharma-morphisum.internal/rest/standards_registry',
          dbTable: 'lims_standard_lots_v3',
          icon: Database,
          tagColor: 'text-[#0b7a72] bg-[#eaf4f3] border-[#bfe6e2]',
        };
      case 'QMS':
        return {
          systemName: 'Veeva Vault QualityDocs & QMS Suite',
          endpoint: 'https://veeva.pharma-morphisum.internal/api/v24.2/documents',
          dbTable: 'qms_controlled_sops_and_events',
          icon: ShieldCheck,
          tagColor: 'text-[#0b2545] bg-slate-100 border-slate-200',
        };
      case 'SAP Ariba':
      case 'ERP':
        return {
          systemName: 'SAP Ariba Procurement & Supply Chain Cloud',
          endpoint: 'https://ariba.pharma-morphisum.internal/api/v4/purchase_orders',
          dbTable: 'ariba_procurement_po_headers',
          icon: Database,
          tagColor: 'text-amber-800 bg-amber-50 border-amber-200',
        };
      default:
        return {
          systemName: 'Federated Source System',
          endpoint: 'https://gateway.pharma-morphisum.internal/rest',
          dbTable: 'federated_records',
          icon: Database,
          tagColor: 'text-slate-700 bg-slate-50 border-slate-200',
        };
    }
  };

  const info = getSystemDetails();
  const Icon = info.icon;

  const samplePayload = {
    _source_system: info.systemName,
    _system_id: system,
    _record_identifier: recordId,
    _sync_status: 'SYNCHRONIZED_READ_ONLY',
    _integrity_checksum_sha256: '9f83ac428172bda0911762e88a09cf11b7d4',
    _last_replicated_utc: new Date().toISOString(),
    _metadata: {
      type: type,
      title: title,
      gmp_classification: '21 CFR Part 11 Regulated Electronic Record',
      write_access: 'BLOCKED (Morphisum is Read-Only Insight Layer)',
    },
    _entity_state: {
      lifecycle_stage: 'Approved / Active In Production',
      custodian_group: 'QA / QC Analytical Operations',
      linked_audit_trail_id: `AUD-TR-${recordId}`,
    },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b2545]/55 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200/90 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-[#f6f9f9]">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`p-2 rounded-lg border shrink-0 ${info.tagColor}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <h3 className="text-base font-bold text-[#0b2545] tracking-tight">Source System Lineage</h3>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums font-semibold text-[#0b7a72]">
                  {recordId}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">{info.systemName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeLineageModal}
            className="p-1.5 text-slate-400 hover:text-[#0b2545] rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
            aria-label="Close lineage inspector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Read-only verification notice */}
          <div className="flex items-start gap-3 p-3.5 bg-[#f0f8f7] border border-[#bfe6e2] rounded-lg text-xs text-[#0b2545] leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-[#0b7a72] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-0.5">Verified read-only direct reference</p>
              <p className="text-slate-600">
                This record is referenced directly via federated API from <strong className="text-[#0b2545]">{info.systemName}</strong>.
                Morphisum never creates duplicate shadow copies of GMP source data, eliminating reconciliation discrepancies.
              </p>
            </div>
          </div>

          {/* Hairline-divided Traceability Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs py-2 border-y border-slate-100">
            <div>
              <span className="text-slate-500 block mb-0.5">Source table / domain</span>
              <span className="font-mono font-medium text-[#0b2545]">{info.dbTable}</span>
            </div>
            <div>
              <span className="text-slate-500 block mb-0.5">Last sync check</span>
              <span className="font-mono tabular-nums font-medium text-[#0b2545]">{lastSynced} (0 conflicts)</span>
            </div>
            <div>
              <span className="text-slate-500 block mb-0.5">21 CFR Part 11 integrity hash</span>
              <span className="font-mono text-[#0b2545] text-[11px] truncate block" title="SHA-256 Checksum verified">
                SHA256: 9f83ac428172bda0911762e88a09cf11b7d4
              </span>
            </div>
            <div>
              <span className="text-slate-500 block mb-0.5">Integration endpoint</span>
              <span className="font-mono text-[11px] text-[#0b2545] truncate block">
                {info.endpoint}
              </span>
            </div>
          </div>

          {/* Cross-System Traceability Map */}
          <div>
            <h4 className="text-xs font-semibold text-[#0b2545] mb-2">Cross-system federation pathway</h4>
            <div className="flex items-center gap-2 px-3.5 py-2.5 bg-[#f6f9f9] border border-slate-200/80 rounded-lg text-xs font-mono text-slate-700 overflow-x-auto">
              <span className="font-semibold text-[#0b7a72] whitespace-nowrap">{system}:{recordId}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0e8f86] shrink-0" />
              <span className="font-semibold text-[#0b2545] whitespace-nowrap">Morphisum Enterprise Bus</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0e8f86] shrink-0" />
              <span className="font-semibold text-[#0b7a72] whitespace-nowrap">QA Impact Engine</span>
            </div>
          </div>

          {/* Live federated payload */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <h4 className="text-xs font-semibold text-[#0b2545]">Raw source API payload (read-only)</h4>
              <span className="text-[11px] font-mono text-slate-400">application/json</span>
            </div>
            <pre className="p-3.5 bg-[#0b2545] text-[#e2f2f0] rounded-lg font-mono text-[11px] leading-relaxed overflow-x-auto">
              {JSON.stringify(samplePayload, null, 2)}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-[#f6f9f9] border-t border-slate-200/80 text-xs">
          <span className="text-slate-600 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#0b7a72]" />
            Audit-locked &amp; tamper-evident
          </span>
          <button
            type="button"
            onClick={closeLineageModal}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0b2545] hover:bg-[#13355f] rounded-lg transition-colors cursor-pointer"
          >
            Close inspector
          </button>
        </div>
      </div>
    </div>
  );
};
