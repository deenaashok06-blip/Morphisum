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
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1360px] mx-auto">
      {/* Header Anchor Band */}
      <div className="px-6 py-6 sm:px-8 sm:py-7 bg-[#0b2545] text-white rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#bfe6e2]">
              <span>Morphisum Order-to-Receipt</span>
              <span aria-hidden="true">·</span>
              <span>Central store staging &amp; retention</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white flex items-center gap-2.5">
              <Store className="w-5 h-5 text-[#bfe6e2] shrink-0" />
              <span>Store overview &amp; awaiting collection</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#d9e5f0] max-w-3xl leading-relaxed">
              Live status of received packages awaiting scientist collection at Central Store. Monitor shelf retention times, expedite cold-chain pickups, and dispatch reminders for overdue orders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentScreen('inv_receipt')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0b7a72] hover:bg-[#0e8f86] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>+ Receive goods</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentScreen('inv_handover')}
              className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/16 border border-white/15 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Handover desk →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Unified Hairline-Divided KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-slate-200/80 pb-6 gap-y-5 lg:gap-y-0 lg:divide-x lg:divide-slate-200/80">
        <button
          type="button"
          onClick={() => setActiveTab('awaiting')}
          className="text-left lg:pr-6 flex items-start gap-3 group cursor-pointer"
        >
          <span className={`p-2 rounded-lg shrink-0 mt-0.5 ${activeTab === 'awaiting' ? 'bg-[#0b2545] text-white' : 'bg-[#eaf4f3] text-[#0b2545]'}`}>
            <PackageCheck className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-slate-500 group-hover:text-[#0b2545] transition-colors">Awaiting collection</div>
            <div className="text-2xl font-bold font-mono text-[#0b2545] tabular-nums">
              {awaitingCollection.length}
            </div>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums">Avg 4.2h staged</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('cold_chain')}
          className="text-left lg:px-6 flex items-start gap-3 group cursor-pointer"
        >
          <span className={`p-2 rounded-lg shrink-0 mt-0.5 ${activeTab === 'cold_chain' ? 'bg-[#0b7a72] text-white' : 'bg-[#eaf4f3] text-[#0b7a72]'}`}>
            <Snowflake className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-[#0b7a72] font-medium">Cold-chain urgent</div>
            <div className="text-2xl font-bold font-mono text-[#0b7a72] tabular-nums">
              {coldChainUrgent.length}
            </div>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums">CR-1 · 3.4°C OK</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('overdue')}
          className="text-left lg:px-6 flex items-start gap-3 group cursor-pointer"
        >
          <span className={`p-2 rounded-lg shrink-0 mt-0.5 ${activeTab === 'overdue' ? 'bg-rose-700 text-white' : 'bg-rose-50 text-rose-700'}`}>
            <AlertTriangle className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-rose-700 font-medium">Overdue (&gt;24h)</div>
            <div className="text-2xl font-bold font-mono text-rose-700 tabular-nums">
              {overdueCollections.length}
            </div>
            <span className="text-[11px] text-slate-500">Needs reminder</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('log')}
          className="text-left lg:pl-6 flex items-start gap-3 group cursor-pointer"
        >
          <span className={`p-2 rounded-lg shrink-0 mt-0.5 ${activeTab === 'log' ? 'bg-[#0b2545] text-white' : 'bg-slate-100 text-slate-700'}`}>
            <Bell className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-slate-500 group-hover:text-[#0b2545] transition-colors">Dispatch log</div>
            <div className="text-2xl font-bold font-mono text-[#0b2545] tabular-nums">
              {notifications.length}
            </div>
            <span className="text-[11px] text-[#0b7a72]">100% delivered</span>
          </div>
        </button>
      </div>

      {/* Overdue Collection Alert Strip */}
      {overdueCollections.length > 0 && (
        <div className="px-5 py-4 bg-rose-50/70 rounded-xl border border-rose-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-rose-950">
                {overdueCollections.length} package(s) uncollected for over 24 hours
              </h3>
              <p className="text-xs text-rose-800/90 mt-0.5">
                Occupying staging shelf capacity at Counter A and Flammables Bay. Send automated reminders to requesters.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendAllReminders}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Broadcast reminders</span>
          </button>
        </div>
      )}

      {/* Central Store Staging Zones Physical Layout Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#0b2545] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0b7a72] shrink-0" />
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
                ? 'border-[#0b7a72] bg-[#f0f8f7] ring-1 ring-[#0b7a72]/30'
                : 'border-slate-200 hover:border-slate-300 bg-[#f6f9f9]/60'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
              <span className="font-bold text-[#0b2545]">Counter A</span>
              <span className="text-[11px] font-mono text-slate-600 whitespace-nowrap tabular-nums">
                15–25°C
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2">General reagents and buffers awaiting same-day pickup.</p>
            <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
              <span className="text-slate-600 tabular-nums"><strong>1 / 8</strong> slots</span>
              <span className="text-emerald-700 font-semibold">Available</span>
            </div>
          </div>

          {/* Bay 2: Cold Room CR-1 */}
          <div
            onClick={() => setFilterZone(filterZone === 'cold_room' ? 'all' : 'cold_room')}
            className={`p-3.5 rounded-xl border text-xs transition-colors cursor-pointer min-w-0 ${
              filterZone === 'cold_room'
                ? 'border-[#0b7a72] bg-[#eaf4f3] ring-1 ring-[#0b7a72]/30'
                : 'border-[#bfe6e2] hover:border-[#0e8f86] bg-[#f0f8f7]/60'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
              <span className="font-bold text-[#0b2545] flex items-center gap-1">
                <Snowflake className="w-3.5 h-3.5 text-[#0b7a72] shrink-0" />
                <span>Cold Room CR-1</span>
              </span>
              <span className="text-[11px] font-mono font-semibold text-[#0b7a72] whitespace-nowrap tabular-nums">
                2–8°C
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2">Reference standards and temperature-sensitive impurities.</p>
            <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
              <span className="text-slate-600 tabular-nums"><strong>1 / 4</strong> trays</span>
              <span className="text-[#0b7a72] font-semibold">Monitored</span>
            </div>
          </div>

          {/* Bay 3: Flammables Bay F-1 */}
          <div
            onClick={() => setFilterZone(filterZone === 'flammables' ? 'all' : 'flammables')}
            className={`p-3.5 rounded-xl border text-xs transition-colors cursor-pointer min-w-0 ${
              filterZone === 'flammables'
                ? 'border-amber-500 bg-amber-50/50 ring-1 ring-amber-500/30'
                : 'border-slate-200 hover:border-slate-300 bg-[#f6f9f9]/60'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
              <span className="font-bold text-[#0b2545] flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Flammables F-1</span>
              </span>
              <span className="text-[11px] font-mono text-amber-700 font-semibold whitespace-nowrap">
                Fire Rated
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2">Class 3 flammable solvents in secondary containment.</p>
            <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
              <span className="text-slate-600 tabular-nums"><strong>1 / 12</strong> slots</span>
              <span className="text-amber-700 font-semibold">Secured</span>
            </div>
          </div>

          {/* Bay 4: Toxic Vault FC-2 */}
          <div
            onClick={() => setFilterZone(filterZone === 'toxic_vault' ? 'all' : 'toxic_vault')}
            className={`p-3.5 rounded-xl border text-xs transition-colors cursor-pointer min-w-0 ${
              filterZone === 'toxic_vault'
                ? 'border-[#0b2545] bg-slate-100 ring-1 ring-[#0b2545]/20'
                : 'border-slate-200 hover:border-slate-300 bg-[#f6f9f9]/60'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
              <span className="font-bold text-[#0b2545] flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-[#0b2545] shrink-0" />
                <span>Toxic Vault FC-2</span>
              </span>
              <span className="text-[11px] font-mono text-slate-600 whitespace-nowrap">
                Keyed
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-2">Class 6.1 toxic reagents and hazardous intermediates.</p>
            <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
              <span className="text-slate-600 tabular-nums"><strong>0 / 6</strong> lockers</span>
              <span className="text-emerald-700 font-semibold">Vacant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Table & Filter Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden space-y-4 p-6">
        {/* Navigation Tabs and Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
            <button
              onClick={() => setActiveTab('awaiting')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'awaiting' ? 'bg-[#0b2545] text-white' : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              All Awaiting ({awaitingCollection.length})
            </button>
            <button
              onClick={() => setActiveTab('cold_chain')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'cold_chain' ? 'bg-[#0b2545] text-white' : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              <Snowflake className={`w-3.5 h-3.5 ${activeTab === 'cold_chain' ? 'text-[#bfe6e2]' : 'text-[#0b7a72]'}`} />
              <span>Cold-Chain Urgent ({coldChainUrgent.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('overdue')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'overdue' ? 'bg-[#0b2545] text-white' : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              <AlertTriangle className={`w-3.5 h-3.5 ${activeTab === 'overdue' ? 'text-rose-300' : 'text-rose-600'}`} />
              <span>Overdue Collections ({overdueCollections.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('log')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                activeTab === 'log' ? 'bg-[#0b2545] text-white' : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              <Bell className={`w-3.5 h-3.5 ${activeTab === 'log' ? 'text-[#bfe6e2]' : 'text-slate-500'}`} />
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
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#f6f9f9] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white"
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
                      <tr key={po.id} className="hover:bg-[#f6f9f9] transition-colors">
                        {/* PO & Chemical */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-[#0b7a72]">{po.poNumber}</span>
                            <SourceBadge system="SAP Ariba" recordId={po.requisitionId} />
                          </div>
                          <div className="font-semibold text-[#0b2545] mt-0.5">{po.chemicalName}</div>
                          <span className="text-[11px] text-slate-500 font-mono">
                            {po.receiptData?.quantityReceived || po.orderedQty} {po.unit} · Lot: {po.receiptData?.lotNumber || 'Staged'}
                          </span>
                        </td>

                        {/* Requester & Lab */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-semibold text-[#0b2545]">{po.requesterName}</div>
                          <div className="text-[11px] text-slate-500">{po.requesterLab}</div>
                          <span className="text-[11px] font-mono text-slate-500">{po.costCentre}</span>
                        </td>

                        {/* Staging Location */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-semibold text-[#0b7a72] flex items-center gap-1.5">
                            <span>{po.receiptData?.pickupLocation || 'Counter A'}</span>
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
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0b7a72]">
                              <Snowflake className="w-3.5 h-3.5 text-[#0e8f86]" />
                              <span>2°C–8°C Cold Chain</span>
                            </span>
                          ) : po.hazardClass.includes('Flammable') ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                              <Flame className="w-3.5 h-3.5 text-amber-600" />
                              <span>Class 3 Flammable</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
                              <span>Standard Ambient</span>
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 whitespace-nowrap text-right space-x-1.5">
                          <button
                            onClick={() => sendPickupReminder(po.poNumber)}
                            title="Send Automated Reminder to Chemist"
                            className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-[#f6f9f9] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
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
                            className="px-2.5 py-1.5 text-xs font-semibold text-[#0b7a72] bg-[#eaf4f3] hover:bg-[#d8eeec] border border-[#bfe6e2] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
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
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0b7a72] hover:bg-[#09645e] rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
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
              <span className="text-xs font-semibold text-[#0b2545]">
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
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-[#f6f9f9] rounded-lg px-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-[#0b7a72]">{notif.poNumber}</span>
                      <span className="text-slate-300">·</span>
                      <span className="font-semibold text-[#0b2545]">{notif.chemicalName}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-emerald-700 text-[11px] font-mono font-semibold">
                        {notif.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-3">
                      <span>Recipient: <strong>{notif.recipientName}</strong> ({notif.recipientEmail})</span>
                      <span>Staging: {notif.pickupLocation}</span>
                      <span>Pickup PIN: <strong className="font-mono text-[#0b7a72]">{notif.pickupCode}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono text-slate-400">{notif.sentAt}</span>
                    <button
                      onClick={() => setActiveNotificationPreview(notif)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#0b7a72] bg-[#eaf4f3] hover:bg-[#d8eeec] border border-[#bfe6e2] rounded-lg transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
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
