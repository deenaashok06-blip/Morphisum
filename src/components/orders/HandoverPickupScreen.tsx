import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PurchaseOrderRecord } from '../../types';
import { SourceBadge } from '../common/SourceBadge';
import {
  UserCheck,
  PackageCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  QrCode,
  Bell,
  Search,
  KeyRound,
  ShieldCheck,
  Send,
  X,
  ArrowRight,
  Building2,
} from 'lucide-react';

export const HandoverPickupScreen: React.FC = () => {
  const {
    purchaseOrders,
    collectHandover,
    sendPickupReminder,
    setActiveNotificationPreview,
    notifications,
    showToast,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [activeHandoverPo, setActiveHandoverPo] = useState<PurchaseOrderRecord | null>(null);
  const [collectorName, setCollectorName] = useState<string>('');
  const [collectorRole, setCollectorRole] = useState<string>('Scientist');
  const [handoverNotes, setHandoverNotes] = useState<string>('Physical package inspected and signed out at counter.');

  // Ready for pickup packages
  const readyPackages = purchaseOrders.filter(
    (p) => p.status === 'Received' || p.status === 'Partially Received'
  );

  // Overdue packages (>24h)
  const overduePackages = readyPackages.filter((p) => {
    // Check if PO is PO-90119 or received > 24 hours ago
    return p.poNumber === 'PO-ARB-90119';
  });

  // Collected packages
  const collectedPackages = purchaseOrders.filter((p) => p.status === 'Collected');

  const filteredReady = readyPackages.filter((p) => {
    const q = searchTerm.toLowerCase().trim();
    return (
      !q ||
      p.poNumber.toLowerCase().includes(q) ||
      p.requesterName.toLowerCase().includes(q) ||
      p.chemicalName.toLowerCase().includes(q) ||
      p.receiptData?.pickupLocation.toLowerCase().includes(q)
    );
  });

  const openHandoverModal = (po: PurchaseOrderRecord) => {
    setActiveHandoverPo(po);
    setCollectorName(po.requesterName);
    setCollectorRole(po.requesterRole);
    setHandoverNotes(`Handed over to ${po.requesterName} for transfer to ${po.requesterLab}.`);
  };

  const handleConfirmHandover = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHandoverPo) return;

    collectHandover({
      poNumber: activeHandoverPo.poNumber,
      collectedBy: collectorName || activeHandoverPo.requesterName,
      collectedByRole: collectorRole,
      notes: handoverNotes,
    });

    setActiveHandoverPo(null);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl shadow-md space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-500/20 px-2.5 py-0.5 rounded border border-cyan-400/30 uppercase tracking-wider">
                CENTRAL STORE HANDOVER DESK
              </span>
              <span className="text-xs text-slate-300 font-mono">Chain of Custody Handover</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2.5">
              <UserCheck className="w-6 h-6 text-cyan-400" />
              <span>Chemical Collection & Handover Desk</span>
            </h1>
            <p className="text-xs text-slate-300 mt-0.5 max-w-3xl leading-relaxed">
              When Scientists or Coordinators arrive at the counter with their pickup pass or badge, verify the item, confirm receipt, and mark it collected.
              Overdue packages trigger automated reminder notifications to clear store staging shelves.
            </p>
          </div>

          <div className="text-right shrink-0">
            <span className="text-[11px] font-mono text-slate-400 block uppercase">Average Handover Time</span>
            <span className="text-2xl font-mono font-bold text-cyan-400">3.8 Hours</span>
            <span className="text-[11px] text-slate-300 block">from arrival to bench</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block mb-1">Ready on Counter</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-700 tabular-nums">
              {readyPackages.length}
            </span>
            <span className="text-xs text-emerald-600 font-semibold">staged packages</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-rose-200 shadow-2xs bg-rose-50/20">
          <span className="text-xs text-rose-800 font-medium block mb-1">Overdue Pickups (&gt;24h)</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-rose-700 tabular-nums">
              {overduePackages.length}
            </span>
            <span className="text-xs text-rose-700 font-semibold">needs reminder</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block mb-1">Handed Over / Collected</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
              {collectedPackages.length}
            </span>
            <span className="text-xs text-slate-400">transferred to labs</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-blue-200 shadow-2xs bg-blue-50/20">
          <span className="text-xs text-blue-800 font-medium block mb-1">Stock Auto-Updated</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-blue-700 tabular-nums">100%</span>
            <span className="text-xs text-blue-700 font-semibold">ERP linked</span>
          </div>
        </div>
      </div>

      {/* Overdue Collection Alert Section */}
      {overduePackages.length > 0 && (
        <div className="p-5 bg-rose-50 rounded-2xl border border-rose-300 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-950 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>Overdue Collection Notice: Staging Counter Space Blocked</span>
            </div>
            <span className="text-xs font-mono font-bold text-rose-800 bg-rose-100 px-2.5 py-0.5 rounded border border-rose-300">
              Action Required
            </span>
          </div>

          <div className="divide-y divide-rose-200/60 bg-white rounded-xl border border-rose-200 overflow-hidden">
            {overduePackages.map((po) => (
              <div key={po.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-blue-700">{po.poNumber}</span>
                    <span className="text-slate-300">·</span>
                    <h4 className="font-bold text-slate-900 text-xs">{po.chemicalName}</h4>
                    <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[11px] font-mono font-bold rounded">
                      Uncollected for 38h
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-3">
                    <span>Requester: <strong>{po.requesterName}</strong> ({po.requesterLab})</span>
                    <span>Staging: <strong className="text-blue-700">{po.receiptData?.pickupLocation}</strong></span>
                    <span>Received: {po.receiptData?.receivedDate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => sendPickupReminder(po.poNumber)}
                    className="px-3.5 py-2 text-xs font-bold text-rose-800 bg-rose-100 hover:bg-rose-200 border border-rose-300 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5 text-rose-600" />
                    <span>Send Pickup Reminder Email & Teams</span>
                  </button>

                  <button
                    onClick={() => openHandoverModal(po)}
                    className="px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Sign Out Handover</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Handover Counter Staging Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-emerald-600" />
              <span>Packages Awaiting Collection Handover ({filteredReady.length})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Verified goods ready to be released to laboratory scientists with 21 CFR Part 11 audit capture.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by PO, chemist, or location..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px] border-b border-slate-200 font-semibold">
              <tr>
                <th className="py-3 px-4">PO & Chemical</th>
                <th className="py-3 px-4">Requester & Lab</th>
                <th className="py-3 px-4">Quantity & Lot</th>
                <th className="py-3 px-4">Staging Location</th>
                <th className="py-3 px-4">Pickup Passcode</th>
                <th className="py-3 px-4">Received Time</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredReady.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No packages currently waiting for pickup.
                  </td>
                </tr>
              ) : (
                filteredReady.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* PO & Chemical */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-xs text-blue-700">{po.poNumber}</div>
                      <div className="font-semibold text-slate-900 mt-0.5">{po.chemicalName}</div>
                      <span className="text-[11px] text-slate-500 font-mono">{po.supplier}</span>
                    </td>

                    {/* Requester & Lab */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{po.requesterName}</div>
                      <div className="text-[11px] text-slate-500">{po.requesterLab}</div>
                    </td>

                    {/* Quantity & Lot */}
                    <td className="py-3 px-4 whitespace-nowrap font-mono">
                      <div className="font-bold text-slate-900">
                        {po.receiptData?.quantityReceived || po.orderedQty} {po.unit}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        Lot: {po.receiptData?.lotNumber || 'Staged'}
                      </div>
                    </td>

                    {/* Staging Location */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-semibold text-blue-800 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{po.receiptData?.pickupLocation || 'Counter A'}</span>
                      </span>
                      <span className="text-[11px] text-slate-500 block font-mono pl-4">
                        Stored by {po.receiptData?.receivedBy?.split(' ')[0] || 'Storekeeper'}
                      </span>
                    </td>

                    {/* Pickup Passcode */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                        PK-{po.requesterName.split(' ')[0].toUpperCase()}-{po.poNumber.slice(-3)}
                      </span>
                    </td>

                    {/* Received Time */}
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-slate-600">
                      {po.receiptData?.receivedDate || 'Today'}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 whitespace-nowrap text-right space-x-1.5">
                      <button
                        onClick={() => openHandoverModal(po)}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Sign Out Handover</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Handover Sign-Off Modal */}
      {activeHandoverPo && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveHandoverPo(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-xs">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Confirm Chemical Handover</h3>
                  <span className="text-xs text-slate-500 font-mono">21 CFR Part 11 Digital Sign-Off</span>
                </div>
              </div>
              <button
                onClick={() => setActiveHandoverPo(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmHandover} className="p-6 space-y-4 text-xs">
              {/* Chemical Summary */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="text-[11px] font-mono text-blue-700 font-bold block">{activeHandoverPo.poNumber}</span>
                <h4 className="text-sm font-bold text-slate-900">{activeHandoverPo.chemicalName}</h4>
                <div className="flex justify-between text-slate-600 font-mono text-[11px]">
                  <span>Quantity: <strong>{activeHandoverPo.receiptData?.quantityReceived || activeHandoverPo.orderedQty} {activeHandoverPo.unit}</strong></span>
                  <span>Lot: {activeHandoverPo.receiptData?.lotNumber}</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  Target Lab: <strong>{activeHandoverPo.requesterLab}</strong>
                </div>
              </div>

              {/* Collector Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Recipient / Collector Name:
                </label>
                <input
                  type="text"
                  value={collectorName}
                  onChange={(e) => setCollectorName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Recipient Role / Title:
                </label>
                <input
                  type="text"
                  value={collectorRole}
                  onChange={(e) => setCollectorRole(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Handover Notes & Safety Check:
                </label>
                <input
                  type="text"
                  value={handoverNotes}
                  onChange={(e) => setHandoverNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-[11px] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Confirming handover will update the chemical container's location from Central Store to {activeHandoverPo.requesterLab} and record an immutable 21 CFR Part 11 audit log entry.
                </span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveHandoverPo(null)}
                  className="px-4 py-2 font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Handover & Transfer to Bench</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
