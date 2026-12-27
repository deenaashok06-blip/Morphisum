import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  History,
  Search,
  Filter,
  CheckCircle2,
  ShieldCheck,
  RotateCcw,
  Download,
  Calendar,
} from 'lucide-react';

export const TraceAuditTrailScreen: React.FC = () => {
  const { traceAuditLog, setSelectedTraceBatchId } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('All');

  const filteredLogs = traceAuditLog.filter((log) => {
    if (actionFilter !== 'All' && log.action !== actionFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const match =
        log.user.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        (log.batchId && log.batchId.toLowerCase().includes(q)) ||
        log.sourceReference.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'STATUS_CHANGE':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ESCALATION':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'SEARCH':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'AI_DRAFT':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'SYNC':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'CAPA_UPDATE':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'FISHBONE_UPDATE':
        return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'OOS_REVIEW':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'AUDIT_LOGGED':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
              21 CFR Part 11 / Annex 11 Compliance
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Immutable System Audit Log
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>Traceability Audit Trail & System Log</span>
          </h1>
          <p className="text-xs text-slate-500">
            Chronological ledger recording all user actions, status escalations, natural language searches, and source system synchronization webhooks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1.5 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Audit Integrity Verified</span>
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by user, batch ID, or keyword..."
              className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-blue-500 w-full"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
            >
              <option value="All">All Action Types</option>
              <option value="STATUS_CHANGE">Status Changes</option>
              <option value="ESCALATION">Escalations</option>
              <option value="SEARCH">Searches</option>
              <option value="AI_DRAFT">AI Summaries</option>
              <option value="SYNC">System Syncs</option>
              <option value="CAPA_UPDATE">CAPA Updates</option>
              <option value="FISHBONE_UPDATE">Fishbone (6M) Updates</option>
              <option value="OOS_REVIEW">OOS Reviews</option>
              <option value="AUDIT_LOGGED">Audit &amp; Gemba Logs</option>
            </select>
          </div>

          {(searchTerm || actionFilter !== 'All') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setActionFilter('All');
              }}
              className="text-xs text-blue-600 font-medium hover:underline cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <div className="text-xs text-slate-500 font-mono">
          Showing {filteredLogs.length} audit entries
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] font-mono border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Event ID</th>
                <th className="py-3 px-4">Timestamp (UTC)</th>
                <th className="py-3 px-4">User & Role</th>
                <th className="py-3 px-4 text-center">Action</th>
                <th className="py-3 px-4">Details & Event Narrative</th>
                <th className="py-3 px-4">Batch Ref</th>
                <th className="py-3 px-4">Source Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-700 whitespace-nowrap">
                    {log.id}
                  </td>

                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {log.timestamp}
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-semibold text-slate-900 block">{log.user}</span>
                    <span className="text-[11px] text-slate-500 font-mono">{log.role}</span>
                  </td>

                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${getActionBadge(
                        log.action
                      )}`}
                    >
                      {log.action}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-slate-800 text-[11px] max-w-md">
                    {log.details}
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    {log.batchId ? (
                      <button
                        onClick={() => setSelectedTraceBatchId(log.batchId!)}
                        className="font-mono font-bold text-xs text-blue-600 hover:underline cursor-pointer"
                      >
                        {log.batchId}
                      </button>
                    ) : (
                      <span className="text-slate-400 font-mono text-[11px]">—</span>
                    )}
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-slate-600">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {log.sourceReference}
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
