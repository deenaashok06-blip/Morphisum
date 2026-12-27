import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NotificationRecord } from '../../types';
import {
  X,
  Mail,
  MessageSquare,
  Bell,
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  ShieldAlert,
  Snowflake,
  Flame,
  AlertTriangle,
  Send,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';

export const NotificationPreviewModal: React.FC = () => {
  const {
    activeNotificationPreview,
    setActiveNotificationPreview,
    markNotificationRead,
    setCurrentScreen,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'email' | 'teams' | 'inapp' | 'audit'>('email');
  const [copiedCode, setCopiedCode] = useState(false);

  if (!activeNotificationPreview) return null;

  const notif = activeNotificationPreview;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(notif.pickupCode);
    setCopiedCode(true);
    showToast(`Pickup code ${notif.pickupCode} copied to clipboard!`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleClose = () => {
    markNotificationRead(notif.id);
    setActiveNotificationPreview(null);
  };

  const isColdChain = notif.handlingInstructions.toLowerCase().includes('cold') || notif.handlingInstructions.toLowerCase().includes('❄');
  const isFlammable = notif.handlingInstructions.toLowerCase().includes('flammable') || notif.handlingInstructions.toLowerCase().includes('🔥');
  const isToxic = notif.handlingInstructions.toLowerCase().includes('toxic') || notif.handlingInstructions.toLowerCase().includes('☣');
  const isCorrosive = notif.handlingInstructions.toLowerCase().includes('corrosive') || notif.handlingInstructions.toLowerCase().includes('acid');

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600 text-white shadow-xs">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded border border-blue-200">
                  DISPATCH SIMULATION
                </span>
                <span className="text-xs text-slate-500 font-mono">Real-Time Omnichannel Alert</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                Chemical Arrival Notification: {notif.chemicalName}
              </h3>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Omnichannel Channel Tabs */}
        <div className="flex items-center px-6 pt-3 border-b border-slate-200 bg-slate-50/50 gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('email')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 cursor-pointer border-b-2 ${
              activeTab === 'email'
                ? 'border-blue-600 text-blue-700 bg-white shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Mail className="w-4 h-4 text-blue-600" />
            <span>Corporate Email (Outlook)</span>
          </button>

          <button
            onClick={() => setActiveTab('teams')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 cursor-pointer border-b-2 ${
              activeTab === 'teams'
                ? 'border-indigo-600 text-indigo-700 bg-white shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-indigo-600" />
            <span>MS Teams / WhatsApp Bot</span>
          </button>

          <button
            onClick={() => setActiveTab('inapp')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 cursor-pointer border-b-2 ${
              activeTab === 'inapp'
                ? 'border-emerald-600 text-emerald-700 bg-white shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bell className="w-4 h-4 text-emerald-600" />
            <span>In-App Pickup Pass</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-all flex items-center gap-1.5 cursor-pointer border-b-2 ${
              activeTab === 'audit'
                ? 'border-slate-700 text-slate-900 bg-white shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4 text-slate-500" />
            <span>Delivery Log</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs flex-1 bg-slate-50/30">
          {/* TAB 1: Corporate Email Preview */}
          {activeTab === 'email' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Email Envelope Meta Header */}
              <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 font-medium">From:</span>
                    <span className="font-semibold text-slate-900">
                      Central Chemical Stores &lt;central-stores@pharma-morphisum.internal&gt;
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">{notif.sentAt}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-medium">To:</span>
                  <span className="font-semibold text-blue-700">
                    {notif.recipientName} &lt;{notif.recipientEmail}&gt;
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-medium">Subject:</span>
                  <span className="font-bold text-slate-900">{notif.emailSubject}</span>
                </div>
              </div>

              {/* Email Body Card */}
              <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-4 leading-relaxed">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-teal-700 text-white flex items-center justify-center font-bold text-xs">
                      M
                    </div>
                    <span className="font-bold text-slate-900">Morphisum Store Dispatch</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    STATUS: READY FOR PICKUP
                  </span>
                </div>

                <p className="text-slate-700">
                  Hello <strong>{notif.recipientName}</strong>,
                </p>
                <p className="text-slate-700">
                  Your purchase requisition from SAP Ariba (<strong>{notif.poNumber}</strong>) has arrived at the Central Store and is checked into inventory.
                </p>

                {/* Staging Summary Card */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[11px]">Chemical Item:</span>
                    <strong className="text-slate-900 font-bold">{notif.chemicalName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Quantity Received:</span>
                    <strong className="text-slate-900 font-mono font-bold">{notif.quantity}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Lot Number:</span>
                    <span className="font-mono text-slate-800">{notif.lotNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Pickup Location:</span>
                    <span className="font-bold text-blue-700 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{notif.pickupLocation}</span>
                    </span>
                  </div>
                </div>

                {/* Safety / Cold Chain Note */}
                <div
                  className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                    isColdChain
                      ? 'bg-cyan-50/70 border-cyan-200 text-cyan-900'
                      : isFlammable
                      ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                      : isToxic
                      ? 'bg-purple-50/70 border-purple-200 text-purple-900'
                      : isCorrosive
                      ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                      : 'bg-blue-50/70 border-blue-200 text-blue-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    {isColdChain && <Snowflake className="w-4 h-4 text-cyan-600 shrink-0" />}
                    {isFlammable && <Flame className="w-4 h-4 text-rose-600 shrink-0" />}
                    {isToxic && <AlertTriangle className="w-4 h-4 text-purple-600 shrink-0" />}
                    {isCorrosive && <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />}
                    <span>Mandatory Handling & Safety Instructions:</span>
                  </div>
                  <p className="leading-snug">{notif.handlingInstructions}</p>
                </div>

                {/* Pickup Passcode Action Box */}
                <div className="p-3.5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-blue-700 font-medium block">
                      Present at Counter for Digital Sign-off:
                    </span>
                    <span className="font-mono font-bold text-base text-blue-950 tracking-wide">
                      {notif.pickupCode}
                    </span>
                  </div>

                  <button
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 text-xs font-semibold text-blue-800 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>

                <div className="pt-2 text-[11px] text-slate-400 font-sans border-t border-slate-100 flex justify-between">
                  <span>SAP Ariba PO: {notif.poNumber}</span>
                  <span>Sent by Carlos Mendez (Storekeeper)</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MS Teams / WhatsApp Bot Preview */}
          {activeTab === 'teams' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
                {/* Bot Profile Header */}
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    🤖
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs">Morphisum Inventory Assistant</span>
                      <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[11px] font-mono font-semibold">
                        BOT
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">Today at {notif.sentAt.slice(11, 16)} UTC</span>
                  </div>
                </div>

                {/* Teams Card Body */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-3 border-l-4 border-l-indigo-600">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">
                      📦 Package Ready for Pickup!
                    </span>
                    <span className="font-mono text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {notif.poNumber}
                    </span>
                  </div>

                  <p className="text-slate-700">
                    Hi <strong>{notif.recipientName}</strong>, your chemical requisition has arrived at Central Store.
                  </p>

                  <div className="space-y-1.5 bg-white p-3 rounded-lg border border-slate-200 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Chemical:</span>
                      <span className="font-bold text-slate-900">{notif.chemicalName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Qty / Lot:</span>
                      <span className="text-slate-800">{notif.quantity} · {notif.lotNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Location:</span>
                      <span className="text-blue-700 font-bold">{notif.pickupLocation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Passcode:</span>
                      <span className="text-indigo-700 font-bold">{notif.pickupCode}</span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded text-[11px] text-amber-900 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>{notif.handlingInstructions}</span>
                  </div>

                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => {
                        handleClose();
                        setCurrentScreen('inv_handover');
                      }}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirm Collection</span>
                    </button>

                    <button
                      onClick={handleCopyCode}
                      className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-lg shadow-2xs transition-colors cursor-pointer text-xs"
                    >
                      {copiedCode ? 'Copied' : 'Copy Passcode'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: In-App Pickup Pass */}
          {activeTab === 'inapp' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl shadow-md space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-cyan-400" />
                    <span className="font-bold text-sm tracking-tight">STORE PICKUP PASS</span>
                  </div>
                  <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 font-mono text-[11px] rounded border border-cyan-400/30 font-semibold">
                    ACTIVE
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-slate-400 font-mono">REQUISITION: {notif.poNumber}</span>
                  <h3 className="text-base font-bold text-white">{notif.chemicalName}</h3>
                  <p className="text-xs text-slate-300 font-mono">
                    {notif.quantity} · Lot: {notif.lotNumber}
                  </p>
                </div>

                {/* Staging Desk Map Box */}
                <div className="p-4 bg-white/10 rounded-xl border border-white/15 space-y-2">
                  <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>Collection Location:</span>
                  </div>
                  <p className="text-sm font-bold text-white pl-6">{notif.pickupLocation}</p>
                  <p className="text-[11px] text-slate-300 pl-6">{notif.handlingInstructions}</p>
                </div>

                {/* QR Code Graphic & Passcode */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white text-slate-900 rounded-xl">
                  <div className="space-y-0.5 text-center sm:text-left">
                    <span className="text-[11px] font-mono text-slate-500 block uppercase">
                      One-Time Pickup Passcode
                    </span>
                    <span className="text-2xl font-mono font-bold text-blue-700 tracking-wider">
                      {notif.pickupCode}
                    </span>
                    <span className="text-[11px] text-slate-500 block font-mono">
                      Authorized for {notif.recipientName}
                    </span>
                  </div>

                  <div className="p-2 border border-slate-300 rounded-lg bg-slate-50 text-center shrink-0">
                    <div className="w-24 h-24 bg-slate-900 text-white rounded flex flex-col items-center justify-center p-1.5 font-mono text-[11px] leading-tight text-center">
                      <QrCode className="w-12 h-12 text-white mb-1" />
                      <span>{notif.poNumber}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => {
                      handleClose();
                      setCurrentScreen('inv_handover');
                    }}
                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg shadow-sm transition-colors text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Proceed to Collection Handover Desk →</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Delivery & Audit Log */}
          {activeTab === 'audit' && (
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3 animate-in fade-in duration-150">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Omnichannel Notification Telemetry
              </h4>

              <div className="space-y-2 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 block">SMTP Email Dispatch</span>
                    <span className="text-[11px] text-slate-500 font-mono">To: {notif.recipientEmail}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono text-[11px] font-semibold">
                    Delivered ({notif.sentAt.slice(11, 16)} UTC)
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 block">MS Teams Webhook Push</span>
                    <span className="text-[11px] text-slate-500 font-mono">Channel: Direct 1:1 Bot Card</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono text-[11px] font-semibold">
                    Delivered
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 block">Morphisum In-App Notification</span>
                    <span className="text-[11px] text-slate-500 font-mono">User: {notif.recipientName}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-mono text-[11px] font-semibold">
                    {notif.status === 'Read' ? `Read at ${notif.readAt || 'Just now'}` : 'Unread (Pushed)'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-slate-50 border-t border-slate-200 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-500 font-mono text-[11px]">
            <span>Channel: Email + Teams + In-App</span>
            <span aria-hidden="true">·</span>
            <span>21 CFR Part 11 Timestamped</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClose}
              className="px-4 py-2 font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Dismiss
            </button>
            <button
              onClick={() => {
                handleClose();
                setCurrentScreen('inv_handover');
              }}
              className="px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>Go to Pickup Handover →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
