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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">21 CFR Part 11 Electronic Signature</h3>
              <p className="text-xs text-slate-500">Documented QA Standard Disposition</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors"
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
          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Target Standard:</span>
              <span className="font-mono font-bold text-slate-900">{standardId} — {standardName}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Change Event:</span>
              <span className="font-mono font-medium text-slate-800">{changeCode}</span>
            </div>
            <div className="flex justify-between items-center pt-1 border-t border-slate-200">
              <span className="text-slate-500">Recorded Decision:</span>
              <span className={`font-semibold px-2 py-0.5 rounded text-xs ${
                decision === 'Requalify'
                  ? 'bg-rose-100 text-rose-800'
                  : decision === 'Retain with justification'
                  ? 'bg-emerald-100 text-emerald-800'
                  : decision === 'Discard'
                  ? 'bg-slate-200 text-slate-800'
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {decision}
              </span>
            </div>
            <div className="pt-1 text-slate-600 italic">
              "{justification || 'No justification entered.'}"
            </div>
          </div>

          {/* User Signatory */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-700 font-medium mb-1">Signatory Name</label>
              <select
                value={userName}
                onChange={(e) => {
                  setUserName(e.target.value);
                  setUserRole(e.target.value === 'Rachel Vance' ? 'QA Validation Specialist' : 'Lead GMP Auditor');
                }}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Rachel Vance">Rachel Vance (QA Specialist)</option>
                <option value="Arthur Pendelton">Arthur Pendelton (Lead Auditor)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">QA Role</label>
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
            <label className="block text-xs text-slate-700 font-medium mb-1">
              Confirm Electronic Signature Credential (Password / PIN)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Legal Meaning Statement */}
          <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-200/80">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={meaningConfirmed}
                onChange={(e) => setMeaningConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                <strong>Legal Meaning:</strong> I affirm that this signature represents my formal QA approval 
                of this standard disposition and that all risk-based justifications are verified in accordance 
                with current GMP regulations.
              </span>
            </label>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Apply Electronic Signature</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
