// ============================================================================
// ILLUSTRATIVE TRUST, AUDIT LINEAGE & VERIFICATION LOG HELPERS — MORPHISUM VERIFY
// All auditor names, firms, fees, evidence reference IDs, and buyer access
// entries below are FICTIONAL and ILLUSTRATIVE. Connects strictly read-only to
// existing Trace datasets without modifying any Trace module files.
// ============================================================================

import { TRACE_BATCHES } from './traceData';
import {
  INITIAL_OOS_INVESTIGATIONS,
  INITIAL_CAPA_RECORDS,
} from './traceQualityData';
import {
  VERIFY_SUPPLIERS,
  VERIFY_REFERENCE_DATE,
  isExpiringWithin90Days,
  daysUntilDate,
} from './verifyData';
import {
  VerifySupplier,
  IndependentVerificationRecord,
  VerificationLogEvent,
  BuyerAccessLogEntry,
  SupplierConsentMap,
  ProfileSectionKey,
  WatchlistAlert,
  TraceLinkMetric,
  AssistantMessage,
  AssistantCitation,
} from '../types/verify';

export const QUALIFICATION_DISCLAIMER =
  "A profile on this platform does not replace a buyer's own qualification or audit and is not a regulatory approval.";

export const AI_DRAFT_LABEL = 'AI draft, requires human review';

const INDEPENDENT_AUDITORS = [
  {
    name: 'Dr. Kavitha Subramanian',
    firm: 'Deccan QA Assurance Partners LLP (Illustrative)',
    feeInr: 185000,
  },
  {
    name: 'Rajeshwari Kulkarni',
    firm: 'Vigilance GMP Verify India (Illustrative)',
    feeInr: 165000,
  },
  {
    name: 'Anand Vardhan',
    firm: 'Apex Pharmacopeia Auditors (Illustrative)',
    feeInr: 210000,
  },
  {
    name: 'Meenakshi Iyer',
    firm: 'Meridian Independent Compliance (Illustrative)',
    feeInr: 195000,
  },
];

export const DEFAULT_CONSENT_MAP: SupplierConsentMap = {
  approvals: 'Summary + metrics',
  inspections: 'Summary + metrics',
  capas: 'Summary + metrics',
  deviations: 'Summary + metrics',
  operations: 'Summary + metrics',
  evidence: 'Summary + metrics',
  capabilities: 'Summary + metrics',
};

export const PROFILE_SECTION_LABELS: Record<
  ProfileSectionKey,
  { title: string; description: string; defaultSource: string }
> = {
  approvals: {
    title: '2. Approvals & Licensing Timeline',
    description: 'Validity windows, expiry markers, and licence status summaries.',
    defaultSource: 'Third-party verified / System-generated',
  },
  inspections: {
    title: '3. Inspection & Audit History',
    description: '3-year regulatory and audit outcomes with finding statuses.',
    defaultSource: 'Third-party verified / System-generated',
  },
  capas: {
    title: '4. CAPA Performance',
    description: 'Days-to-close bar chart, recurrence flags, and effectiveness checks.',
    defaultSource: 'System-generated (Trace QMS feed)',
  },
  deviations: {
    title: '5. Deviation & OOS Trend',
    description: '36-month monthly aggregated counts and per-100-batches rate.',
    defaultSource: 'System-generated (Trace feed)',
  },
  operations: {
    title: '6. Batch-Release Time & Delivery',
    description: 'Quarterly average batch-release days and on-time delivery %.',
    defaultSource: 'System-generated (Trace feed) / Self-declared',
  },
  evidence: {
    title: '7. Evidence & Verification Panel',
    description: 'Auditor identities, evidence reference IDs, fixed fees, and mix.',
    defaultSource: 'Third-party verified',
  },
  capabilities: {
    title: '8. Capabilities & Capacity Summary',
    description: 'Dosage forms, therapeutic focus, cold-chain, and export markets.',
    defaultSource: 'Self-declared / Verified summary',
  },
};

