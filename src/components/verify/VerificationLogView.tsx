import React, { useState } from 'react';
import { VerificationLogEvent } from '../../types/verify';
import { verifyHashChain, GENESIS_HASH } from '../../data/verifyTrustData';
import { EvidenceBadge } from './VerifyShared';
import {
  ShieldCheck,
  ShieldAlert,
  Link2,
  CheckCircle2,
  Hash,
  Search,
} from 'lucide-react';

interface VerificationLogViewProps {
  events: VerificationLogEvent[];
  onOpenProfile: (supplierId: string) => void;
}

const EVENT_TYPE_LABEL: Record<VerificationLogEvent['eventType'], string> = {
  VERIFICATION_RECORDED: 'Independent verification',
  TRACE_SYNC_SNAPSHOT: 'Trace read-only sync',
  CONSENT_UPDATED: 'Plant consent change',
  BUYER_REQUEST_LOGGED: 'Buyer request logged',
  WATCHLIST_UPDATED: 'Watchlist alert rule',
};

export const VerificationLogView: React.FC<VerificationLogViewProps> = ({
  events,
  onOpenProfile,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<VerificationLogEvent['eventType'] | 'All'>('All');
  const [verifyResult, setVerifyResult] = useState<{
    valid: boolean;
    checkedCount: number;
    brokenAtIndex?: number;
    checkedAt: string;
  } | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleVerifyIntegrity = async () => {
    setVerifying(true);
    try {
      const res = await verifyHashChain(events);
      setVerifyResult({
        ...res,
        checkedAt: new Date().toLocaleTimeString(),
      });
    } finally {
      setVerifying(false);
    }
  };

  const filtered = [...events]
    .filter((evt) => {
      if (typeFilter !== 'All' && evt.eventType !== typeFilter) return false;
      if (search.trim()) {
        const hay = `${evt.eventId} ${evt.supplierName} ${evt.recordId} ${evt.actor} ${evt.summary} ${evt.hash}`.toLowerCase();
        if (!hay.includes(search.trim().toLowerCase())) return false;
      }
      return true;
    })
    .reverse();

  return (
    <div className="p-4 lg:p-6 max-w-[1520px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
            <span className="font-bold uppercase tracking-wider text-[#0b7a72] inline-flex items-center gap-1">
              <Hash className="w-3.5 h-3.5" />
              SHA-256 Hash Chain
            </span>
            <span className="text-slate-300">·</span>
            <span className="font-mono tabular-nums">
              {events.length} append-only events
            </span>
          </div>
          <h1 className="text-xl lg:text-2xl font-bold text-[#0b2545] tracking-tight">
            Verification Log
          </h1>
          <p className="text-xs lg:text-sm text-slate-600">
            Every verification, Trace metadata snapshot, plant consent change, and buyer request is chained using SHA-256: each block hashes its contents together with the previous block&apos;s digest so silent edits break the chain.
          </p>
        </div>

        <button
          onClick={handleVerifyIntegrity}
          disabled={verifying}
          className="px-4 py-2.5 rounded-lg bg-[#0b2545] hover:bg-[#13355f] disabled:bg-slate-400 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-2xs shrink-0 whitespace-nowrap"
        >
          <ShieldCheck className="w-4 h-4" />
          {verifying ? 'Recomputing SHA-256...' : 'Verify chain integrity'}
        </button>
      </div>

      {/* Integrity Banner */}
      {verifyResult && (
        <div
          className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 text-xs ${
            verifyResult.valid
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {verifyResult.valid ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0" />
            )}
            <div>
              <strong className="block">
                {verifyResult.valid
                  ? `Chain intact — all ${verifyResult.checkedCount} SHA-256 links matched.`
                  : `Integrity mismatch detected at block #${verifyResult.brokenAtIndex}.`}
              </strong>
              <span className="text-[11px] font-mono opacity-80">
                Genesis: {GENESIS_HASH.slice(0, 16)}… · Checked at {verifyResult.checkedAt}
              </span>
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-800">
            Web Crypto SHA-256
          </span>
        </div>
      )}

      {/* Search & Filter */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search event ID, supplier, record ID, auditor, or hash prefix..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#f6f9f9] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as VerificationLogEvent['eventType'] | 'All')}
          aria-label="Filter verification events by type"
          className="px-3 py-2 text-xs font-semibold bg-[#f6f9f9] border border-slate-200 rounded-lg text-slate-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
        >
          <option value="All">All Event Types ({events.length})</option>
          <option value="VERIFICATION_RECORDED">Independent verification</option>
          <option value="TRACE_SYNC_SNAPSHOT">Trace read-only sync</option>
          <option value="CONSENT_UPDATED">Plant consent change</option>
          <option value="BUYER_REQUEST_LOGGED">Buyer request logged</option>
          <option value="WATCHLIST_UPDATED">Watchlist alert rule</option>
        </select>
      </div>

      {/* Chain table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead className="bg-[#f6f9f9] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="py-3 px-4">Block</th>
                <th className="py-3 px-4">Event &amp; Time (UTC)</th>
                <th className="py-3 px-4">Supplier / Record</th>
                <th className="py-3 px-4">Actor &amp; Summary</th>
                <th className="py-3 px-4">Evidence</th>
                <th className="py-3 px-4">SHA-256 Chain Linkage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((evt) => (
                <tr key={evt.eventId} className="hover:bg-[#f6f9f9]/80 align-top">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="font-mono font-bold text-[#0b2545] bg-[#f6f9f9] border border-slate-200 px-2 py-0.5 rounded tabular-nums">
                      #{evt.index}
                    </span>
                    <div className="font-mono text-[11px] text-slate-500 mt-1">{evt.eventId}</div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-semibold text-slate-900">
                      {EVENT_TYPE_LABEL[evt.eventType]}
                    </div>
                    <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                      {evt.timestamp.replace('T', ' ').slice(0, 19)}Z
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => onOpenProfile(evt.supplierId)}
                      className="font-bold text-[#0b7a72] hover:text-[#0b2545] text-left cursor-pointer"
                    >
                      {evt.supplierName}
                    </button>
                    <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                      Ref: {evt.recordId}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 max-w-[300px]">
                    <div className="font-semibold text-slate-800">{evt.actor}</div>
                    <p className="text-[11px] text-slate-600 leading-snug mt-0.5">{evt.summary}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <EvidenceBadge
                      level={evt.evidenceLevel}
                      lastVerified={evt.timestamp.slice(0, 10)}
                      compact
                    />
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] whitespace-nowrap">
                    <div className="text-slate-500 flex items-center gap-1" title={evt.prevHash}>
                      <Link2 className="w-3 h-3 shrink-0" />
                      <span>prev: {evt.prevHash.slice(0, 12)}…</span>
                    </div>
                    <div className="text-emerald-800 font-bold mt-1" title={evt.hash}>
                      hash: {evt.hash.slice(0, 12)}…
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-600">
                    No log events match your current search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
