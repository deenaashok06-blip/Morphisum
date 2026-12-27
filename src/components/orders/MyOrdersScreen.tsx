import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PurchaseOrderRecord, PurchaseOrderStatus } from '../../types';
import { SourceBadge } from '../common/SourceBadge';
import {
  ShoppingCart,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Package,
  Truck,
  Snowflake,
  Flame,
  ShieldAlert,
  MapPin,
  ExternalLink,
  QrCode,
  Bell,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const MyOrdersScreen: React.FC = () => {
  const {
    purchaseOrders,
    currentRole,
    setActiveNotificationPreview,
    notifications,
    setCurrentScreen,
    setPrefilledPoForReceipt,
    showToast,
  } = useApp();

  // Chemist selector filter (defaults to Marcus Chen or All)
  const [selectedRequester, setSelectedRequester] = useState<string>('Marcus Chen');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Requesters list
  const requesters = Array.from(new Set(purchaseOrders.map((p) => p.requesterName))).sort();

  // Filtered orders
  const filteredOrders = purchaseOrders.filter((po) => {
    const matchesRequester = selectedRequester === 'all' || po.requesterName === selectedRequester;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'delayed' && (po.status === 'Delayed' || po.isDelayed)) ||
      po.status === statusFilter;
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      po.poNumber.toLowerCase().includes(q) ||
      po.requisitionId.toLowerCase().includes(q) ||
      po.chemicalName.toLowerCase().includes(q) ||
      po.casNumber.toLowerCase().includes(q) ||
      po.supplier.toLowerCase().includes(q);

    return matchesRequester && matchesStatus && matchesSearch;
  });

  // Ready for pickup orders for current selected requester
  const readyPickups = purchaseOrders.filter(
    (p) =>
      (selectedRequester === 'all' || p.requesterName === selectedRequester) &&
      (p.status === 'Received' || p.status === 'Partially Received')
  );

  // Delayed orders
  const delayedOrders = purchaseOrders.filter(
    (p) =>
      (selectedRequester === 'all' || p.requesterName === selectedRequester) &&
      (p.status === 'Delayed' || p.isDelayed)
  );

  const openPickupPass = (poNumber: string) => {
    const notif = notifications.find((n) => n.poNumber === poNumber);
    if (notif) {
      setActiveNotificationPreview(notif);
    } else {
      const po = purchaseOrders.find((p) => p.poNumber === poNumber);
      if (po && po.receiptData) {
        setActiveNotificationPreview({
          id: `NOTIF-${po.poNumber.slice(-4)}`,
          poNumber: po.poNumber,
          recipientName: po.requesterName,
          recipientEmail: po.requesterEmail,
          chemicalName: po.chemicalName,
          quantity: `${po.receiptData.quantityReceived} ${po.unit}`,
          lotNumber: po.receiptData.lotNumber,
          pickupLocation: po.receiptData.pickupLocation,
          pickupCode: `PK-${po.requesterName.split(' ')[0].toUpperCase()}-${po.poNumber.slice(-3)}`,
          handlingInstructions: po.receiptData.handlingInstructions,
          emailSubject: `Chemical Arrival: ${po.chemicalName} (${po.poNumber})`,
          emailBody: `Your order ${po.poNumber} has arrived at Central Store.`,
          teamsMessage: `Your order ${po.chemicalName} is ready for collection at ${po.receiptData.pickupLocation}.`,
          sentAt: po.receiptData.receivedDate,
          status: 'Delivered',
        });
      } else {
        showToast(`Item ${poNumber} is still in transit.`);
      }
    }
  };

  const getStatusBadge = (status: PurchaseOrderStatus, isDelayed?: boolean) => {
    if (isDelayed || status === 'Delayed') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
          <AlertTriangle className="w-3 h-3 text-rose-600" />
          Delayed
        </span>
      );
    }
    switch (status) {
      case 'Ordered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
            <Clock className="w-3 h-3 text-slate-500" />
            Ordered in Ariba
          </span>
        );
      case 'Shipped':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
            <Truck className="w-3 h-3 text-indigo-600" />
            Shipped (In Transit)
          </span>
        );
      case 'Received':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Ready for Pickup
          </span>
        );
      case 'Partially Received':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            Partial Delivery
          </span>
        );
      case 'Collected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
            <CheckCircle2 className="w-3 h-3 text-slate-500" />
            Collected
          </span>
        );
      default:
        return <span className="px-2 py-0.5 rounded text-xs">{status}</span>;
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white rounded-2xl shadow-md space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-500/20 px-2.5 py-0.5 rounded border border-cyan-400/30 uppercase tracking-wider">
                SAP Ariba Live Requisition Feed
              </span>
              <span className="text-xs text-slate-300 font-mono">Zero Extra Data Entry</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2.5">
              <ShoppingCart className="w-6 h-6 text-cyan-400" />
              <span>My Chemical Purchase Orders (Order-to-Receipt)</span>
            </h1>
            <p className="text-xs text-slate-300 mt-0.5 max-w-3xl leading-relaxed">
              Chemists place orders in SAP Ariba as usual. Morphisum continuously tracks shipment progress, staging in Central Stores, and notifies you the instant your chemical arrives for collection.
            </p>
          </div>

          {/* Quick Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setCurrentScreen('inv_receipt')}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Package className="w-4 h-4 text-slate-950" />
              <span>Switch to Goods Receipt View →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Proactive Pickup Alert (Hero Callout if received items exist) */}
      {readyPickups.length > 0 && (
        <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-300 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 animate-bounce" />
              <span>{readyPickups.length} Chemical Package(s) Waiting at Central Store Handover Desk!</span>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Immediate Collection Available
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {readyPickups.map((po) => (
              <div
                key={po.id}
                className="p-3.5 bg-white rounded-xl border border-emerald-200 shadow-2xs space-y-2 text-xs hover:border-emerald-300 transition-all"
              >
                <div className="flex items-start justify-between gap-1">
                  <div>
                    <span className="font-mono text-xs font-bold text-blue-700 block">{po.poNumber}</span>
                    <h4 className="font-bold text-slate-900">{po.chemicalName}</h4>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-mono font-bold text-[11px] rounded">
                    Ready
                  </span>
                </div>

                <div className="space-y-1 text-slate-600 text-[11px] pt-1 border-t border-slate-100">
                  <div className="flex items-center gap-1 text-blue-700 font-medium">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{po.receiptData?.pickupLocation || 'Central Store Counter A'}</span>
                  </div>
                  <div className="flex justify-between font-mono text-[11px] text-slate-500">
                    <span>Qty: {po.receiptData?.quantityReceived || po.orderedQty} {po.unit}</span>
                    <span>Lot: {po.receiptData?.lotNumber || 'Staged'}</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    onClick={() => openPickupPass(po.poNumber)}
                    className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>View Pickup Pass & Instructions</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delayed Orders Warning Callout */}
      {delayedOrders.length > 0 && (
        <div className="p-4 bg-rose-50 rounded-xl border border-rose-200 text-xs space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 text-rose-900 font-bold">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Supplier Shipment Delay Notification ({delayedOrders.length} order affected)</span>
          </div>
          <div className="space-y-1 text-rose-800 leading-relaxed pl-6">
            {delayedOrders.map((d) => (
              <div key={d.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span>
                  <strong>{d.chemicalName}</strong> ({d.poNumber}): {d.delayReason}
                </span>
                <span className="font-mono text-rose-700 font-bold shrink-0">
                  Expected: {d.expectedDeliveryDate}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by PO number (e.g. PO-ARB-90101), chemical name, CAS, or supplier..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          {/* Requester Select Filter */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">Requester:</label>
            <select
              value={selectedRequester}
              onChange={(e) => setSelectedRequester(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Requesters (20 POs)</option>
              {requesters.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Segmented Filter */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
          {[
            { id: 'all', label: 'All Orders' },
            { id: 'Received', label: 'Ready for Pickup' },
            { id: 'Shipped', label: 'In Transit (Shipped)' },
            { id: 'delayed', label: 'Delayed' },
            { id: 'Partially Received', label: 'Partial Delivery' },
            { id: 'Ordered', label: 'Processing' },
            { id: 'Collected', label: 'Collected Handover' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1 font-medium rounded-lg transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4">PO & Requisition</th>
                <th className="py-3 px-4">Requester & Lab</th>
                <th className="py-3 px-4">Chemical & Grade</th>
                <th className="py-3 px-4">Qty & Pack</th>
                <th className="py-3 px-4">Supplier & Cost Center</th>
                <th className="py-3 px-4">Expected Date</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4 text-right">Pickup & Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No orders match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((po) => {
                  const isReady = po.status === 'Received' || po.status === 'Partially Received';

                  return (
                    <tr
                      key={po.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isReady ? 'bg-emerald-50/20' : po.status === 'Delayed' ? 'bg-rose-50/15' : ''
                      }`}
                    >
                      {/* PO Number & Requisition */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono font-bold text-xs text-blue-700">{po.poNumber}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{po.requisitionId}</div>
                        <div className="mt-1">
                          <SourceBadge system={po.sourceSystem} recordId={po.poNumber} lastSynced={po.lastSynced} compact />
                        </div>
                      </td>

                      {/* Requester & Lab */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{po.requesterName}</div>
                        <div className="text-[11px] text-slate-500">{po.requesterLab}</div>
                      </td>

                      {/* Chemical & Grade */}
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span>{po.chemicalName}</span>
                          {po.isColdChain && (
                            <span title="Cold Chain (2°C - 8°C)">
                              <Snowflake className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                            </span>
                          )}
                          {po.hazardClass.includes('Flammable') && (
                            <span title="Flammable Liquid">
                              <Flame className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {po.grade} · CAS: {po.casNumber}
                        </div>
                      </td>

                      {/* Qty & Pack */}
                      <td className="py-3 px-4 whitespace-nowrap font-mono">
                        <strong className="text-slate-900 font-bold">
                          {po.orderedQty} {po.unit}
                        </strong>
                        <span className="text-[11px] text-slate-400 block">
                          Pack: {po.packSize} {po.unit}
                        </span>
                      </td>

                      {/* Supplier & Cost Center */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-slate-800 font-medium">{po.supplier}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{po.costCentre}</div>
                      </td>

                      {/* Expected Date */}
                      <td className="py-3 px-4 whitespace-nowrap font-mono text-xs">
                        <div className={po.isDelayed ? 'text-rose-700 font-bold' : 'text-slate-800'}>
                          {po.expectedDeliveryDate}
                        </div>
                        <span className="text-[11px] text-slate-500">Ordered: {po.orderDate}</span>
                      </td>

                      {/* Order Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {getStatusBadge(po.status, po.isDelayed)}
                        {po.receiptData && (
                          <div className="text-[11px] text-emerald-700 font-mono mt-1 font-semibold flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="truncate max-w-[140px]">{po.receiptData.pickupLocation}</span>
                          </div>
                        )}
                      </td>

                      {/* Pickup & Actions */}
                      <td className="py-3 px-4 whitespace-nowrap text-right space-x-1.5">
                        {isReady ? (
                          <button
                            onClick={() => openPickupPass(po.poNumber)}
                            className="px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>Pickup Pass</span>
                          </button>
                        ) : po.status === 'Shipped' ? (
                          <button
                            onClick={() => {
                              setPrefilledPoForReceipt(po.poNumber);
                              setCurrentScreen('inv_receipt');
                            }}
                            className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                            title="Receive this shipment in central store"
                          >
                            <Package className="w-3.5 h-3.5 text-blue-600" />
                            <span>Receive in Store</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">In Procurement</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
