import React from 'react';
import {
  VerifySupplier,
  SupplierConsentMap,
  ProfileSectionKey,
  ConsentLevel,
  BuyerAccessLogEntry,
} from '../../types/verify';
import {
  PROFILE_SECTION_LABELS,
} from '../../data/verifyTrustData';
import {
  getOpenMajorFindingsCount,
  getExpiredApprovalsCount,
  getLastInspectionOutcome,
} from '../../data/verifyData';
import {
  Eye,
  Lock,
  ShieldCheck,
  History,
  ArrowRight,
  Building2,
} from 'lucide-react';

interface PlantViewProps {
  suppliers: VerifySupplier[];
  activeSupplierId: string;
  onSelectSupplier: (id: string) => void;
  consentMap: SupplierConsentMap;
  onUpdateConsent: (section: ProfileSectionKey, level: ConsentLevel) => void;
  accessLog: BuyerAccessLogEntry[];
  onPreviewAsBuyer: (supplierId: string) => void;
}

const CONSENT_OPTIONS: ConsentLevel[] = ['Summary only', 'Summary + metrics', 'Hidden'];

export const PlantView: React.FC<PlantViewProps> = ({
  suppliers,
  activeSupplierId,
  onSelectSupplier,
  consentMap,
  onUpdateConsent,
  accessLog,
  onPreviewAsBuyer,
}) => {
  const supplier = suppliers.find((s) => s.id === activeSupplierId) || suppliers[0];
  const openMajor = getOpenMajorFindingsCount(supplier);
  const expired = getExpiredApprovalsCount(supplier);
  const lastOutcome = getLastInspectionOutcome(supplier);

  const sectionKeys = Object.keys(PROFILE_SECTION_LABELS) as ProfileSectionKey[];
  const filteredLog = accessLog.filter((l) => l.supplierId === supplier.id);
  const shownLog = filteredLog.length > 0 ? filteredLog : accessLog;

  return (
    <div className="p-4 lg:p-6 max-w-[1520px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
            <span className="font-bold uppercase tracking-wider text-[#0b7a72] inline-flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5" />
              Plant View · Supplier Controls
            </span>
            <span className="text-slate-300">·</span>
            <span className="font-mono">
              Consent applies immediately to Buyer View
            </span>
          </div>
          <h1 className="text-xl lg:text-2xl font-bold text-[#0b2545] tracking-tight">
            What Buyers Currently See &amp; Consent Center
          </h1>
          <p className="text-xs lg:text-sm text-slate-600">
            Configure section-level visibility for external buyers. Mandatory header disclosures always remain visible to prevent selective omission.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            value={supplier.id}
            onChange={(e) => onSelectSupplier(e.target.value)}
            aria-label="Select supplier plant for Plant View"
            className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0b7a72]"
          >
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.city})
              </option>
            ))}
          </select>
          <button
            onClick={() => onPreviewAsBuyer(supplier.id)}
            className="px-4 py-2 rounded-lg bg-[#0b2545] hover:bg-[#13355f] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Eye className="w-4 h-4" />
            Preview as Buyer
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Live Preview of Mandatory Header + Section Visibility */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            Buyer Preview Snapshot — {supplier.name}
          </h2>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 inline-flex items-center gap-1">
            <Lock className="w-3 h-3" />
            3 mandatory header fields locked ON
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className={`p-3.5 rounded-xl border ${openMajor > 0 ? 'bg-rose-50 border-rose-300' : 'bg-emerald-50 border-emerald-200'}`}>
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-700">
              <span>Open Major Findings</span>
              <Lock className="w-3.5 h-3.5" />
            </div>
            <div className={`text-xl font-bold tabular-nums mt-1 ${openMajor > 0 ? 'text-rose-800' : 'text-emerald-800'}`}>
              {openMajor}
            </div>
            <span className="text-[11px] text-slate-600">Always visible to buyers</span>
          </div>

          <div className={`p-3.5 rounded-xl border ${expired > 0 ? 'bg-rose-50 border-rose-300' : 'bg-emerald-50 border-emerald-200'}`}>
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-700">
              <span>Expired Approvals</span>
              <Lock className="w-3.5 h-3.5" />
            </div>
            <div className={`text-xl font-bold tabular-nums mt-1 ${expired > 0 ? 'text-rose-800' : 'text-emerald-800'}`}>
              {expired}
            </div>
            <span className="text-[11px] text-slate-600">Always visible to buyers</span>
          </div>

          <div className="p-3.5 rounded-xl border bg-[#f6f9f9] border-slate-200">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-700">
              <span>Last Inspection Outcome</span>
              <Lock className="w-3.5 h-3.5" />
            </div>
            <div className="text-base font-bold text-[#0b2545] mt-1">{lastOutcome}</div>
            <span className="text-[11px] text-slate-600">Always visible to buyers</span>
          </div>
        </div>
      </section>

      {/* Consent Center */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#0b2545]">Consent Center</h2>
          <p className="text-xs text-slate-600">
            Choose what level of detail buyers see for each profile section. Every update is appended to the SHA-256 Verification Log.
          </p>
        </div>

        <div className="space-y-3">
          {sectionKeys.map((key) => {
            const meta = PROFILE_SECTION_LABELS[key];
            const current = consentMap[key];
            return (
              <div
                key={key}
                className="p-4 rounded-xl border border-slate-200 bg-[#f6f9f9]/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-bold text-[#0b2545]">{meta.title}</div>
                  <p className="text-xs text-slate-600">{meta.description}</p>
                  <span className="text-[11px] font-mono text-slate-500">
                    Source: {meta.defaultSource}
                  </span>
                </div>

                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg shrink-0">
                  {CONSENT_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => onUpdateConsent(key, opt)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        current === opt
                          ? opt === 'Hidden'
                            ? 'bg-rose-700 text-white'
                            : opt === 'Summary only'
                            ? 'bg-amber-600 text-white'
                            : 'bg-[#0b7a72] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Buyer Access Log */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#0b2545] inline-flex items-center gap-2">
            <History className="w-4 h-4 text-[#0b7a72]" />
            Buyer Access Log
          </h2>
          <span className="text-[11px] font-mono text-slate-600">
            {filteredLog.length > 0
              ? `Showing ${filteredLog.length} events for ${supplier.id}`
              : `Showing ${accessLog.length} platform-wide events`}
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="bg-[#f6f9f9] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="py-2.5 px-3">Timestamp (UTC)</th>
                <th className="py-2.5 px-3">Buyer Organisation</th>
                <th className="py-2.5 px-3">Contact</th>
                <th className="py-2.5 px-3">Supplier</th>
                <th className="py-2.5 px-3">Section Viewed</th>
                <th className="py-2.5 px-3">Visibility Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shownLog.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#f6f9f9]">
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {entry.timestamp.replace('T', ' ').slice(0, 19)}Z
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{entry.buyerOrg}</td>
                  <td className="py-2.5 px-3 text-slate-700">{entry.buyerContact}</td>
                  <td className="py-2.5 px-3 text-slate-700">{entry.supplierName}</td>
                  <td className="py-2.5 px-3 text-slate-800 font-medium">{entry.sectionViewed}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700">
                      {entry.consentApplied}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