export function getIndependentVerifications(
  supplier: VerifySupplier
): IndependentVerificationRecord[] {
  const records: IndependentVerificationRecord[] = [];
  let seq = 1;

  const pickAuditor = (seed: number) => INDEPENDENT_AUDITORS[seed % INDEPENDENT_AUDITORS.length];
  const baseSeed = Number(supplier.id.replace(/\D/g, '')) || 1;

  supplier.approvals
    .filter((a) => a.evidenceLevel === 'third-party-verified' && a.status !== 'Not Applicable')
    .forEach((app, idx) => {
      const aud = pickAuditor(baseSeed + idx);
      records.push({
        id: `VR-${supplier.id.slice(-2)}-A${String(seq++).padStart(2, '0')}`,
        supplierId: supplier.id,
        itemRefId: app.id,
        itemLabel: `${app.type} (${app.status})`,
        evidenceLevel: app.evidenceLevel,
        auditorName: aud.name,
        auditorFirm: aud.firm,
        verifiedDate: app.lastVerified,
        evidenceRefId: `EVR-2026-${supplier.id.slice(-2)}${String(110 + idx * 7)}`,
        fixedFeeInr: aud.feeInr,
        feeDisclosure: 'Fixed flat fee paid regardless of outcome · zero commission',
        scopeNote: `Certificate validity cross-checked against summary registry reference (${app.validUntil}).`,
      });
    });

  supplier.inspections
    .filter((i) => i.evidenceLevel === 'third-party-verified')
    .slice(0, 3)
    .forEach((insp, idx) => {
      const aud = pickAuditor(baseSeed + idx + 2);
      records.push({
        id: `VR-${supplier.id.slice(-2)}-I${String(seq++).padStart(2, '0')}`,
        supplierId: supplier.id,
        itemRefId: insp.id,
        itemLabel: `${insp.authority.replace(' (Illustrative)', '')} — ${insp.outcome}`,
        evidenceLevel: insp.evidenceLevel,
        auditorName: aud.name,
        auditorFirm: aud.firm,
        verifiedDate: insp.lastVerified,
        evidenceRefId: `EVR-2026-${supplier.id.slice(-2)}${String(240 + idx * 9)}`,
        fixedFeeInr: aud.feeInr,
        feeDisclosure: 'Fixed flat fee paid regardless of outcome · zero commission',
        scopeNote: `Redacted closeout letter & finding status checked (${insp.findings.length} finding summaries).`,
      });
    });

  return records;
}

// ============================================================================
// SHA-256 HASH CHAINING (Web Crypto API with deterministic fallback)
// ============================================================================
export const GENESIS_HASH =
  '0000000000000000000000000000000000000000000000000000000000000000';

export function canonicalEventPayload(
  evt: Omit<VerificationLogEvent, 'hash'>
): string {
  return [
    evt.index,
    evt.eventId,
    evt.timestamp,
    evt.eventType,
    evt.supplierId,
    evt.recordId,
    evt.actor,
    evt.summary,
    evt.evidenceLevel,
    evt.prevHash,
  ].join('|');
}

