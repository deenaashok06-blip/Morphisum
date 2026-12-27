import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  GoodsReceiptCondition,
  PurchaseOrderRecord,
} from '../../types';
import { SourceBadge } from '../common/SourceBadge';
import {
  Package,
  QrCode,
  Search,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Send,
  Snowflake,
  Flame,
  ShieldAlert,
  MapPin,
  Clock,
  RotateCcw,
  Building2,
  FileText,
  UserCheck,
  RefreshCw,
  Zap,
} from 'lucide-react';

export const GoodsReceiptScreen: React.FC = () => {
  const {
    purchaseOrders,
    receiveGoods,
    flagDiscrepancy,
    prefilledPoForReceipt,
    setPrefilledPoForReceipt,
    setCurrentScreen,
    showToast,
  } = useApp();

  // PO selection
  const unreceivedOrders = purchaseOrders.filter((p) => p.status !== 'Collected');
  const defaultPo = prefilledPoForReceipt
    ? purchaseOrders.find((p) => p.poNumber === prefilledPoForReceipt)
    : purchaseOrders.find((p) => p.status === 'Shipped') || unreceivedOrders[0];

  const [selectedPoNumber, setSelectedPoNumber] = useState<string>(
    defaultPo ? defaultPo.poNumber : 'PO-ARB-90101'
  );

  const selectedPo = purchaseOrders.find((p) => p.poNumber === selectedPoNumber) || purchaseOrders[0];

  // Receipt form fields
  const [qtyReceived, setQtyReceived] = useState<number>(selectedPo?.orderedQty || 5000);
  const [containerCount, setContainerCount] = useState<number>(
    selectedPo ? Math.max(1, Math.round(selectedPo.orderedQty / selectedPo.packSize)) : 2
  );
  const [lotNumber, setLotNumber] = useState<string>('LOT-2026-M881');
  const [expiryDate, setExpiryDate] = useState<string>('2027-10-31');
  const [pickupLocation, setPickupLocation] = useState<string>(
    selectedPo?.isColdChain
      ? 'Central Store - Cold Room CR-1 (Shelf B2)'
      : selectedPo?.hazardClass.includes('Flammable')
      ? 'Central Store - Flammables Bay F-1'
      : selectedPo?.hazardClass.includes('Toxic')
      ? 'Central Store - Toxic Vault FC-2'
      : 'Central Store - Staging Counter A, Shelf 1'
  );
  const [condition, setCondition] = useState<GoodsReceiptCondition>('Intact / Normal');
  const [discrepancyNote, setDiscrepancyNote] = useState<string>('');

  // AI Notification Draft State
  const [isDraftingAi, setIsDraftingAi] = useState<boolean>(false);
  const [notificationDraft, setNotificationDraft] = useState<string>('');
  const [handlingInstructions, setHandlingInstructions] = useState<string>('');
  const [isAiGenerated, setIsAiGenerated] = useState<boolean>(true);

  // Scanner animation state
  const [isScanningBarcode, setIsScanningBarcode] = useState<boolean>(false);

  // When selected PO changes or on mount, prefill form
  useEffect(() => {
    if (selectedPo) {
      setQtyReceived(selectedPo.orderedQty);
      setContainerCount(Math.max(1, Math.round(selectedPo.orderedQty / selectedPo.packSize)));
      setLotNumber(`LOT-${selectedPo.chemicalName.slice(0, 4).toUpperCase()}-2026-${selectedPo.poNumber.slice(-3)}`);
      setExpiryDate('2027-11-30');

      let defaultLoc = 'Central Store - Staging Counter A, Shelf 1';
      let defaultHandling = 'Standard lab transport. General PPE.';

      if (selectedPo.isColdChain) {
        defaultLoc = 'Central Store - Cold Room CR-1 (Shelf B2)';
        defaultHandling = 'COLD-CHAIN (2°C - 8°C): Collect promptly using an insulated pouch.';
      } else if (selectedPo.hazardClass.includes('Flammable')) {
        defaultLoc = 'Central Store - Flammables Bay F-1';
        defaultHandling = 'FLAMMABLE SOLVENT (Class 3): Transport using rubber bottle carrier.';
      } else if (selectedPo.hazardClass.includes('Toxic')) {
        defaultLoc = 'Central Store - Toxic Vault FC-2';
        defaultHandling = 'TOXIC MATERIAL (Class 6.1): Dedicated secondary containment bucket mandatory.';
      } else if (selectedPo.hazardClass.includes('Corrosive')) {
        defaultLoc = 'Central Store - Acid Vault AV-1';
        defaultHandling = 'CORROSIVE SUBSTANCE (Class 8): Wear protective apron & safety tray.';
      }

      setPickupLocation(defaultLoc);
      setHandlingInstructions(defaultHandling);

      // Check for edge cases in PO notes (e.g. wrong grade in PO-90107)
      if (selectedPo.poNumber === 'PO-ARB-90107') {
        setCondition('Wrong Grade Delivered');
        setDiscrepancyNote('Supplier packing slip specifies ACS Reagent grade was shipped instead of ordered LC-MS Optima.');
      } else if (selectedPo.poNumber === 'PO-ARB-90104') {
        setCondition('Quantity Mismatch');
        setQtyReceived(5000); // 2 of 4 bottles
        setContainerCount(2);
        setDiscrepancyNote('Partial shipment: 2 of 4 bottles received (5,000 mL of 10,000 mL). Balance backordered with supplier.');
      } else {
        setCondition('Intact / Normal');
        setDiscrepancyNote('');
      }

      // Initial auto-draft notification
      generateNotificationDraft(selectedPo, selectedPo.orderedQty, defaultLoc, defaultHandling);
    }
  }, [selectedPoNumber]);

  // Handler to call backend AI notification endpoint
  const generateNotificationDraft = async (
    po: PurchaseOrderRecord,
    quantity: number,
    location: string,
    handling: string
  ) => {
    setIsDraftingAi(true);
    try {
      const response = await fetch('/api/gemini/draft-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          poNumber: po.poNumber,
          chemicalName: po.chemicalName,
          quantity: quantity,
          unit: po.unit,
          lotNumber: lotNumber,
          requesterName: po.requesterName,
          pickupLocation: location,
          hazardClass: po.hazardClass,
          storageCondition: po.storageCondition,
          isColdChain: po.isColdChain,
          isHazardous: po.isHazardous,
          condition: condition,
          isPartial: quantity < po.orderedQty,
        }),
      });

      if (!response.ok) throw new Error('API failed');
      const data = await response.json();
      setNotificationDraft(data.emailBody || '');
      setHandlingInstructions(data.handlingNotes || handling);
      setIsAiGenerated(data.isAiGenerated !== false);
    } catch (err) {
      // Fallback
      setNotificationDraft(
        `Dear ${po.requesterName},\n\nYour chemical order from SAP Ariba (${po.poNumber}) has arrived at Central Store.\n\nItem: ${po.chemicalName}\nQuantity: ${quantity} ${po.unit}\nLocation: ${location}\n\nHandling: ${handling}\n\nBest regards,\nCentral Stores`
      );
      setHandlingInstructions(handling);
      setIsAiGenerated(false);
    } finally {
      setIsDraftingAi(false);
    }
  };

  // Simulate Barcode Scan
  const handleSimulateScan = (poNum: string) => {
    setIsScanningBarcode(true);
    setTimeout(() => {
      setSelectedPoNumber(poNum);
      setIsScanningBarcode(false);
      showToast(`Optical scan match: ${poNum} verified against SAP Ariba.`);
    }, 450);
  };

  const isPartial = qtyReceived < (selectedPo?.orderedQty || 0);
  const isMismatch = condition !== 'Intact / Normal' || isPartial;

  // Submit Receipt & Notify
  const handleReceiveAndNotify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPo) return;

    receiveGoods({
      poNumber: selectedPo.poNumber,
      quantityReceived: qtyReceived,
      containerCount: containerCount,
      lotNumber: lotNumber,
      expiryDate: expiryDate,
      pickupLocation: pickupLocation,
      condition: condition,
      isPartial: isPartial,
      discrepancyNote: discrepancyNote,
      handlingInstructions: handlingInstructions,
      notificationDraft: notificationDraft,
    });
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl shadow-md space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-500/20 px-2.5 py-0.5 rounded border border-cyan-400/30 uppercase tracking-wider">
                CENTRAL STORE RECEIVING DOCK
              </span>
              <span className="text-xs text-slate-300 font-mono">Carlos Mendez (Inventory Storekeeper)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2.5">
              <Package className="w-6 h-6 text-cyan-400" />
              <span>Goods Receipt & Automated Chemist Notification</span>
            </h1>
            <p className="text-xs text-slate-300 mt-0.5 max-w-3xl leading-relaxed">
              When packages arrive from suppliers, scan the PO barcode or packing slip. The form is pre-filled from SAP Ariba.
              Confirm quantity, lot, and condition, then click <strong>"Receive & Notify"</strong> to immediately alert the requesting chemist with pickup instructions.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setCurrentScreen('inv_handover')}
              className="px-4 py-2 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>Handover Collection Desk →</span>
            </button>
          </div>
        </div>

        {/* 1-Click Demo Shortcut Chips */}
        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-cyan-300 font-mono font-bold text-[11px] flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 fill-cyan-400 text-cyan-400" />
            1-Click Demo Scenarios:
          </span>

          <button
            onClick={() => handleSimulateScan('PO-ARB-90101')}
            className={`px-3 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
              selectedPoNumber === 'PO-ARB-90101'
                ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-300'
                : 'bg-white/10 text-slate-200 border-white/20 hover:bg-white/20'
            }`}
          >
            ⭐ Normal Demo: Marcus Chen's Methanol (PO-90101)
          </button>

          <button
            onClick={() => handleSimulateScan('PO-ARB-90105')}
            className={`px-3 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
              selectedPoNumber === 'PO-ARB-90105'
                ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-300'
                : 'bg-white/10 text-slate-200 border-white/20 hover:bg-white/20'
            }`}
          >
            ❄️ Cold-Chain 2-8°C Impurity B (PO-90105)
          </button>

          <button
            onClick={() => handleSimulateScan('PO-ARB-90104')}
            className={`px-3 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
              selectedPoNumber === 'PO-ARB-90104'
                ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-300'
                : 'bg-white/10 text-slate-200 border-white/20 hover:bg-white/20'
            }`}
          >
            ⚠️ Partial Delivery (PO-90104)
          </button>

          <button
            onClick={() => handleSimulateScan('PO-ARB-90107')}
            className={`px-3 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
              selectedPoNumber === 'PO-ARB-90107'
                ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-300'
                : 'bg-white/10 text-slate-200 border-white/20 hover:bg-white/20'
            }`}
          >
            🛑 Wrong Grade Discrepancy (PO-90107)
          </button>
        </div>
      </div>

      {/* Main 2-Column Receiving Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (7 Cols): PO Lookup & Receiving Confirmation Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
          {/* PO Barcode Search & Select */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-blue-600" />
                <span>PO Barcode Scan / Purchase Order Lookup:</span>
              </label>
              <button
                type="button"
                onClick={() => handleSimulateScan(selectedPoNumber)}
                className="text-[11px] font-mono text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isScanningBarcode ? 'animate-spin' : ''}`} />
                <span>Trigger Optical Scan</span>
              </button>
            </div>

            <select
              value={selectedPoNumber}
              onChange={(e) => setSelectedPoNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white cursor-pointer"
            >
              {unreceivedOrders.map((p) => (
                <option key={p.id} value={p.poNumber}>
                  {p.poNumber} — {p.chemicalName} ({p.orderedQty} {p.unit}) · Requester: {p.requesterName} ({p.status})
                </option>
              ))}
            </select>
          </div>

          {/* Prefilled SAP Ariba Order Summary Card */}
          {selectedPo && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-700">{selectedPo.poNumber}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-[11px] font-mono text-slate-500">{selectedPo.requisitionId}</span>
                    <SourceBadge system={selectedPo.sourceSystem} recordId={selectedPo.poNumber} lastSynced={selectedPo.lastSynced} compact />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{selectedPo.chemicalName}</h3>
                  <p className="text-[11px] text-slate-500">
                    Grade: <strong>{selectedPo.grade}</strong> · CAS: <strong>{selectedPo.casNumber}</strong> · Supplier: <strong>{selectedPo.supplier}</strong>
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] text-slate-500 block font-mono">Cost Center</span>
                  <span className="font-mono font-bold text-slate-800">{selectedPo.costCentre}</span>
                </div>
              </div>

              {/* Requester Contact Pill */}
              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">Requester:</span>
                  <strong className="text-blue-800 font-bold">{selectedPo.requesterName}</strong>
                  <span className="text-slate-400 font-mono">({selectedPo.requesterLab})</span>
                </div>
                <div className="text-slate-500 font-mono">
                  Order Date: {selectedPo.orderDate} · Due: <strong>{selectedPo.expectedDeliveryDate}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Discrepancy Alert Banner */}
          {isMismatch && (
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-300 text-xs space-y-2 animate-in fade-in duration-150">
              <div className="flex items-center gap-2 text-amber-950 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Order Discrepancy Detected Against SAP Ariba PO:</span>
              </div>
              <p className="text-amber-800 pl-6 leading-relaxed">
                {condition === 'Wrong Grade Delivered' && (
                  <strong>WRONG CHEMICAL GRADE DELIVERED: Supplier packing slip indicates an inferior or non-matching grade.</strong>
                )}
                {condition === 'Temperature Excursion' && (
                  <strong>TEMPERATURE INDICATOR BREACH: Cold-chain threshold exceeded during transit.</strong>
                )}
                {condition === 'Damaged Packaging' && (
                  <strong>DAMAGED ON ARRIVAL: Container exterior crushed or punctured.</strong>
                )}
                {isPartial && condition === 'Intact / Normal' && (
                  <span>Partial delivery: Received quantity ({qtyReceived} {selectedPo?.unit}) is less than ordered ({selectedPo?.orderedQty} {selectedPo?.unit}).</span>
                )}
              </p>
            </div>
          )}

          {/* Receipt Entry Form */}
          <form onSubmit={handleReceiveAndNotify} className="space-y-4 pt-1 text-xs">
            {/* Row 1: Quantity Received & Container Count */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quantity Received Today:
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    value={qtyReceived}
                    onChange={(e) => setQtyReceived(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-mono">
                    {selectedPo?.unit}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Ordered: {selectedPo?.orderedQty} {selectedPo?.unit} {isPartial && '(Partial Receipt)'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Number of Containers / Bottles:
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={containerCount}
                  onChange={(e) => setContainerCount(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Creates {containerCount} inventory barcode label(s)
                </span>
              </div>
            </div>

            {/* Row 2: Lot Number & Expiry Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Manufacturer Lot / Batch Number:
                </label>
                <input
                  type="text"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  placeholder="e.g. LOT-M088-2026"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Chemical Expiration Date:
                </label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  required
                />
              </div>
            </div>

            {/* Row 3: Pickup Location in Central Store */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Central Store Staging & Pickup Location:
              </label>
              <select
                value={pickupLocation}
                onChange={(e) => {
                  setPickupLocation(e.target.value);
                  if (selectedPo) {
                    generateNotificationDraft(selectedPo, qtyReceived, e.target.value, handlingInstructions);
                  }
                }}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="Central Store - Staging Counter A, Shelf 1">Central Store - Staging Counter A, Shelf 1 (General Reagents)</option>
                <option value="Central Store - Staging Counter A, Shelf 2">Central Store - Staging Counter A, Shelf 2 (Salts & Buffers)</option>
                <option value="Central Store - Cold Room CR-1 (Shelf B2)">Central Store - Cold Room CR-1 (Shelf B2) [Refrigerated 2°C - 8°C]</option>
                <option value="Central Store - Deep Freezer DF-2 (-20°C)">Central Store - Deep Freezer DF-2 [Frozen -20°C Standards]</option>
                <option value="Central Store - Flammables Bay F-1">Central Store - Flammables Bay F-1 (Solvents & Alcohols)</option>
                <option value="Central Store - Toxic & Flammables Vault FC-2">Central Store - Toxic & Flammables Vault FC-2 (Class 6.1)</option>
                <option value="Central Store - Acid Vault AV-1">Central Store - Acid Vault AV-1 (Corrosives Class 8)</option>
                <option value="Central Store - Base Shelf BS-1">Central Store - Base Shelf BS-1 (Caustic Alkalis)</option>
              </select>
            </div>

            {/* Row 4: Condition on Arrival */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Condition of Package on Arrival:
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as any)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
              >
                <option value="Intact / Normal">Intact / Normal (Good condition)</option>
                <option value="Damaged Packaging">Damaged Packaging / Leaking Outer Box</option>
                <option value="Temperature Excursion">Temperature Excursion (Cold chain monitor breached)</option>
                <option value="Wrong Grade Delivered">Wrong Grade Delivered (Discrepancy with PO)</option>
                <option value="Quantity Mismatch">Quantity Mismatch (Short shipment)</option>
              </select>
            </div>

            {/* Discrepancy Note Input */}
            {condition !== 'Intact / Normal' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Discrepancy & Waiver Note for QA/Purchasing:
                </label>
                <input
                  type="text"
                  value={discrepancyNote}
                  onChange={(e) => setDiscrepancyNote(e.target.value)}
                  placeholder="Document specific non-conformance..."
                  className="w-full px-3 py-2 text-xs bg-white border border-amber-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            )}

            {/* Submit Bar */}
            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {condition !== 'Intact / Normal' ? (
                <button
                  type="button"
                  onClick={() => {
                    flagDiscrepancy(selectedPo.poNumber, condition, discrepancyNote || 'Held by storekeeper');
                  }}
                  className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                >
                  Reject Delivery / Hold for Purchasing
                </button>
              ) : (
                <div className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Updates inventory & sends notification automatically</span>
                </div>
              )}

              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm transition-colors text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4 fill-white" />
                <span>Receive and Notify {selectedPo?.requesterName.split(' ')[0]}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right (5 Cols): AI-Generated Chemist Notification Preview */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  AI Chemist Notification Drafter
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (selectedPo) {
                    generateNotificationDraft(selectedPo, qtyReceived, pickupLocation, handlingInstructions);
                  }
                }}
                disabled={isDraftingAi}
                className="text-[11px] font-mono text-indigo-700 hover:text-indigo-900 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isDraftingAi ? 'animate-spin' : ''}`} />
                <span>Re-draft</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-500">
              Morphisum AI drafts the pickup notification automatically based on SDS hazard classification, storage temp, and packaging condition.
            </p>

            {/* AI Notification Preview Textarea (Editable by manager) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700">Message Draft (Email & Teams):</span>
                <span className="text-indigo-700 font-mono text-[11px]">Editable draft</span>
              </div>
              <textarea
                rows={9}
                value={notificationDraft}
                onChange={(e) => setNotificationDraft(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-sans text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white resize-none"
              />
            </div>

            {/* Safety Handling Rule Card */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
              <span className="font-bold text-slate-900 text-[11px] flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-blue-600" />
                <span>Specific Safety Handling Directives:</span>
              </span>
              <p className="text-slate-600 text-[11px] leading-snug font-mono">
                {handlingInstructions}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Recipient: {selectedPo?.requesterEmail}</span>
            <span className="font-mono">Instant Dispatch on Receipt</span>
          </div>
        </div>
      </div>
    </div>
  );
};
