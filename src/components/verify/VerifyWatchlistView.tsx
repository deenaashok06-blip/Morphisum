import React from 'react';
import {
  VerifySupplier,
  WatchlistAlert,
  BuyerRequestRecord,
} from '../../types/verify';
import {
  getOpenMajorFindingsCount,
  getExpiredApprovalsCount,
  getExpiringSoonCount,
  getMedianCapaDays,
  getLastInspectionOutcome,
} from '../../data/verifyData';
import {
  Bell,
  AlertTriangle,
  Clock,
  ShieldAlert,
  Trash2,
  ArrowRight,
  BookmarkCheck,
  Inbox,
} from 'lucide-react';

interface VerifyWatchlistViewProps {
  suppliers: VerifySupplier[];
  watchlistIds: string[];
  alerts: WatchlistAlert[];
  requests: BuyerRequestRecord[];
  onRemoveWatchlist: (supplierId: string) => void;
  onOpenProfile: (supplierId: string) => void;
  onExplore: () => void;
}

const REQUEST_LABEL: Record<BuyerRequestRecord['type'], string> = {
  access: 'Access request',
  'audit-slot': 'Audit slot request',
  quote: 'Quote request',
};

export const VerifyWatchlistView: React.FC<VerifyWatchlistViewProps> = ({
  suppliers,
  watchlistIds,
  alerts,
  requests,
  onRemoveWatchlist,
  onOpenProfile,
  onExplore,
}) => {
  const watchedSuppliers = suppliers.filter((s) => watchlistIds.includes(s.id));

  const alertBadgeClass = (kind: WatchlistAlert['kind']) => {
    if (kind === 'Approval Expired' || kind === 'Major Finding') {
      return 'bg-rose-100 text-rose-900 border-rose-200';
    }
    return 'bg-amber-100 text-amber-900 border-amber-200';
  };

  return (
    <div className="p-4 lg:p-6 max-w-[1520px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
            <span className="font-bold uppercase tracking-wider text-[#0b7a72] inline-flex items-center gap-1">
              <BookmarkCheck className="w-3.5 h-3.5" />
              Buyer Watchlist
            </span>
            <span className="text-slate-300">·</span>
            <span className="font-mono tabular-nums">
              {watchedSuppliers.length} suppliers · {alerts.length} active alerts
            </span>
          </div>
          <h1 className="text-xl lg:text-2xl font-bold text-[#0b2545] tracking-tight">
            Watched Suppliers, Compliance Alerts &amp; Submitted Requests
          </h1>
          <p className="text-xs lg:text-sm text-slate-600">
            Tracks expiring approvals (≤90 days), expired certificates, open major findings, and CAPAs overdue or above the 45-day target line.
          </p>
        </div>

        <button
          onClick={onExplore}
          className="px-4 py-2 rounded-lg bg-[#0b2545] hover:bg-[#13355f] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          Browse Explorer
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Active Alerts */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 inline-flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-700" />
            Active Alerts ({alerts.length})
          </h2>
          <span className="text-[11px] font-mono text-slate-600">
            Generated live from watched supplier records
          </span>
        </div>

        {alerts.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 text-center">
            {watchedSuppliers.length === 0
              ? 'No suppliers on your watchlist yet. Add one from any supplier profile or during the Guided Demo.'
              : 'No expiring approvals, open major findings, or overdue CAPAs for your currently watched suppliers.'}
          </div>
        ) : (
          <div className="space-y-2.5">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-[#f6f9f9]/70 flex flex-wrap items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded border inline-flex items-center gap-1 ${alertBadgeClass(
                        alert.kind
                      )}`}
                    >
                      {alert.kind === 'Approval Expired' || alert.kind === 'Major Finding' ? (
                        <AlertTriangle className="w-3 h-3" />
                      ) : alert.kind === 'Approval Expiring' ? (
                        <Clock className="w-3 h-3" />
                      ) : (
                        <ShieldAlert className="w-3 h-3" />
                      )}
                      {alert.kind}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-slate-700">
                      {alert.recordId}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">{alert.date}</span>
                  </div>
                  <div className="text-xs font-bold text-[#0b2545]">{alert.supplierName}</div>
                  <p className="text-xs text-slate-700">{alert.message}</p>
                </div>
                <button
                  onClick={() => onOpenProfile(alert.supplierId)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-[#eaf4f3] hover:border-[#bfe6e2] text-xs font-semibold text-[#0b7a72] inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Open profile
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Watched Suppliers Grid */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">
          Watched Suppliers ({watchedSuppliers.length})
        </h2>
        {watchedSuppliers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
            <p className="text-sm font-bold text-slate-800">Your watchlist is empty.</p>
            <p className="text-xs text-slate-600">
              Open any supplier profile and click &ldquo;Add to watchlist&rdquo; to monitor compliance alerts.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {watchedSuppliers.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono text-slate-600">{s.id} · {s.type}</span>
                      <button
                        onClick={() => onOpenProfile(s.id)}
                        className="block text-left text-sm font-bold text-[#0b2545] hover:text-[#0b7a72] cursor-pointer"
                      >
                        {s.name}
                      </button>
                      <span className="text-[11px] text-slate-600">{s.city}, {s.state}</span>
                    </div>
                    <button
                      onClick={() => onRemoveWatchlist(s.id)}
                      title="Remove from watchlist"
                      aria-label={`Remove ${s.name} from watchlist`}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    <div className="bg-[#f6f9f9] p-2 rounded-lg">
                      <span className="text-slate-600 block">Open Major</span>
                      <strong className={`font-mono tabular-nums ${getOpenMajorFindingsCount(s) > 0 ? 'text-rose-700' : 'text-emerald-800'}`}>
                        {getOpenMajorFindingsCount(s)}
                      </strong>
                    </div>
                    <div className="bg-[#f6f9f9] p-2 rounded-lg">
                      <span className="text-slate-600 block">Expired / ≤90d</span>
                      <strong className="font-mono text-[#0b2545] tabular-nums">
                        {getExpiredApprovalsCount(s)} exp · {getExpiringSoonCount(s)} soon
                      </strong>
                    </div>
                    <div className="bg-[#f6f9f9] p-2 rounded-lg">
                      <span className="text-slate-600 block">Median CAPA</span>
                      <strong className="font-mono text-[#0b2545] tabular-nums">{getMedianCapaDays(s)}d</strong>
                    </div>
                    <div className="bg-[#f6f9f9] p-2 rounded-lg">
                      <span className="text-slate-600 block">Last Inspection</span>
                      <strong className="text-[#0b2545]">{getLastInspectionOutcome(s)}</strong>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onOpenProfile(s.id)}
                  className="w-full py-2 rounded-lg bg-[#f0f8f7] hover:bg-[#eaf4f3] border border-[#bfe6e2] text-xs font-bold text-[#0b7a72] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Inspect profile
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Submitted Buyer Requests */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900 inline-flex items-center gap-2">
          <Inbox className="w-4 h-4 text-slate-700" />
          Submitted Buyer Requests ({requests.length})
        </h2>
        {requests.length === 0 ? (
          <p className="text-xs text-slate-600">
            Requests sent via &ldquo;Request access&rdquo;, &ldquo;Request audit slot&rdquo;, or &ldquo;Request quote&rdquo; on any profile will appear here.
          </p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="bg-[#f6f9f9] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Request ID</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Supplier</th>
                  <th className="py-2.5 px-3">Summary</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#0b2545] whitespace-nowrap">{r.id}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">{REQUEST_LABEL[r.type]}</td>
                    <td className="py-2.5 px-3">
                      <button
                        onClick={() => onOpenProfile(r.supplierId)}
                        className="font-semibold text-[#0b7a72] hover:text-[#0b2545] cursor-pointer"
                      >
                        {r.supplierName}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {r.details}
                      {r.targetDateOrWindow && (
                        <span className="block text-[11px] font-mono text-slate-500 mt-0.5">
                          Window: {r.targetDateOrWindow}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
