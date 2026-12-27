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
          tagColor: 'text-indigo-700 bg-indigo-50 border-indigo-200',
        };
      case 'LIMS':
        return {
          systemName: 'LabWare LIMS Enterprise v7.4',
          endpoint: 'https://lims.pharma-morphisum.internal/rest/standards_registry',
          dbTable: 'lims_standard_lots_v3',
          icon: Database,
          tagColor: 'text-cyan-800 bg-cyan-50 border-cyan-200',
        };
      case 'QMS':
        return {
          systemName: 'Veeva Vault QualityDocs & QMS Suite',
          endpoint: 'https://veeva.pharma-morphisum.internal/api/v24.2/documents',
          dbTable: 'qms_controlled_sops_and_events',
          icon: ShieldCheck,
          tagColor: 'text-purple-800 bg-purple-50 border-purple-200',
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
          tagColor: 'text-slate-800 bg-slate-50 border-slate-200',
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg border ${info.tagColor}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-slate-900">Source System Lineage</h3>
                <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-slate-200/80 text-slate-700">
                  {recordId}
                </span>
              </div>
              <p className="text-xs text-slate-500">{info.systemName}</p>
            </div>
          </div>
          <button
            onClick={closeLineageModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Read-only verification notice */}
          <div className="flex items-start gap-3 p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-lg text-xs text-blue-900 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-0.5">Verified Read-Only Direct Reference</p>
              <p className="text-blue-700">
                This record is referenced directly via federated API from <strong>{info.systemName}</strong>. 
                Morphisum never creates duplicate shadow copies of GMP source data, eliminating reconciliation discrepancies.
              </p>
            </div>
          </div>

          {/* Traceability Metadata Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-500 block mb-1">Source Table / Domain</span>
              <span className="font-mono font-medium text-slate-900">{info.dbTable}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-500 block mb-1">Last Sync Check</span>
              <span className="font-mono font-medium text-slate-900">{lastSynced} (0 conflicts)</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-500 block mb-1">21 CFR Part 11 Integrity Hash</span>
              <span className="font-mono text-slate-900 text-[11px] truncate block" title="SHA-256 Checksum verified">
                SHA256: 9f83ac428172bda0911762e88a09cf11b7d4
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-500 block mb-1">Integration Endpoint</span>
              <span className="font-mono text-[11px] text-slate-900 truncate block">
                {info.endpoint}
              </span>
            </div>
          </div>

          {/* Cross-System Traceability Map */}
          <div>
            <h4 className="text-xs font-semibold text-slate-700 mb-2">Cross-System Federation Pathway</h4>
            <div className="flex items-center gap-2 p-3 bg-slate-100 rounded-lg text-xs font-mono text-slate-700 overflow-x-auto">
              <span className="font-medium text-indigo-700">{system}:{recordId}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-medium text-slate-900">Morphisum Enterprise Bus</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-medium text-blue-700">QA Impact Engine</span>
            </div>
          </div>

          {/* Live federated payload */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <h4 className="text-xs font-semibold text-slate-700">Raw Source API Payload (Read-Only)</h4>
              <span className="text-[11px] font-mono text-slate-400">Content-Type: application/json</span>
            </div>
            <pre className="p-3 bg-slate-950 text-slate-200 rounded-lg font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800">
              {JSON.stringify(samplePayload, null, 2)}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-slate-50 border-t border-slate-200 text-xs">
          <span className="text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Audit-locked & tamper-evident
          </span>
          <button
            onClick={closeLineageModal}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
