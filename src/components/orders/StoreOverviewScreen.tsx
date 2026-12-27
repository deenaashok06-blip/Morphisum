import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SourceBadge } from '../common/SourceBadge';
import {
  Store,
  Clock,
  AlertTriangle,
  Snowflake,
  Flame,
  ShieldAlert,
  Bell,
  CheckCircle2,
  PackageCheck,
  UserCheck,
  ArrowRight,
  Search,
  Filter,
  Send,
  Building2,
  QrCode,
  Thermometer,
  Layers,
  Sparkles,
} from 'lucide-react';

export const StoreOverviewScreen: React.FC = () => {
  const {
    purchaseOrders,
    notifications,
    sendPickupReminder,
    setActiveNotificationPreview,
    collectHandover,
    setCurrentScreen,
    setPrefilledPoForReceipt,
    showToast,
  } = useApp();

  const [filterZone, setFilterZone] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'awaiting' | 'cold_chain' | 'overdue' | 'log'>('awaiting');

  // Filter items that are received and waiting for collection
  const awaitingCollection = purchaseOrders.filter(
    (p) => p.status === 'Received' || p.status === 'Partially Received'
  );

  // Cold chain items needing urgent pickup
  const coldChainUrgent = awaitingCollection.filter((p) => p.isColdChain);

  // Overdue collections (>24 hours)
  const overdueCollections = awaitingCollection.filter((p) => {
    // Specifically PO-90119 or any received >24h
    return p.poNumber === 'PO-ARB-90119' || (p.receiptData?.receivedDate && p.receiptData.receivedDate.includes('10-14'));
  });

  // Calculate elapsed time description for demo
  const getElapsedStagingInfo = (poNumber: string) => {
    if (poNumber === 'PO-ARB-90119') {
      return { hours: 38, text: '38h uncollected', isOverdue: true, badgeColor: 'bg-rose-100 text-rose-800 border-rose-300' };
    }
    if (poNumber === 'PO-ARB-90104') {
      return { hours: 6.5, text: '6.5h staged (Cold Chain)', isOverdue: false, isColdChain: true, badgeColor: 'bg-cyan-100 text-cyan-800 border-cyan-300' };
    }
    if (poNumber === 'PO-ARB-90103') {
      return { hours: 18.2, text: '18h staged', isOverdue: false, badgeColor: 'bg-amber-100 text-amber-800 border-amber-300' };
    }
    return { hours: 2.1, text: '2h staged (Fresh)', isOverdue: false, badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
  };

  // Filtered by zone and search
  const filteredItems = awaitingCollection.filter((po) => {
    const loc = (po.receiptData?.pickupLocation || '').toLowerCase();
    const matchesZone =
      filterZone === 'all' ||
      (filterZone === 'cold_room' && loc.includes('cold room')) ||
      (filterZone === 'flammables' && loc.includes('flammable')) ||
      (filterZone === 'counter_a' && loc.includes('counter a')) ||
      (filterZone === 'toxic_vault' && loc.includes('toxic'));

    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      po.poNumber.toLowerCase().includes(q) ||
      po.chemicalName.toLowerCase().includes(q) ||
      po.requesterName.toLowerCase().includes(q) ||
      po.supplier.toLowerCase().includes(q);

    if (activeTab === 'cold_chain') return matchesZone && matchesSearch && po.isColdChain;
    if (activeTab === 'overdue') {
      const elapsed = getElapsedStagingInfo(po.poNumber);
      return matchesZone && matchesSearch && elapsed.isOverdue;
    }

    return matchesZone && matchesSearch;
  });

  const handleSendAllReminders = () => {
    overdueCollections.forEach((po) => {
      sendPickupReminder(po.poNumber);
    });
    showToast(`Automated reminder notifications dispatched for ${overdueCollections.length} overdue orders!`);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl shadow-md space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[11px] font-mono font-bold text-cyan-300 bg-cyan-500/20 px-2.5 py-0.5 rounded border border-cyan-400/30 uppercase tracking-wider whitespace-nowrap">
                CENTRAL STORE OVERVIEW
              </span>
              <span className="text-xs text-slate-300 font-mono">Real-Time Staging & Retention</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2.5">
              <Store className="w-6 h-6 text-cyan-400" />
              <span>Chemical Store Overview & Awaiting Collection</span>
            </h1>
            <p className="text-xs text-slate-300 mt-0.5 max-w-3xl leading-relaxed">
              Live status of all received packages awaiting scientist collection at Central Store. Monitor shelf retention times, expedite temperature-sensitive cold-chain pickups, and trigger automated reminders for overdue orders.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setCurrentScreen('inv_receipt')}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>+ Receive New Goods</span>
            </button>
            <button
              onClick={() => setCurrentScreen('inv_handover')}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>Handover Desk →</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Awaiting */}
        <div
          onClick={() => setActiveTab('awaiting')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'awaiting'
              ? 'bg-blue-50/50 border-blue-400 shadow-sm'
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-medium">Awaiting Collection</span>
            <PackageCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
              {awaitingCollection.length}
            </span>
            <span className="text-xs text-blue-700 font-semibold">packages staged</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Avg retention: 4.2h</span>
        </div>

        {/* Cold-Chain Critical */}
        <div
          onClick={() => setActiveTab('cold_chain')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'cold_chain'
              ? 'bg-cyan-50 border-cyan-400 shadow-sm'
              : 'bg-white border-cyan-200 hover:border-cyan-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-cyan-800 mb-1">
            <span className="font-semibold flex items-center gap-1">
              <Snowflake className="w-3.5 h-3.5 text-cyan-600" />
              <span>Cold-Chain Urgent</span>
            </span>
            <Thermometer className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-cyan-700 tabular-nums">
              {coldChainUrgent.length}
            </span>
            <span className="text-xs text-cyan-700 font-semibold">2°C–8°C items</span>
          </div>
          <span className="text-[11px] text-cyan-600 font-medium mt-1 block">CR-1 Cold Room at 3.4°C [OK]</span>
        </div>

        {/* Overdue Collections */}
        <div
          onClick={() => setActiveTab('overdue')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'overdue'
              ? 'bg-rose-50 border-rose-400 shadow-sm'
              : 'bg-white border-rose-200 hover:border-rose-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-rose-800 mb-1">
            <span className="font-semibold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>Overdue (&gt;24h)</span>
            </span>
            <Clock className="w-4 h-4 text-rose-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-rose-700 tabular-nums">
              {overdueCollections.length}
            </span>
            <span className="text-xs text-rose-700 font-semibold">blocking shelves</span>
          </div>
          <span className="text-[11px] text-rose-600 font-medium mt-1 block">Needs reminder notice</span>
        </div>

        {/* Notification Delivery Rate */}
        <div
          onClick={() => setActiveTab('log')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'log'
              ? 'bg-slate-100 border-slate-400 shadow-sm'
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-medium">Notification Feed</span>
            <Bell className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-indigo-700 tabular-nums">
              {notifications.length}
            </span>
            <span className="text-xs text-emerald-600 font-semibold">100% delivered</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Email, Teams & In-App</span>
        </div>
      </div>

      {/* Overdue Collection Alert Callout Banner */}
      {overdueCollections.length > 0 && (
        <div className="p-4 bg-rose-50 rounded-2xl border border-rose-300 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-rose-200 text-rose-800 shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-rose-700" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-950">
                Action Required: {overdueCollections.length} package(s) have been sitting uncollected for over 24 hours
              </h3>
              <p className="text-xs text-rose-700 mt-0.5">
                Packages occupy critical staging shelf capacity at Counter A and Flammables Bay. Send automated push reminders to re-notify the requesters.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleSendAllReminders}
              className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Broadcast Reminder to All Requesters</span>
            </button>
          </div>
        </div>
      )}

      {/* Central Store Staging Zones Physical Layout Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Central Store Staging Bays & Capacity</span>
            </h3>
            <p className="text-xs text-slate-500">
              Live capacity and items currently occupying designated storage bays.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 shrink-0">Building 1 · Ground Floor</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Bay 1: Staging Counter A */}
          <div
            onClick={() => setFilterZone(filterZone === 'counter_a' ? 'all' : 'counter_a')}
            className={`p-3.5 rounded-xl border text-xs transition-all cursor-pointer min-w-0 ${
              filterZone === 'counter_a'
                ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20'
                : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
              <span className="font-bold text-slate-900">Counter A</span>
              <span className="text-[11px] font-mono px-2 py-0.5 bg-slate-200 text-slate-700 rounded whitespace-nowrap">
                15–25°C
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2">General reagents and buffers awaiting same-day pickup.</p>
            <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
              <span className="text-slate-600"><strong>1 / 8</strong> slots</span>
              <span className="text-emerald-700 font-semibold">Available</span>
            </div>
          </div>

          {/* Bay 2: Cold Room CR-1 */}
          <div
            onClick={() => setFilterZone(filterZone === 'cold_room' ? 'all' : 'cold_room')}
            className={`p-3.5 rounded-xl border text-xs transition-all cursor-pointer min-w-0 ${
              filterZone === 'cold_room'
                ? 'border-cyan-500 bg-cyan-50/40 ring-2 ring-cyan-500/20'
                : 'border-cyan-200 hover:border-cyan-300 bg-cyan-50/20'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
              <span className="font-bold text-cyan-950 flex items-center gap-1">
                <Snowflake className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                <span>Cold Room CR-1</span>
              </span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-cyan-200 text-cyan-800 rounded whitespace-nowrap">
                2–8°C
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2">Reference standards and temperature-sensitive impurities.</p>
            <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
              <span className="text-slate-600"><strong>1 / 4</strong> trays</span>
              <span className="text-cyan-700 font-semibold">Monitored</span>
            </div>
          </div>

          {/* Bay 3: Flammables Bay F-1 */}
          <div
            onClick={() => setFilterZone(filterZone === 'flammables' ? 'all' : 'flammables')}
            className={`p-3.5 rounded-xl border text-xs transition-all cursor-pointer min-w-0 ${
              filterZone === 'flammables'
                ? 'border-amber-500 bg-amber-50/40 ring-2 ring-amber-500/20'
                : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
              <span className="font-bold text-slate-900 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Flammables F-1</span>
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 bg-amber-100 text-amber-800 rounded whitespace-nowrap">
                Fire Rated
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2">Class 3 flammable solvents in secondary containment.</p>
            <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
              <span className="text-slate-600"><strong>1 / 12</strong> slots</span>
              <span className="text-amber-700 font-semibold">Secured</span>
            </div>
          </div>

          {/* Bay 4: Toxic Vault FC-2 */}
          <div
            onClick={() => setFilterZone(filterZone === 'toxic_vault' ? 'all' : 'toxic_vault')}
            className={`p-3.5 rounded-xl border text-xs transition-all cursor-pointer min-w-0 ${
              filterZone === 'toxic_vault'
                ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/20'
                : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
              <span className="font-bold text-slate-900 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>Toxic Vault FC-2</span>
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded whitespace-nowrap">
                Keyed
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2">Class 6.1 toxic reagents and hazardous intermediates.</p>
            <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
              <span className="text-slate-600"><strong>0 / 6</strong> lockers</span>
              <span className="text-emerald-700 font-semibold">Vacant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Table & Filter Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden space-y-4 p-6">
        {/* Navigation Tabs and Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
            <button
              onClick={() => setActiveTab('awaiting')}
              className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                activeTab === 'awaiting' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Awaiting ({awaitingCollection.length})
            </button>
            <button
              onClick={() => setActiveTab('cold_chain')}
              className={`px-3 py-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                activeTab === 'cold_chain' ? 'bg-white text-cyan-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5 text-cyan-600" />
              <span>Cold-Chain Urgent ({coldChainUrgent.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('overdue')}
              className={`px-3 py-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                activeTab === 'overdue' ? 'bg-white text-rose-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>Overdue Collections ({overdueCollections.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('log')}
              className={`px-3 py-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                activeTab === 'log' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bell className="w-3.5 h-3.5 text-slate-500" />
              <span>Dispatch Log ({notifications.length})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search chemical, PO, chemist..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Tab 1, 2, 3: Awaiting Items Table */}
        {activeTab !== 'log' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[11px] border-b border-slate-200 font-semibold">
                <tr>
                  <th className="py-3 px-4">PO & Chemical</th>
                  <th className="py-3 px-4">Requester & Lab</th>
                  <th className="py-3 px-4">Staging Location</th>
                  <th className="py-3 px-4">Shelf Retention Time</th>
                  <th className="py-3 px-4">Special Handling</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No packages matching current criteria.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((po) => {
                    const elapsed = getElapsedStagingInfo(po.poNumber);
                    return (
                      <tr key={po.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* PO & Chemical */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-blue-700">{po.poNumber}</span>
                            <SourceBadge system="SAP Ariba" recordId={po.requisitionId} />
                          </div>
                          <div className="font-semibold text-slate-900 mt-0.5">{po.chemicalName}</div>
                          <span className="text-[11px] text-slate-500 font-mono">
                            {po.receiptData?.quantityReceived || po.orderedQty} {po.unit} · Lot: {po.receiptData?.lotNumber || 'Staged'}
                          </span>
                        </td>

                        {/* Requester & Lab */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-semibold text-slate-900">{po.requesterName}</div>
                          <div className="text-[11px] text-slate-500">{po.requesterLab}</div>
                          <span className="text-[11px] font-mono text-slate-500">{po.costCentre}</span>
                        </td>

                        {/* Staging Location */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            <span className="text-blue-700">{po.receiptData?.pickupLocation || 'Counter A'}</span>
                          </div>
                          <span className="text-[11px] text-slate-500 block font-mono">
                            Received by {po.receiptData?.receivedBy?.split(' ')[0] || 'Carlos'}
                          </span>
                        </td>

                        {/* Shelf Retention Time */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg border ${elapsed.badgeColor}`}
                            >
                              <Clock className="w-3 h-3 inline mr-1 -mt-0.5" />
                              {elapsed.text}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 block font-mono mt-0.5">
                            Since {po.receiptData?.receivedDate || 'Today'}
                          </span>
                        </td>

                        {/* Special Handling */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          {po.isColdChain ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-300">
                              <Snowflake className="w-3 h-3 text-cyan-600" />
                              <span>2°C–8°C Cold Chain</span>
                            </span>
                          ) : po.hazardClass.includes('Flammable') ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                              <Flame className="w-3 h-3 text-amber-600" />
                              <span>Class 3 Flammable</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700">
                              <span>Standard Ambient</span>
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 whitespace-nowrap text-right space-x-1.5">
                          <button
                            onClick={() => sendPickupReminder(po.poNumber)}
                            title="Send Automated Reminder to Chemist"
                            className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <Bell className="w-3.5 h-3.5 text-amber-600" />
                            <span>Remind</span>
                          </button>

                          <button
                            onClick={() => {
                              const notif = notifications.find((n) => n.poNumber === po.poNumber);
                              if (notif) {
                                setActiveNotificationPreview(notif);
                              } else {
                                showToast(`Viewing notification pass for ${po.poNumber}`);
                              }
                            }}
                            className="px-2.5 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>Pass</span>
                          </button>

                          <button
                            onClick={() => {
                              collectHandover({
                                poNumber: po.poNumber,
                                collectedBy: po.requesterName,
                                collectedByRole: po.requesterRole,
                                notes: 'Signed out from Store Overview desk.',
                              });
                            }}
                            className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Handover</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Tab 4: Real-Time Notification Log */
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-semibold text-slate-700">
                Automated Omnichannel Dispatch Log (Email, MS Teams, In-App)
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Audited & Timestamped
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-slate-50/50 rounded-lg px-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-blue-700">{notif.poNumber}</span>
                      <span className="text-slate-300">·</span>
                      <span className="font-semibold text-slate-900">{notif.chemicalName}</span>
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-mono font-bold rounded">
                        {notif.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-3">
                      <span>Recipient: <strong>{notif.recipientName}</strong> ({notif.recipientEmail})</span>
                      <span>Staging: {notif.pickupLocation}</span>
                      <span>Pickup PIN: <strong className="font-mono text-blue-700">{notif.pickupCode}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono text-slate-400">{notif.sentAt}</span>
                    <button
                      onClick={() => setActiveNotificationPreview(notif)}
                      className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <span>Preview Message</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
