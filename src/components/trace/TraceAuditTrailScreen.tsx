import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, Filter, ShieldCheck, RotateCcw } from 'lucide-react';
import { MORPHISUM_COLORS } from '../landing/MorphisumAnimatedLogo';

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

  const getActionTone = (action: string) => {
    switch (action) {
      case 'ESCALATION':
      case 'OOS_REVIEW':
        return 'text-rose-700';
      case 'CAPA_UPDATE':
        return 'text-amber-800';
      case 'SYNC':
      case 'AUDIT_LOGGED':
        return 'text-[#0b7a72]';
      default:
        return 'text-[#0b2545]';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Morphisum Trace</span>
            <span aria-hidden="true">·</span>
            <span>21 CFR Part 11 / Annex 11 demo log</span>
          </div>
          <h1
            className="text-xl sm:text-2xl font-bold tracking-[-0.02em] flex items-center gap-2.5"
            style={{ color: MORPHISUM_COLORS.navy }}
          >
            <ShieldCheck className="w-5 h-5 text-[#0b7a72] shrink-0" />
            <span>Traceability audit trail</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Chronological log of user actions, escalations, searches, and source system sync events.
          </p>
        </div>

        <span className="text-xs font-mono text-[#0b7a72] font-semibold whitespace-nowrap">
          {filteredLogs.length} entries recorded
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by user, batch ID, or keyword..."
              className="pl-9 pr-3 py-1.5 bg-[#f6f9f9] border border-slate-200/90 rounded-lg text-xs text-[#0b2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b7a72] w-full"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-[#f6f9f9] border border-slate-200/90 rounded-lg text-xs font-medium text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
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
              type="button"
              onClick={() => {
                setSearchTerm('');
                setActionFilter('All');
              }}
              className="text-xs text-[#0b7a72] font-medium hover:underline cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Audit Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f4f8f8] text-slate-600 text-[11px] font-semibold border-b border-slate-200/80">
              <tr>
                <th className="py-3 px-4">Event ID</th>
                <th className="py-3 px-4">Timestamp (UTC)</th>
                <th className="py-3 px-4">User &amp; role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Batch ref</th>
                <th className="py-3 px-4">Source ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#f6f9f9] transition-colors">
                  <td className="py-3 px-4 font-mono font-semibold text-[#0b2545] whitespace-nowrap">
                    {log.id}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-medium text-slate-900 block">{log.user}</span>
                    <span className="text-[11px] text-slate-500">{log.role}</span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`font-mono text-[11px] font-semibold ${getActionTone(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-700 text-xs max-w-md">{log.details}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {log.batchId ? (
                      <button
                        type="button"
                        onClick={() => setSelectedTraceBatchId(log.batchId!)}
                        className="font-mono font-semibold text-xs text-[#0b7a72] hover:underline cursor-pointer"
                      >
                        {log.batchId}
                      </button>
                    ) : (
                      <span className="text-slate-300 font-mono">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-slate-500">
                    {log.sourceReference}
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
