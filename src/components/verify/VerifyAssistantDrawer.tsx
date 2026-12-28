import React, { useState } from 'react';
import { VerifySupplier, AssistantMessage } from '../../types/verify';
import {
  AI_DRAFT_LABEL,
  answerVerifyQuestionLocal,
  buildAssistantContextSnapshot,
} from '../../data/verifyTrustData';
import { EVIDENCE_META } from './VerifyShared';
import {
  X,
  Send,
  Sparkles,
  FileSearch,
  AlertCircle,
  BookOpen,
} from 'lucide-react';

interface VerifyAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  suppliers: VerifySupplier[];
  focusedSupplierId?: string;
  onOpenProfile: (supplierId: string) => void;
}

const SAMPLE_QUESTIONS = [
  'Which approvals are expiring within 90 days or already expired?',
  'Show open major findings and Revised Schedule M gaps.',
  'Who verified Deccan SynthLabs and what fixed fee was paid?',
  'Should I approve Vapi ChemActive Unit II?',
  'What is Deccan SynthLabs synthesis formula and unit price?',
];

export const VerifyAssistantDrawer: React.FC<VerifyAssistantDrawerProps> = ({
  open,
  onClose,
  suppliers,
  focusedSupplierId,
  onOpenProfile,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      text: 'Ask about approvals, expiry dates, findings, CAPA closure days, or independent auditors. Every answer cites specific record IDs and evidence levels, and never recommends approving or rejecting a supplier.',
      citations: [],
      isAiGenerated: false,
      sourceMode: 'keyword-fallback',
      timestamp: new Date().toISOString(),
    },
  ]);

  if (!open) return null;

  const submitQuestion = async (raw: string) => {
    const q = raw.trim();
    if (!q || loading) return;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const snapshot = buildAssistantContextSnapshot(suppliers);
      const res = await fetch('/api/gemini/verify-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, recordsContext: snapshot }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.text || 'Not found in verified records',
            citations: Array.isArray(data.citations) ? data.citations : [],
            notFound: Boolean(data.notFound),
            isAiGenerated: Boolean(data.isAiGenerated),
            sourceMode: 'gemini',
            timestamp: new Date().toISOString(),
          },
        ]);
        setLoading(false);
        return;
      }
    } catch {
      // Fall through cleanly to deterministic keyword fallback
    }

    const fallback = answerVerifyQuestionLocal(q, suppliers, focusedSupplierId);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        ...fallback,
        timestamp: new Date().toISOString(),
      },
    ]);
    setLoading(false);
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-[#0b2545]/45 backdrop-blur-[1px]">
      <div
        className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
        role="dialog"
        aria-label="Morphisum Verify Buyer Assistant"
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-[#f6f9f9]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0b2545]">
                <Sparkles className="w-4 h-4 text-[#0b7a72]" />
                Buyer Compliance Assistant
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                {AI_DRAFT_LABEL}
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              Cites record IDs &amp; evidence levels only. Replies &ldquo;Not found in verified records&rdquo; when absent. Keyword fallback active if AI is unavailable.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close assistant drawer"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sample quick prompts */}
        <div className="px-4 py-2.5 border-b border-slate-100 bg-white space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
            Try a buyer question
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_QUESTIONS.map((sq) => (
              <button
                key={sq}
                onClick={() => submitQuestion(sq)}
                disabled={loading}
                className="text-left text-[11px] font-medium px-2.5 py-1 rounded-md bg-[#f6f9f9] hover:bg-[#eaf4f3] hover:text-[#0b7a72] text-slate-700 border border-slate-200 hover:border-[#bfe6e2] transition-colors cursor-pointer"
              >
                {sq}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-xl px-3.5 py-3 text-xs leading-relaxed space-y-2 ${
                  m.role === 'user'
                    ? 'bg-[#0b2545] text-white'
                    : m.notFound
                    ? 'bg-amber-50 border border-amber-300 text-amber-950'
                    : 'bg-[#f6f9f9] border border-slate-200 text-slate-800'
                }`}
              >
                {m.role === 'assistant' && m.id !== 'init-1' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200 inline-flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {AI_DRAFT_LABEL}
                    </span>
                    <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                      {m.sourceMode === 'gemini' ? 'Model response' : 'Keyword fallback'}
                    </span>
                  </div>
                )}

                <div className="whitespace-pre-line font-medium">{m.text}</div>

                {m.citations && m.citations.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      Cited Records ({m.citations.length})
                    </span>
                    <div className="space-y-1.5">
                      {m.citations.map((c, idx) => {
                        const ev = EVIDENCE_META[c.evidenceLevel];
                        return (
                          <div
                            key={`${c.recordId}-${idx}`}
                            className="p-2 rounded-lg bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                          >
                            <div className="min-w-0">
                              <span className="font-mono font-bold text-slate-900 mr-1.5">
                                {c.recordId}
                              </span>
                              <span className="text-slate-700">{c.label}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className={`px-1.5 py-0.5 rounded border font-semibold ${ev.badgeClass}`}>
                                {ev.label}
                              </span>
                              {c.supplierId && (
                                <button
                                  onClick={() => {
                                    onOpenProfile(c.supplierId!);
                                    onClose();
                                  }}
                                  className="text-[#0b7a72] hover:underline font-bold cursor-pointer"
                                >
                                  View
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-[#f6f9f9] border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-600 inline-flex items-center gap-2">
                <FileSearch className="w-3.5 h-3.5 animate-pulse text-[#0b7a72]" />
                Searching verified compliance records...
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuestion(input);
          }}
          className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={600}
            placeholder="Ask about approvals, CAPAs, findings, or auditors..."
            aria-label="Ask buyer compliance assistant"
            className="flex-1 px-3 py-2 text-xs bg-[#f6f9f9] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b7a72] focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send question"
            className="px-3.5 py-2 rounded-lg bg-[#0b2545] hover:bg-[#13355f] disabled:bg-slate-300 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            Ask
          </button>
        </form>
      </div>
    </div>
  );
};
