import React, { useState } from 'react';
import { ShieldCheck, X, KeyRound, AlertCircle } from 'lucide-react';
import { DecisionOption } from '../../types';

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  standardId: string;
  standardName: string;
  changeCode: string;
  decision: DecisionOption;
  justification: string;
  onConfirmSignature: (signatureData: {
    signedBy: string;
    signatureRole: string;
    signatureHash: string;
  }) => void;
}

export const SignatureModal: React.FC<SignatureModalProps> = ({
  isOpen,
  onClose,
  standardId,
  standardName,
  changeCode,
  decision,
  justification,
  onConfirmSignature,
}) => {
  const [userName, setUserName] = useState('Rachel Vance');
  const [userRole, setUserRole] = useState('QA Validation Specialist');
  const [password, setPassword] = useState('••••••••••');
  const [meaningConfirmed, setMeaningConfirmed] = useState(true);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password.length < 3) {
      setError('Please provide your authentication credential to confirm signature.');
      return;
    }
    if (!meaningConfirmed) {
      setError('You must confirm the legal signature meaning statement under 21 CFR Part 11.');
      return;
    }

    const hash = `SHA256:${Math.random().toString(36).substring(2, 8)}...${Math.random().toString(36).substring(2, 8)}`;
    onConfirmSignature({
      signedBy: userName,
      signatureRole: userRole,
      signatureHash: hash,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b2545]/55 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200/90 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-[#f6f9f9]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#eaf4f3] border border-[#bfe6e2] text-[#0b7a72]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0b2545] tracking-tight">21 CFR Part 11 Electronic Signature</h3>
              <p className="text-xs text-slate-500">Documented QA Standard Disposition</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-[#0b2545] rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
            aria-label="Close signature modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Target & Decision Summary */}
          <div className="p-4 bg-[#f6f9f9] rounded-lg border border-slate-200/80 space-y-2 text-xs">
            <div className="flex justify-between items-center gap-3">
              <span className="text-slate-500 shrink-0">Target standard</span>
              <span className="font-mono font-bold text-[#0b2545] text-right">{standardId} · {standardName}</span>
            </div>
            <div className="flex justify-between items-center gap-3">
              <span className="text-slate-500 shrink-0">Change event</span>
              <span className="font-mono font-medium text-[#0b7a72]">{changeCode}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-200/80">
              <span className="text-slate-500">Recorded decision</span>
              <span className={`font-semibold text-xs ${
                decision === 'Requalify'
                  ? 'text-rose-700'
                  : decision === 'Retain with justification'
                  ? 'text-[#0b7a72]'
                  : decision === 'Discard'
                  ? 'text-slate-700'
                  : 'text-amber-700'
              }`}>
                {decision}
              </span>
            </div>
            <div className="pt-1 text-slate-600 italic leading-relaxed">
              &ldquo;{justification || 'No justification entered.'}&rdquo;
            </div>
          </div>

          {/* User Signatory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[#0b2545] font-medium mb-1">Signatory name</label>
              <select
                value={userName}
                onChange={(e) => {
                  setUserName(e.target.value);
                  setUserRole(e.target.value === 'Rachel Vance' ? 'QA Validation Specialist' : 'Lead GMP Auditor');
                }}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72]/40 focus:border-[#0b7a72]"
              >
                <option value="Rachel Vance">Rachel Vance (QA Specialist)</option>
                <option value="Arthur Pendelton">Arthur Pendelton (Lead Auditor)</option>
              </select>
            </div>
            <div>
              <label className="block text-[#0b2545] font-medium mb-1">QA role</label>
              <input
                type="text"
                disabled
                value={userRole}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Authentication Credential */}
          <div>
            <label className="block text-xs text-[#0b2545] font-medium mb-1">
              Confirm electronic signature credential (Password / PIN)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72]/40 focus:border-[#0b7a72]"
              />
            </div>
          </div>

          {/* Legal Meaning Statement */}
          <div className="p-3.5 bg-[#f0f8f7] rounded-lg border border-[#bfe6e2]">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={meaningConfirmed}
                onChange={(e) => setMeaningConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#0b7a72] focus:ring-[#0b7a72]"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-[#0b2545]">Legal meaning:</strong> I affirm that this signature represents my formal QA approval
                of this standard disposition and that all risk-based justifications are verified in accordance
                with current GMP regulations.
              </span>
            </label>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#0b2545] bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0b7a72] hover:bg-[#0e8f86] rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Apply electronic signature</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
