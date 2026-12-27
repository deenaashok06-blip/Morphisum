import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SourceBadge } from '../common/SourceBadge';
import {
  History,
  Search,
  Filter,
  Download,
  ShieldCheck,
  Boxes,
  Scale,
  CheckCircle2,
  AlertTriangle,
  Lock,
  ArrowRight,
} from 'lucide-react';

export const InventoryAuditTrail: React.FC = () => {
  const { inventoryAuditLog, openLineageModal, chemicals } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState<string>('all');

  const filteredLog = inventoryAuditLog.filter((entry) => {
    const matchesSearch =
      entry.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.entityId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.details.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = selectedAction === 'all' || entry.action === selectedAction;

    return matchesSearch && matchesAction;
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'AUTO_DEDUCTION':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <Boxes className="w-3 h-3 text-emerald-600" />
            Auto-Deduction
          </span>
        );
      case 'CYCLE_COUNT_CORRECTION':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
            <Scale className="w-3 h-3 text-purple-600" />
            Cycle Count Calibration
          </span>
        );
      case 'EXCEPTION_APPROVED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
            <CheckCircle2 className="w-3 h-3 text-blue-600" />
            Exception Approved
          </span>
        );
      case 'EXCEPTION_CORRECTED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            Exception Corrected
          </span>
        );
      case 'EXCEPTION_REJECTED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-800 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
            {action}
          </span>
        );
    }
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(inventoryAuditLog, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `morphisum_inventory_audit_${new Date().toISOString().substring(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-mono font-semibold text-emerald-700">21 CFR PART 11 IMMUTABLE LOG</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <History className="w-6 h-6 text-blue-600" />
            <span>Inventory Transaction Audit Trail & Lineage</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Immutable log of every automatic deduction, exception decision, and physical cycle count. Click any entity to inspect federated lineage.
          </p>
        </div>

        <button
          onClick={handleExportJson}
          className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-slate-500" />
          <span>Export Audit Trail (JSON)</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search user, container ID, experiment, or details..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div>
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white cursor-pointer"
            >
              <option value="all">All Inventory Action Types</option>
              <option value="AUTO_DEDUCTION">Automatic Deductions</option>
              <option value="CYCLE_COUNT_CORRECTION">Cycle Count Calibrations</option>
              <option value="EXCEPTION_APPROVED">Coordinator Approvals</option>
              <option value="EXCEPTION_CORRECTED">Coordinator Corrections</option>
              <option value="EXCEPTION_REJECTED">Rejections</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Audit Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">Event ID</th>
                <th className="py-3 px-4">Timestamp (UTC)</th>
                <th className="py-3 px-4">Actor & Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Activity Details</th>
                <th className="py-3 px-4 text-right">Before → After Stock</th>
                <th className="py-3 px-4">Source System</th>
                <th className="py-3 px-4">Integrity Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredLog.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-700 whitespace-nowrap">
                    {entry.id}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-semibold text-slate-900 block">{entry.user}</span>
                    <span className="text-[11px] text-slate-500">{entry.userRole}</span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {getActionBadge(entry.action)}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-blue-700 whitespace-nowrap">
                    <button
                      onClick={() =>
                        openLineageModal({
                          system: entry.sourceSystem,
                          recordId: entry.entityId,
                          type: entry.entityType,
                          title: entry.details,
                        })
                      }
                      className="hover:underline cursor-pointer"
                      title="Inspect 21 CFR Part 11 lineage"
                    >
                      {entry.entityId}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-slate-700 max-w-sm leading-relaxed">
                    {entry.details}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-right font-mono text-xs">
                    {entry.beforeValue && entry.afterValue ? (
                      <span className="text-slate-700">
                        <span className="text-slate-400">{entry.beforeValue}</span>
                        <span className="text-slate-400 mx-1">→</span>
                        <strong className="text-emerald-700 font-bold">{entry.afterValue}</strong>
                      </span>
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <SourceBadge system={entry.sourceSystem} recordId={entry.sourceRecordRef} compact />
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                    <span className="inline-flex items-center gap-1" title="Cryptographically signed hash">
                      <Lock className="w-3 h-3 text-slate-400" />
                      {entry.verificationHash}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