export async function computeSha256Hex(message: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(message);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal deterministic non-WebCrypto fallback (never expected in modern browsers)
  let h1 = 0xdeadbeef ^ message.length;
  let h2 = 0x41c6ce57 ^ message.length;
  for (let i = 0; i < message.length; i++) {
    const ch = message.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return `${part(h1)}${part(h2)}`.repeat(4);
}

export async function buildInitialVerificationLog(): Promise<VerificationLogEvent[]> {
  const seeds: Omit<VerificationLogEvent, 'index' | 'prevHash' | 'hash'>[] = [];

  // Pull representative verified items + Trace sync snapshot across suppliers
  VERIFY_SUPPLIERS.slice(0, 6).forEach((s, idx) => {
    const verifications = getIndependentVerifications(s);
    const first = verifications[0];
    if (first) {
      seeds.push({
        eventId: `VLOG-2026-${String(idx * 2 + 1).padStart(4, '0')}`,
        timestamp: `${first.verifiedDate}T09:${String(12 + idx * 5).padStart(2, '0')}:00Z`,
        eventType: 'VERIFICATION_RECORDED',
        supplierId: s.id,
        supplierName: s.name,
        recordId: first.evidenceRefId,
        actor: `${first.auditorName} (${first.auditorFirm.replace(' (Illustrative)', '')})`,
        summary: `Verified ${first.itemLabel} under fixed flat fee INR ${first.fixedFeeInr.toLocaleString('en-IN')}.`,
        evidenceLevel: 'third-party-verified',
      });
    }
    if (idx % 2 === 0) {
      seeds.push({
        eventId: `VLOG-2026-${String(idx * 2 + 2).padStart(4, '0')}`,
        timestamp: `2026-12-26T14:${String(20 + idx * 6).padStart(2, '0')}:00Z`,
        eventType: 'TRACE_SYNC_SNAPSHOT',
        supplierId: s.id,
        supplierName: s.name,
        recordId: `TRACE-SYNC-${TRACE_BATCHES.length}B`,
        actor: 'Morphisum Trace Read-Only Pipeline',
        summary: `Aggregated ${TRACE_BATCHES.length} batch headers & ${INITIAL_OOS_INVESTIGATIONS.length} OOS summaries (metadata only).`,
        evidenceLevel: 'system-generated',
      });
    }
  });

  // Sort chronologically
  seeds.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const chain: VerificationLogEvent[] = [];
  let prevHash = GENESIS_HASH;
  for (let i = 0; i < seeds.length; i++) {
    const partial: Omit<VerificationLogEvent, 'hash'> = {
      ...seeds[i],
      index: i + 1,
      prevHash,
    };
    const hash = await computeSha256Hex(canonicalEventPayload(partial));
    chain.push({ ...partial, hash });
    prevHash = hash;
  }
  return chain;
}

export async function appendVerificationLogEvent(
  currentChain: VerificationLogEvent[],
  entry: Omit<VerificationLogEvent, 'index' | 'prevHash' | 'hash' | 'eventId' | 'timestamp'>
): Promise<VerificationLogEvent[]> {
  const prevHash = currentChain.length
    ? currentChain[currentChain.length - 1].hash
    : GENESIS_HASH;
  const index = currentChain.length + 1;
  const partial: Omit<VerificationLogEvent, 'hash'> = {
    ...entry,
    index,
    eventId: `VLOG-2026-${String(index + 100).padStart(4, '0')}`,
    timestamp: new Date().toISOString(),
    prevHash,
  };
  const hash = await computeSha256Hex(canonicalEventPayload(partial));
  return [...currentChain, { ...partial, hash }];
}

export async function verifyHashChain(chain: VerificationLogEvent[]): Promise<{
  valid: boolean;
  checkedCount: number;
  brokenAtIndex?: number;
}> {
  let expectedPrev = GENESIS_HASH;
  for (let i = 0; i < chain.length; i++) {
    const evt = chain[i];
    if (evt.prevHash !== expectedPrev) {
      return { valid: false, checkedCount: i + 1, brokenAtIndex: evt.index };
    }
    const { hash, ...rest } = evt;
    const recomputed = await computeSha256Hex(canonicalEventPayload(rest));
    if (recomputed !== hash) {
      return { valid: false, checkedCount: i + 1, brokenAtIndex: evt.index };
    }
    expectedPrev = hash;
  }
  return { valid: true, checkedCount: chain.length };
}

// ============================================================================
// READ-ONLY TRACE MODULE LINEAGE (zero modifications to Trace files)
// ============================================================================
export function getTraceLineageForSupplier(supplier: VerifySupplier): {
  connectedSiteLabel: string;
  metrics: TraceLinkMetric[];
  manuallyDeclaredFields: { label: string; recordId: string; note: string }[];
} {
  // Compute real live aggregations straight from TRACE_BATCHES & traceQualityData
  const isApi = supplier.type === 'API Plant';
  const relevantBatches = TRACE_BATCHES.filter((b) =>
    isApi
      ? b.stage <= 5
      : supplier.type === 'Formulation Plant'
      ? b.stage >= 6
      : b.stage >= 5
  );
  const pool = relevantBatches.length ? relevantBatches : TRACE_BATCHES;
  const avgDaysInStage = (
    pool.reduce((sum, b) => sum + b.daysInStage, 0) / Math.max(1, pool.length)
  ).toFixed(1);

  const traceDeviations = pool.reduce((sum, b) => sum + (b.deviations?.length || 0), 0);
  const traceOos = INITIAL_OOS_INVESTIGATIONS.filter((o) =>
    isApi ? o.stage <= 5 : o.stage >= 5
  );
  const traceCapas = INITIAL_CAPA_RECORDS.slice(0, 4);

  const sampleBatchIds = pool.slice(0, 4).map((b) => b.id);

  const latestQuarter = supplier.quarterlyOps[supplier.quarterlyOps.length - 1];
  const lastMonth = supplier.monthlyTrend[supplier.monthlyTrend.length - 1];

  const metrics: TraceLinkMetric[] = [
    {
      id: 'TR-REL',
      label: 'Batch-release turnaround time',
      value: `${latestQuarter?.avgBatchReleaseDays ?? avgDaysInStage}d profile avg · ${avgDaysInStage}d live Trace stage avg`,
      sourceLabel: 'Sourced from Trace',
      sourceRecordIds: sampleBatchIds,
      evidenceLevel: 'system-generated',
      note: `Computed read-only across ${pool.length} matching Trace batch headers (no batch formulas exposed).`,
    },
    {
      id: 'TR-DEV',
      label: 'Deviation counts & trend',
      value: `${lastMonth?.deviations ?? 0}/mo (latest) · ${traceDeviations} active in linked Trace pool`,
      sourceLabel: 'Sourced from Trace',
      sourceRecordIds: pool
        .flatMap((b) => (b.deviations || []).map((d) => d.id))
        .slice(0, 4),
      evidenceLevel: 'system-generated',
      note: 'Aggregated count metadata only from read-only Trace deviation records.',
    },
    {
      id: 'TR-OOS',
      label: 'OOS investigation summary',
      value: `${lastMonth?.oos ?? 0}/mo (latest) · ${traceOos.length} Trace OOS events in scope`,
      sourceLabel: 'Sourced from Trace',
      sourceRecordIds: traceOos.slice(0, 3).map((o) => o.id),
      evidenceLevel: 'system-generated',
      note: 'Summary counts only — individual lab chromatograms and test records remain private.',
    },
    {
      id: 'TR-CAPA',
      label: 'CAPA register feed',
      value: `${supplier.capas.length} site CAPAs tracked (${traceCapas.length} sample Trace CAPAs linked)`,
      sourceLabel: 'Sourced from Trace',
      sourceRecordIds: traceCapas.map((c) => c.id),
      evidenceLevel: 'system-generated',
      note: 'Read-only status & duration feed synchronized from Morphisum Trace quality hub.',
    },
  ];

  const manuallyDeclaredFields: { label: string; recordId: string; note: string }[] = [
    {
      label: 'Capabilities & Annual Capacity Note',
      recordId: `${supplier.id}-CAP`,
      note: supplier.capabilities.estimatedAnnualCapacityNote,
    },
  ];

  supplier.approvals
    .filter((a) => a.evidenceLevel === 'self-declared' && a.status !== 'Not Applicable')
    .forEach((a) => {
      manuallyDeclaredFields.push({
        label: a.type,
        recordId: a.id,
        note: `Self-declared status (${a.status}); confirm during independent buyer audit.`,
      });
    });

  return {
    connectedSiteLabel: isApi
      ? 'Trace API Pipeline (Stages 1–5 · Read-Only)'
      : 'Trace Drug Product & Release Pipeline (Stages 5–9 · Read-Only)',
    metrics,
    manuallyDeclaredFields,
  };
}

// ============================================================================
// INITIAL BUYER ACCESS LOG (Plant View)
// ============================================================================
export const INITIAL_ACCESS_LOG: BuyerAccessLogEntry[] = [
  {
    id: 'ACC-9012',
    timestamp: '2026-12-27T09:14:00Z',
    buyerOrg: 'NordicMed Sourcing AB (Illustrative)',
    buyerContact: 'E. Lindholm (Supplier QA)',
    supplierId: 'SUP-IN-01',
    supplierName: 'Deccan SynthLabs Pvt. Ltd.',
    sectionViewed: '4. CAPA Performance',
    consentApplied: 'Summary + metrics',
  },
  {
    id: 'ACC-9011',
    timestamp: '2026-12-27T08:42:00Z',
    buyerOrg: 'Helios Generics Distribution (Illustrative)',
    buyerContact: 'M. Patel (Procurement Lead)',
    supplierId: 'SUP-IN-01',
    supplierName: 'Deccan SynthLabs Pvt. Ltd.',
    sectionViewed: '2. Approvals & Licensing Timeline',
    consentApplied: 'Summary + metrics',
  },
  {
    id: 'ACC-9010',
    timestamp: '2026-12-26T17:18:00Z',
    buyerOrg: 'AfriHealth Tender Consortium (Illustrative)',
    buyerContact: 'Dr. S. Okonkwo (Quality Auditor)',
    supplierId: 'SUP-IN-04',
    supplierName: 'Nandi BioChem Synthesis',
    sectionViewed: 'Mandatory Header Fields',
    consentApplied: 'Mandatory',
  },
  {
    id: 'ACC-9009',
    timestamp: '2026-12-26T15:05:00Z',
    buyerOrg: 'Thames Pharma Importers Ltd. (Illustrative)',
    buyerContact: 'H. Davies (Regulatory Affairs)',
    supplierId: 'SUP-IN-03',
    supplierName: 'Vapi ChemActive Unit II',
    sectionViewed: '3. Inspection & Audit History',
    consentApplied: 'Summary + metrics',
  },
];

// ============================================================================
// WATCHLIST ALERT BUILDER
// ============================================================================
export function buildWatchlistAlerts(
  watchlistIds: string[],
  suppliers: VerifySupplier[]
): WatchlistAlert[] {
  const alerts: WatchlistAlert[] = [];
  suppliers
    .filter((s) => watchlistIds.includes(s.id))
    .forEach((s) => {
      s.approvals.forEach((a) => {
        if (a.status === 'Expired') {
          alerts.push({
            id: `ALT-EXP-${a.id}`,
            supplierId: s.id,
            supplierName: s.name,
            severity: 'High',
            kind: 'Approval Expired',
            recordId: a.id,
            message: `${a.type} expired on ${a.validUntil}.`,
            date: a.validUntil,
          });
        } else if (isExpiringWithin90Days(a)) {
          const days = daysUntilDate(a.validUntil);
          alerts.push({
            id: `ALT-SOON-${a.id}`,
            supplierId: s.id,
            supplierName: s.name,
            severity: 'Medium',
            kind: 'Approval Expiring',
            recordId: a.id,
            message: `${a.type} expires in ${days} days (${a.validUntil}).`,
            date: a.validUntil,
          });
        }
      });

      s.inspections.forEach((insp) => {
        insp.findings.forEach((f) => {
          if (
            (f.severity === 'Major' || f.severity === 'Critical') &&
            f.status !== 'Closed'
          ) {
            alerts.push({
              id: `ALT-FND-${f.id}`,
              supplierId: s.id,
              supplierName: s.name,
              severity: 'High',
              kind: 'Major Finding',
              recordId: f.id,
              message: `Open ${f.severity.toLowerCase()} finding (${f.category}): ${f.summary}`,
              date: f.lastVerified,
            });
          }
        });
      });

      s.capas.forEach((c) => {
        if (c.isOpen || c.daysToClose > 45) {
          alerts.push({
            id: `ALT-CAPA-${c.id}`,
            supplierId: s.id,
            supplierName: s.name,
            severity: c.isOpen ? 'High' : 'Medium',
            kind: 'CAPA Overdue',
            recordId: c.id,
            message: c.isOpen
              ? `${c.id} remains open (${c.daysToClose}d elapsed vs 45d target) — ${c.category}.`
              : `${c.id} closed slowly in ${c.daysToClose}d (above 45d target)${c.recurrenceFlag ? ' · Recurrent' : ''}.`,
            date: c.openedDate,
          });
        }
      });
    });

  return alerts.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'High' ? -1 : 1;
    return b.date.localeCompare(a.date);
  });
}

// ============================================================================
// KEYWORD FALLBACK ASSISTANT (Grounded, Neutral, Cites Record IDs + Evidence)
// ============================================================================
const NOT_FOUND_TEXT = 'Not found in verified records';

export function buildAssistantContextSnapshot(suppliers: VerifySupplier[]) {
  return suppliers.map((s) => ({
    id: s.id,
    name: s.name,
    city: s.city,
    state: s.state,
    type: s.type,
    productCategories: s.productCategories,
    profileLastVerified: s.profileLastVerified,
    approvals: s.approvals
      .filter((a) => a.status !== 'Not Applicable')
      .map((a) => ({
        recordId: a.id,
        type: a.type,
        status: a.status,
        validUntil: a.validUntil,
        evidenceLevel: a.evidenceLevel,
      })),
    openMajorFindings: s.inspections.flatMap((i) =>
      i.findings
        .filter((f) => (f.severity === 'Major' || f.severity === 'Critical') && f.status !== 'Closed')
        .map((f) => ({
          recordId: f.id,
          inspectionId: i.id,
          severity: f.severity,
          category: f.category,
          status: f.status,
          summary: f.summary,
          evidenceLevel: f.evidenceLevel,
        }))
    ),
    recentInspections: s.inspections.slice(0, 2).map((i) => ({
      recordId: i.id,
      date: i.date,
      outcome: i.outcome,
      authority: i.authority,
      evidenceLevel: i.evidenceLevel,
    })),
    capas: s.capas.map((c) => ({
      recordId: c.id,
      daysToClose: c.daysToClose,
      isOpen: c.isOpen,
      recurrenceFlag: c.recurrenceFlag,
      effectivenessCheck: c.effectivenessCheck,
      category: c.category,
      evidenceLevel: c.evidenceLevel,
    })),
    verifications: getIndependentVerifications(s)
      .slice(0, 2)
      .map((v) => ({
        recordId: v.evidenceRefId,
        auditorName: v.auditorName,
        fixedFeeInr: v.fixedFeeInr,
        itemRefId: v.itemRefId,
        evidenceLevel: v.evidenceLevel,
      })),
  }));
}

export function answerVerifyQuestionLocal(
  question: string,
  suppliers: VerifySupplier[],
  focusedSupplierId?: string
): Omit<AssistantMessage, 'id' | 'role' | 'timestamp'> {
  const q = question.trim().toLowerCase();

  // Guard: never recommend approving or rejecting
  const recommendationIntent =
    /(should i (approve|reject|buy|source|choose|pick|select)|recommend|best supplier|winner|which one should)/i.test(
      q
    );
  if (recommendationIntent) {
    const target =
      suppliers.find(
        (s) =>
          q.includes(s.name.toLowerCase().split(' ')[0]) ||
          q.includes(s.id.toLowerCase()) ||
          s.id === focusedSupplierId
      ) || suppliers[0];
    return {
      text: `I cannot recommend approving or rejecting any supplier. Morphisum Verify presents factual compliance metadata only, and buyers must complete their own qualification and audit. For factual context on ${target.name} (${target.id}), check its approvals (${target.approvals[0]?.id}: ${target.approvals[0]?.status}) and CAPA closure records (${target.capas[0]?.id}: ${target.capas[0]?.daysToClose}d).`,
      citations: [
        {
          recordId: target.approvals[0]?.id || target.id,
          supplierId: target.id,
          label: `${target.name} — ${target.approvals[0]?.type || 'Profile'} (${target.approvals[0]?.status || 'Verified'})`,
          evidenceLevel: target.approvals[0]?.evidenceLevel || 'third-party-verified',
        },
        {
          recordId: target.capas[0]?.id || target.id,
          supplierId: target.id,
          label: `${target.name} — CAPA ${target.capas[0]?.daysToClose ?? 0}d`,
          evidenceLevel: target.capas[0]?.evidenceLevel || 'system-generated',
        },
      ],
      notFound: false,
      isAiGenerated: false,
      sourceMode: 'keyword-fallback',
    };
  }

  // Unanswerable / out-of-scope data check (formulas, pricing, batch recipes, real FDA FOIA, unlisted cities)
  const outOfScope =
    /(formula|recipe|synthesis route|price per kg|unit cost|margin|salary|batch record|ceo phone|email address|real fda|mumbai|delhi|chennai|kolkata)/i.test(
      q
    );
  if (outOfScope) {
    return {
      text: NOT_FOUND_TEXT,
      citations: [],
      notFound: true,
      isAiGenerated: false,
      sourceMode: 'keyword-fallback',
    };
  }

  // Find explicitly mentioned suppliers
  const matchedSuppliers = suppliers.filter(
    (s) =>
      q.includes(s.id.toLowerCase()) ||
      q.includes(s.name.toLowerCase()) ||
      q.includes(s.name.toLowerCase().split(' ')[0]) ||
      q.includes(s.city.toLowerCase())
  );

  // Query: Expiring approvals
  if (/(expir|90 day|soon|renew)/i.test(q)) {
    const scope = matchedSuppliers.length ? matchedSuppliers : suppliers;
    const hits = scope.flatMap((s) =>
      s.approvals
        .filter((a) => a.status === 'Expired' || isExpiringWithin90Days(a))
        .map((a) => ({ s, a }))
    );
    if (!hits.length) {
      return {
        text: NOT_FOUND_TEXT,
        citations: [],
        notFound: true,
        isAiGenerated: false,
        sourceMode: 'keyword-fallback',
      };
    }
    const lines = hits.slice(0, 6).map(
      ({ s, a }) =>
        `• ${s.name} (${s.id}): ${a.type} [${a.id}] is ${a.status} (expiry ${a.validUntil}) — evidence: ${a.evidenceLevel}.`
    );
    return {
      text: `Records with expired or ≤90-day expiring approvals (reference ${VERIFY_REFERENCE_DATE}):\n${lines.join('\n')}`,
      citations: hits.slice(0, 6).map(({ s, a }) => ({
        recordId: a.id,
        supplierId: s.id,
        label: `${s.name} · ${a.type} (${a.status})`,
        evidenceLevel: a.evidenceLevel,
      })),
      notFound: false,
      isAiGenerated: false,
      sourceMode: 'keyword-fallback',
    };
  }

  // Query: Open major / critical findings
  if (/(major|critical|finding|oai|gap|schedule m)/i.test(q)) {
    const scope = matchedSuppliers.length ? matchedSuppliers : suppliers;
    const findingHits = scope.flatMap((s) =>
      s.inspections.flatMap((i) =>
        i.findings
          .filter(
            (f) =>
              ((f.severity === 'Major' || f.severity === 'Critical') && f.status !== 'Closed') ||
              (q.includes('schedule m') && /schedule m/i.test(f.category + ' ' + f.summary))
          )
          .map((f) => ({ s, i, f }))
      )
    );
    const schedMGaps = q.includes('schedule m')
      ? scope.flatMap((s) =>
          s.approvals
            .filter((a) => a.type === 'Revised Schedule M' && a.status === 'Gap Identified')
            .map((a) => ({ s, a }))
        )
      : [];

    if (!findingHits.length && !schedMGaps.length) {
      return {
        text: NOT_FOUND_TEXT,
        citations: [],
        notFound: true,
        isAiGenerated: false,
        sourceMode: 'keyword-fallback',
      };
    }
    const parts: string[] = [];
    const citations: AssistantCitation[] = [];
    findingHits.slice(0, 5).forEach(({ s, f }) => {
      parts.push(
        `• ${s.name} (${s.id}): [${f.id}] ${f.severity} (${f.status}) — ${f.summary} (evidence: ${f.evidenceLevel}).`
      );
      citations.push({
        recordId: f.id,
        supplierId: s.id,
        label: `${s.name} · ${f.severity} finding (${f.status})`,
        evidenceLevel: f.evidenceLevel,
      });
    });
    schedMGaps.forEach(({ s, a }) => {
      parts.push(
        `• ${s.name} (${s.id}): [${a.id}] Revised Schedule M — ${a.status}: ${a.referenceSummary} (evidence: ${a.evidenceLevel}).`
      );
      citations.push({
        recordId: a.id,
        supplierId: s.id,
        label: `${s.name} · Revised Schedule M (${a.status})`,
        evidenceLevel: a.evidenceLevel,
      });
    });
    return {
      text: `Matching findings and compliance gaps from stored records:\n${parts.join('\n')}`,
      citations,
      notFound: false,
      isAiGenerated: false,
      sourceMode: 'keyword-fallback',
    };
  }

  // Query: CAPA / recurrence / slow closure
  if (/(capa|recurr|slow|close|days)/i.test(q)) {
    const scope = matchedSuppliers.length
      ? matchedSuppliers
      : focusedSupplierId
      ? suppliers.filter((s) => s.id === focusedSupplierId)
      : suppliers;
    const capaHits = scope.flatMap((s) =>
      s.capas
        .filter((c) => c.recurrenceFlag || c.isOpen || c.daysToClose > 45 || matchedSuppliers.length === 1 || focusedSupplierId)
        .map((c) => ({ s, c }))
    );
    if (!capaHits.length) {
      return {
        text: NOT_FOUND_TEXT,
        citations: [],
        notFound: true,
        isAiGenerated: false,
        sourceMode: 'keyword-fallback',
      };
    }
    const top = capaHits.slice(0, 6);
    const lines = top.map(
      ({ s, c }) =>
        `• ${s.name} (${s.id}): [${c.id}] ${c.daysToClose}d (${c.isOpen ? 'Open' : 'Closed'}${c.recurrenceFlag ? ', Recurrent' : ''}) — ${c.effectivenessCheck} (evidence: ${c.evidenceLevel}).`
    );
    return {
      text: `CAPA timeliness facts (45-day internal target line):\n${lines.join('\n')}`,
      citations: top.map(({ s, c }) => ({
        recordId: c.id,
        supplierId: s.id,
        label: `${s.name} · CAPA ${c.daysToClose}d`,
        evidenceLevel: c.evidenceLevel,
      })),
      notFound: false,
      isAiGenerated: false,
      sourceMode: 'keyword-fallback',
    };
  }

  // Query: Auditor / verification / fee / independence
  if (/(audit|verif|fee|independen|hash|sha)/i.test(q)) {
    const target =
      matchedSuppliers[0] ||
      suppliers.find((s) => s.id === focusedSupplierId) ||
      suppliers[0];
    const vrs = getIndependentVerifications(target).slice(0, 3);
    if (!vrs.length) {
      return {
        text: NOT_FOUND_TEXT,
        citations: [],
        notFound: true,
        isAiGenerated: false,
        sourceMode: 'keyword-fallback',
      };
    }
    const lines = vrs.map(
      (v) =>
        `• [${v.evidenceRefId}] ${v.itemLabel}: verified by ${v.auditorName} (${v.auditorFirm}) on ${v.verifiedDate} for fixed flat fee INR ${v.fixedFeeInr.toLocaleString('en-IN')} (evidence: ${v.evidenceLevel}).`
    );
    return {
      text: `Independent verification records for ${target.name} (${target.id}):\n${lines.join('\n')}`,
      citations: vrs.map((v) => ({
        recordId: v.evidenceRefId,
        supplierId: target.id,
        label: `${v.auditorName} · INR ${v.fixedFeeInr.toLocaleString('en-IN')}`,
        evidenceLevel: v.evidenceLevel,
      })),
      notFound: false,
      isAiGenerated: false,
      sourceMode: 'keyword-fallback',
    };
  }

  // Query: Specific supplier lookup
  if (matchedSuppliers.length > 0) {
    const s = matchedSuppliers[0];
    const appSummary = s.approvals
      .filter((a) => a.status !== 'Not Applicable')
      .slice(0, 3)
      .map((a) => `${a.type} [${a.id}]: ${a.status} (${a.evidenceLevel})`)
      .join('; ');
    return {
      text: `Factual summary for ${s.name} (${s.id}, ${s.city}, ${s.type}): ${appSummary}. Latest verification date: ${s.profileLastVerified}.`,
      citations: s.approvals
        .filter((a) => a.status !== 'Not Applicable')
        .slice(0, 3)
        .map((a) => ({
          recordId: a.id,
          supplierId: s.id,
          label: `${a.type} (${a.status})`,
          evidenceLevel: a.evidenceLevel,
        })),
      notFound: false,
      isAiGenerated: false,
      sourceMode: 'keyword-fallback',
    };
  }

  return {
    text: NOT_FOUND_TEXT,
    citations: [],
    notFound: true,
    isAiGenerated: false,
    sourceMode: 'keyword-fallback',
  };
}
