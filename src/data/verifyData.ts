// ============================================================================
// ILLUSTRATIVE & UNVERIFIED SYNTHETIC DATASET — MORPHISUM VERIFY (BUYER EXPLORER)
// All company names, licence codes, approval names, statuses, expiry dates,
// inspection outcomes, CAPA metrics, deviation/OOS counts, delivery figures,
// and capacity notes in this file are completely FICTIONAL, ILLUSTRATIVE, and
// UNVERIFIED. Not sourced from real regulators or live manufacturer records.
// Compliance metadata & summaries only — zero formulas, process steps, or
// batch manufacturing records are stored here.
// ============================================================================

import {
  VerifySupplier,
  ApprovalRecord,
  ApprovalType,
  EvidenceLevel,
  MonthlyQualityPoint,
  QuarterlyOpsPoint,
  VerifyCapaRecord,
  EvidenceBreakdown,
} from '../types/verify';

// Anchor reference date matching current preview context (2026-12-27)
export const VERIFY_REFERENCE_DATE = '2026-12-27';

export function daysBetween(startIso: string, endIso: string): number {
  const s = new Date(startIso + 'T00:00:00Z').getTime();
  const e = new Date(endIso + 'T00:00:00Z').getTime();
  return Math.round((e - s) / 86400000);
}

export function daysUntilDate(targetIso: string): number {
  return daysBetween(VERIFY_REFERENCE_DATE, targetIso);
}

export function isExpiringWithin90Days(approval: ApprovalRecord): boolean {
  if (approval.status === 'Not Applicable' || approval.status === 'Expired' || approval.status === 'Gap Identified') {
    return false;
  }
  const diff = daysUntilDate(approval.validUntil);
  return diff >= 0 && diff <= 90;
}

// Helper: deterministic pseudo-random generator for clean, stable 36-month series
function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const MONTHS_36 = (() => {
  const out: { month: string; label: string }[] = [];
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let i = 0; i < 36; i++) {
    const year = 2024 + Math.floor(i / 12);
    const m = i % 12;
    out.push({
      month: `${year}-${String(m + 1).padStart(2, '0')}`,
      label: `${names[m]} ${String(year).slice(2)}`,
    });
  }
  return out;
})();

const QUARTERS_12 = [
  'Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024',
  'Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025',
  'Q1 2026', 'Q2 2026', 'Q3 2026', 'Q4 2026',
];

function buildMonthlyTrend(
  seed: number,
  baseDev: number,
  drift: number,
  baseOos: number,
  baseBatches: number,
  evidenceMix: EvidenceLevel[],
  spikeMonths: Record<number, { dev?: number; oos?: number }> = {},
  lastVerified = '2026-12-18'
): MonthlyQualityPoint[] {
  const rand = seeded(seed);
  return MONTHS_36.map((m, idx) => {
    const trendFactor = drift * (idx / 35);
    const jitter = (rand() - 0.5) * 3.0;
    const spike = spikeMonths[idx];
    const deviations = Math.max(0, Math.round(baseDev + trendFactor + jitter + (spike?.dev || 0)));
    const oos = Math.max(
      0,
      Math.round(baseOos + trendFactor * 0.22 + (rand() - 0.45) * 1.6 + (spike?.oos || 0))
    );
    const batchesProduced = Math.max(12, Math.round(baseBatches + (rand() - 0.5) * 10));
    return {
      month: m.month,
      label: m.label,
      deviations,
      oos,
      batchesProduced,
      evidenceLevel: evidenceMix[idx % evidenceMix.length],
      lastVerified,
    };
  });
}

function buildQuarterlyOps(
  seed: number,
  baseRelease: number,
  releaseDrift: number,
  baseOtd: number,
  otdDrift: number,
  evRelease: EvidenceLevel,
  lastVerified = '2026-12-19'
): QuarterlyOpsPoint[] {
  const rand = seeded(seed + 99);
  return QUARTERS_12.map((quarter, idx) => {
    const avgBatchReleaseDays = Number(
      Math.max(4.5, baseRelease + releaseDrift * (idx / 11) + (rand() - 0.5) * 2.4).toFixed(1)
    );
    const onTimeDeliveryPct = Number(
      Math.min(99.6, Math.max(76.0, baseOtd + otdDrift * (idx / 11) + (rand() - 0.5) * 2.6)).toFixed(1)
    );
    return {
      quarter,
      avgBatchReleaseDays,
      onTimeDeliveryPct,
      evidenceLevel: evRelease,
      lastVerified,
    };
  });
}

function makeCapas(
  prefix: string,
  specs: {
    opened: string;
    days: number;
    isOpen?: boolean;
    recurrent?: boolean;
    eff: VerifyCapaRecord['effectivenessCheck'];
    cat: string;
    summary: string;
    ev: EvidenceLevel;
    verified: string;
  }[]
): VerifyCapaRecord[] {
  return specs.map((s, idx) => {
    const dOpen = new Date(s.opened + 'T00:00:00Z');
    const dClose = s.isOpen ? undefined : new Date(dOpen.getTime() + s.days * 86400000);
    return {
      id: `${prefix}-CAPA-${String(idx + 1).padStart(2, '0')}`,
      openedDate: s.opened,
      closedDate: dClose ? dClose.toISOString().slice(0, 10) : undefined,
      daysToClose: s.days,
      isOpen: Boolean(s.isOpen),
      recurrenceFlag: Boolean(s.recurrent),
      effectivenessCheck: s.eff,
      category: s.cat,
      summary: s.summary,
      evidenceLevel: s.ev,
      lastVerified: s.verified,
    };
  });
}

export const ALL_APPROVAL_TYPES: ApprovalType[] = [
  'USFDA Inspection Status',
  'EU GMP',
  'WHO-GMP',
  'Revised Schedule M',
  'State / CDSCO Licence',
  'DMF / CEP (API)',
  'WHO Prequalification (Vaccine)',
];

// Utility metrics (individual metrics only — NO overall score or ranking)
export function getMedianCapaDays(supplier: VerifySupplier): number {
  const closed = supplier.capas.map((c) => c.daysToClose).sort((a, b) => a - b);
  if (closed.length === 0) return 0;
  const mid = Math.floor(closed.length / 2);
  return closed.length % 2 === 0 ? Math.round((closed[mid - 1] + closed[mid]) / 2) : closed[mid];
}

export function getOpenMajorFindingsCount(supplier: VerifySupplier): number {
  return supplier.inspections.reduce(
    (sum, insp) =>
      sum +
      insp.findings.filter(
        (f) =>
          (f.severity === 'Major' || f.severity === 'Critical') &&
          f.status !== 'Closed'
      ).length,
    0
  );
}

export function getExpiredApprovalsCount(supplier: VerifySupplier): number {
  return supplier.approvals.filter((a) => a.status === 'Expired').length;
}

export function getExpiringSoonCount(supplier: VerifySupplier): number {
  return supplier.approvals.filter((a) => isExpiringWithin90Days(a)).length;
}

export function getLastInspectionOutcome(supplier: VerifySupplier): string {
  const sorted = [...supplier.inspections].sort((a, b) => b.date.localeCompare(a.date));
  return sorted[0]?.outcome || 'No record';
}

export function getRecentDeviationsAvg(supplier: VerifySupplier): number {
  const last6 = supplier.monthlyTrend.slice(-6);
  if (!last6.length) return 0;
  return Number((last6.reduce((s, p) => s + p.deviations, 0) / last6.length).toFixed(1));
}

export function getLatestBatchReleaseDays(supplier: VerifySupplier): number {
  return supplier.quarterlyOps[supplier.quarterlyOps.length - 1]?.avgBatchReleaseDays || 0;
}

export function getLatestOtdPct(supplier: VerifySupplier): number {
  return supplier.quarterlyOps[supplier.quarterlyOps.length - 1]?.onTimeDeliveryPct || 0;
}

export function getEvidenceBreakdown(supplier: VerifySupplier): EvidenceBreakdown {
  let selfDeclared = 0;
  let systemGenerated = 0;
  let thirdPartyVerified = 0;
  const tally = (ev: EvidenceLevel) => {
    if (ev === 'self-declared') selfDeclared++;
    else if (ev === 'system-generated') systemGenerated++;
    else thirdPartyVerified++;
  };
  supplier.approvals.forEach((a) => tally(a.evidenceLevel));
  supplier.inspections.forEach((i) => {
    tally(i.evidenceLevel);
    i.findings.forEach((f) => tally(f.evidenceLevel));
  });
  supplier.capas.forEach((c) => tally(c.evidenceLevel));
  supplier.quarterlyOps.forEach((q) => tally(q.evidenceLevel));
  tally(supplier.capabilities.evidenceLevel);

  // Add sampled monthly trend points (12 quarter-end points) so trend evidence reflects fairly
  supplier.monthlyTrend.forEach((m, idx) => {
    if (idx % 3 === 0) tally(m.evidenceLevel);
  });

  const total = selfDeclared + systemGenerated + thirdPartyVerified;
  return { selfDeclared, systemGenerated, thirdPartyVerified, total };
}

export const VERIFY_SUPPLIERS: VerifySupplier[] = [
  // ===================== 1. API — HYDERABAD (STRONG) =====================
  {
    id: 'SUP-IN-01',
    name: 'Deccan SynthLabs Pvt. Ltd.',
    siteLabel: 'Unit I — Bollaram Industrial Area',
    city: 'Hyderabad',
    state: 'Telangana',
    coordinates: { lat: 17.385, lng: 78.4867 },
    type: 'API Plant',
    productCategories: ['Cardiovascular APIs', 'Anti-Diabetic APIs', 'Small-Molecule Intermediates'],
    profileLastVerified: '2026-12-20',
    approvals: [
      { id: 'A-101', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Valid', validFrom: '2024-06-15', validUntil: '2027-09-30', referenceSummary: 'Site classification recorded as VAI (synthetic FEI summary)', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-18' },
      { id: 'A-102', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Valid', validFrom: '2024-09-01', validUntil: '2027-08-31', referenceSummary: 'Active API manufacturing certificate — oral & non-sterile', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-15' },
      { id: 'A-103', type: 'WHO-GMP', authority: 'CDSCO / State DCA (Illustrative)', status: 'Expiring Soon', validFrom: '2024-02-27', validUntil: '2027-02-26', referenceSummary: 'Export WHO-GMP renewal dossier filed; routine re-certification due within 90 days', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-18' },
      { id: 'A-104', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-01-15', validUntil: '2028-01-14', referenceSummary: 'Upgraded QMS & HVAC validation attested', evidenceLevel: 'system-generated', lastVerified: '2026-12-10' },
      { id: 'A-105', type: 'State / CDSCO Licence', authority: 'Telangana DCA (Illustrative)', status: 'Valid', validFrom: '2023-11-01', validUntil: '2028-10-31', referenceSummary: 'Bulk drug manufacturing licence active', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-01' },
      { id: 'A-106', type: 'DMF / CEP (API)', authority: 'EDQM / USDMF (Illustrative)', status: 'Valid', validFrom: '2024-02-01', validUntil: '2028-02-01', referenceSummary: '7 active filings across key cardiometabolic APIs', evidenceLevel: 'system-generated', lastVerified: '2026-12-12' },
    ],
    inspections: [
      {
        id: 'INSP-101',
        date: '2026-07-18',
        authority: 'EU Member State Inspectorate (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'NAI / Compliant',
        scopeSummary: 'API synthesis blocks A–C, quality unit oversight, and warehousing metadata.',
        findings: [
          { id: 'F-101', severity: 'Minor', category: 'Documentation', summary: 'Logbook archival index update delayed by 2 weeks.', status: 'Closed', evidenceLevel: 'third-party-verified', lastVerified: '2026-10-12' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-15',
      },
      {
        id: 'INSP-102',
        date: '2025-05-09',
        authority: 'USFDA Surveillance (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Routine GMP compliance review — CAPA effectiveness and stability storage monitoring.',
        findings: [
          { id: 'F-102', severity: 'Minor', category: 'Warehouse Controls', summary: 'Backup humidity alarm acknowledgment trail lacked automated escalation summary.', status: 'Closed', evidenceLevel: 'third-party-verified', lastVerified: '2025-09-20' },
          { id: 'F-103', severity: 'Observation', category: 'Training', summary: 'Refresher cadence documentation formatted across two HR trackers.', status: 'Closed', evidenceLevel: 'system-generated', lastVerified: '2025-08-14' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-11-28',
      },
      {
        id: 'INSP-103',
        date: '2024-02-22',
        authority: 'European Distributor Consortium (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Supplier qualification audit for commercial oral API sourcing.',
        findings: [],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-06-01',
      },
    ],
    capas: makeCapas('DSL', [
      { opened: '2024-03-04', days: 24, eff: 'Effective', cat: 'Documentation', summary: 'Consolidated SOP indexing log into QMS summary register.', ev: 'system-generated', verified: '2026-11-15' },
      { opened: '2024-08-12', days: 31, eff: 'Effective', cat: 'Equipment PM', summary: 'Tightened preventive maintenance reminder windows for warehouse HVAC probes.', ev: 'system-generated', verified: '2026-11-15' },
      { opened: '2025-05-20', days: 28, eff: 'Effective', cat: 'Warehouse Controls', summary: 'Added secondary alert escalation for ambient excursion warnings.', ev: 'third-party-verified', verified: '2026-12-01' },
      { opened: '2025-11-03', days: 21, eff: 'Effective', cat: 'Training', summary: 'Unified refresher training completion tracking across site shifts.', ev: 'system-generated', verified: '2026-12-01' },
      { opened: '2026-03-14', days: 29, eff: 'Effective', cat: 'Change Control', summary: 'Streamlined quarterly supplier CoA metadata verification reviews.', ev: 'third-party-verified', verified: '2026-12-10' },
      { opened: '2026-08-05', days: 19, eff: 'Effective', cat: 'Documentation', summary: 'Automated archival verification summary quarterly sign-off.', ev: 'system-generated', verified: '2026-12-18' },
    ]),
    monthlyTrend: buildMonthlyTrend(101, 4, -1, 0.5, 42, ['third-party-verified', 'system-generated', 'system-generated'], {}, '2026-12-18'),
    quarterlyOps: buildQuarterlyOps(101, 8.5, -1.2, 96.4, 1.5, 'system-generated', '2026-12-19'),
    capabilities: {
      dosageOrFormSummary: 'Commercial non-sterile small-molecule APIs and registered intermediates.',
      therapeuticAreas: ['Cardiovascular', 'Diabetes / Metabolic', 'CNS'],
      estimatedAnnualCapacityNote: 'High-volume multi-block API complex (synthetic summary ~680 MT/yr equivalent).',
      packagingFormats: ['HDPE fibre drums (25 kg / 50 kg)', 'Double-liner aluminium canisters'],
      coldChainCapable: false,
      exportMarkets: ['EU', 'United States', 'UK', 'Japan', 'RoW Tenders'],
      workforceRange: '750–900 staff',
      siteEstablishedYear: 2004,
      evidenceLevel: 'third-party-verified',
      lastVerified: '2026-12-10',
    },
  },

  // ===================== 2. API — AHMEDABAD (SLOW CAPA & RECURRING) =====================
  {
    id: 'SUP-IN-02',
    name: 'Sabarmati Fine APIs Ltd.',
    siteLabel: 'GIDC Vatva Plant II',
    city: 'Ahmedabad',
    state: 'Gujarat',
    coordinates: { lat: 23.0225, lng: 72.5714 },
    type: 'API Plant',
    productCategories: ['Anti-Infective APIs', 'Analgesic APIs'],
    profileLastVerified: '2026-12-08',
    approvals: [
      { id: 'A-201', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Valid', validFrom: '2024-04-10', validUntil: '2027-04-30', referenceSummary: 'Recorded as VAI; extended CAPA follow-up noted', evidenceLevel: 'third-party-verified', lastVerified: '2026-11-22' },
      { id: 'A-202', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Valid', validFrom: '2024-08-01', validUntil: '2027-07-31', referenceSummary: 'Conditional renewal pending next periodic review', evidenceLevel: 'third-party-verified', lastVerified: '2026-11-22' },
      { id: 'A-203', type: 'WHO-GMP', authority: 'State FDA Gujarat (Illustrative)', status: 'Valid', validFrom: '2024-10-01', validUntil: '2027-09-30', referenceSummary: 'Export certificate active', evidenceLevel: 'system-generated', lastVerified: '2026-11-18' },
      { id: 'A-204', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-02-01', validUntil: '2028-01-31', referenceSummary: 'Compliance remediation summary submitted', evidenceLevel: 'self-declared', lastVerified: '2026-10-15' },
      { id: 'A-205', type: 'State / CDSCO Licence', authority: 'Gujarat FDCA (Illustrative)', status: 'Valid', validFrom: '2023-06-01', validUntil: '2028-05-31', referenceSummary: 'Active manufacturing licence', evidenceLevel: 'third-party-verified', lastVerified: '2026-11-10' },
      { id: 'A-206', type: 'DMF / CEP (API)', authority: 'EDQM / USDMF (Illustrative)', status: 'Valid', validFrom: '2023-12-01', validUntil: '2027-12-01', referenceSummary: '4 active dossier references', evidenceLevel: 'system-generated', lastVerified: '2026-11-28' },
    ],
    inspections: [
      {
        id: 'INSP-201',
        date: '2026-04-14',
        authority: 'Regional Regulatory Inspectorate (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Focus on recurring CAPA closure delays and deviation trending.',
        findings: [
          { id: 'F-201', severity: 'Major', category: 'CAPA Timeliness', summary: 'Multiple overdue effectiveness checks flagged beyond 60-day site target.', status: 'Closed', evidenceLevel: 'third-party-verified', lastVerified: '2026-10-30' },
          { id: 'F-202', severity: 'Minor', category: 'Preventive Maintenance', summary: 'Repeat utility gauge calibration drift noted in two consecutive years.', status: 'CAPA In Progress', targetCloseDate: '2027-02-15', evidenceLevel: 'system-generated', lastVerified: '2026-12-05' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-05',
      },
      {
        id: 'INSP-202',
        date: '2025-01-20',
        authority: 'UK Importer Qualification Team (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Annual supplier review of deviation recurrence and change-control backlog.',
        findings: [
          { id: 'F-203', severity: 'Minor', category: 'Deviation Trending', summary: 'Quarterly recurrence summary lacked cross-product grouping.', status: 'Closed', evidenceLevel: 'self-declared', lastVerified: '2025-07-02' },
        ],
        evidenceLevel: 'self-declared',
        lastVerified: '2026-01-12',
      },
      {
        id: 'INSP-203',
        date: '2024-04-02',
        authority: 'USFDA Surveillance (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Routine site inspection covering QMS summary metrics.',
        findings: [
          { id: 'F-204', severity: 'Minor', category: 'Training', summary: 'Recurring documentation omissions across night-shift sign-offs.', status: 'Closed', evidenceLevel: 'third-party-verified', lastVerified: '2024-11-18' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2025-05-01',
      },
    ],
    capas: makeCapas('SFA', [
      { opened: '2024-04-20', days: 88, recurrent: true, eff: 'Partially Effective', cat: 'Documentation', summary: 'Repeat logbook review backlogs across night-shift teams.', ev: 'system-generated', verified: '2026-10-12' },
      { opened: '2024-09-10', days: 94, recurrent: true, eff: 'Partially Effective', cat: 'Equipment PM', summary: 'Recurring utility sensor calibration drift unresolved after first fix.', ev: 'self-declared', verified: '2026-10-18' },
      { opened: '2025-02-11', days: 76, eff: 'Effective', cat: 'Deviation Trending', summary: 'Added monthly recurrence review summary to management review deck.', ev: 'system-generated', verified: '2026-11-01' },
      { opened: '2025-08-03', days: 105, recurrent: true, eff: 'Partially Effective', cat: 'Warehouse Controls', summary: 'Repeat staging-bay temperature excursions during summer peak.', ev: 'system-generated', verified: '2026-11-20' },
      { opened: '2026-04-25', days: 82, eff: 'Pending', cat: 'CAPA Timeliness', summary: 'Escalated overdue effectiveness reviews to site QA head.', ev: 'third-party-verified', verified: '2026-12-02' },
      { opened: '2026-09-18', days: 100, isOpen: true, recurrent: true, eff: 'Pending', cat: 'Equipment PM', summary: 'Open redesign of calibration reminder escalation workflow.', ev: 'system-generated', verified: '2026-12-08' },
    ]),
    monthlyTrend: buildMonthlyTrend(202, 12, 4, 2.2, 36, ['system-generated', 'self-declared', 'system-generated'], { 14: { dev: 6, oos: 2 }, 27: { dev: 7, oos: 3 }, 33: { dev: 5 } }, '2026-12-08'),
    quarterlyOps: buildQuarterlyOps(202, 18.2, 3.1, 86.5, -2.8, 'system-generated', '2026-12-08'),
    capabilities: {
      dosageOrFormSummary: 'Mature anti-infective and analgesic bulk APIs for global generics.',
      therapeuticAreas: ['Anti-Infectives', 'Pain / Analgesics'],
      estimatedAnnualCapacityNote: 'Medium-large batch plant (synthetic summary ~410 MT/yr equivalent).',
      packagingFormats: ['HDPE drums (25 kg)', 'Fibre drums with nitrogen-flushed liner'],
      coldChainCapable: false,
      exportMarkets: ['EU', 'LATAM', 'Africa Tenders', 'MENA'],
      workforceRange: '480–560 staff',
      siteEstablishedYear: 2001,
      evidenceLevel: 'self-declared',
      lastVerified: '2026-10-15',
    },
  },

  // ===================== 3. API — VAPI (EXPIRED EU GMP + OPEN MAJOR) =====================
  {
    id: 'SUP-IN-03',
    name: 'Vapi ChemActive Unit II',
    siteLabel: 'GIDC Phase III Chemical Zone',
    city: 'Vapi',
    state: 'Gujarat',
    coordinates: { lat: 20.3893, lng: 72.9106 },
    type: 'API Plant',
    productCategories: ['Gastrointestinal APIs', 'Specialty Intermediates'],
    profileLastVerified: '2026-12-14',
    approvals: [
      { id: 'A-301', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Valid', validFrom: '2024-01-10', validUntil: '2027-06-30', referenceSummary: 'Site active; awaiting follow-up closure check', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-04' },
      { id: 'A-302', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Expired', validFrom: '2023-10-01', validUntil: '2026-10-15', referenceSummary: 'Recently expired pending re-inspection after major finding', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-14' },
      { id: 'A-303', type: 'WHO-GMP', authority: 'CDSCO / State DCA (Illustrative)', status: 'Valid', validFrom: '2024-07-01', validUntil: '2027-03-10', referenceSummary: 'Renewal window opens within 90 days', evidenceLevel: 'system-generated', lastVerified: '2026-12-01' },
      { id: 'A-304', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-04-01', validUntil: '2028-03-31', referenceSummary: 'Upgraded utilities reported compliant', evidenceLevel: 'self-declared', lastVerified: '2026-11-01' },
      { id: 'A-305', type: 'State / CDSCO Licence', authority: 'Gujarat FDCA (Illustrative)', status: 'Valid', validFrom: '2022-09-01', validUntil: '2027-08-31', referenceSummary: 'Domestic licence valid', evidenceLevel: 'third-party-verified', lastVerified: '2026-11-18' },
      { id: 'A-306', type: 'DMF / CEP (API)', authority: 'EDQM / USDMF (Illustrative)', status: 'Valid', validFrom: '2023-05-01', validUntil: '2027-05-01', referenceSummary: '3 active filings; 1 CEP paused awaiting EU GMP renewal', evidenceLevel: 'system-generated', lastVerified: '2026-12-10' },
    ],
    inspections: [
      {
        id: 'INSP-301',
        date: '2026-08-29',
        authority: 'EU Member State Inspectorate (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'OAI / Major Gaps',
        scopeSummary: 'Shared-equipment cleaning status metadata and quality unit independence review.',
        findings: [
          { id: 'F-301', severity: 'Major', category: 'Cleaning Validation Oversight', summary: 'Shared multi-product line cleaning verification summary lacked full worst-case justification.', status: 'CAPA In Progress', targetCloseDate: '2027-01-31', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-14' },
          { id: 'F-302', severity: 'Minor', category: 'Record Archival', summary: 'Periodic vendor qualification scorecards missing updated expiry references.', status: 'Open', targetCloseDate: '2027-02-20', evidenceLevel: 'system-generated', lastVerified: '2026-12-12' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-14',
      },
      {
        id: 'INSP-302',
        date: '2025-03-11',
        authority: 'Middle East Regulatory Authority (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Export qualification review for gastrointestinal API supply.',
        findings: [
          { id: 'F-303', severity: 'Minor', category: 'Packaging Labelling', summary: 'Drum pallet label inspection summary signed post-dispatch on 2 lots.', status: 'Closed', evidenceLevel: 'system-generated', lastVerified: '2025-08-19' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2025-11-10',
      },
      {
        id: 'INSP-303',
        date: '2024-01-08',
        authority: 'Regional Distributor Audit (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Baseline sourcing audit prior to EU renewal cycle.',
        findings: [],
        evidenceLevel: 'self-declared',
        lastVerified: '2024-12-01',
      },
    ],
    capas: makeCapas('VCA', [
      { opened: '2024-05-12', days: 42, eff: 'Effective', cat: 'Documentation', summary: 'Refreshed supplier qualification tracking register.', ev: 'system-generated', verified: '2026-06-01' },
      { opened: '2025-03-22', days: 58, eff: 'Effective', cat: 'Packaging Labelling', summary: 'Introduced pre-dispatch drum label sign-off checkpoint.', ev: 'system-generated', verified: '2026-08-01' },
      { opened: '2026-02-14', days: 64, eff: 'Partially Effective', cat: 'Utilities', summary: 'Updated ambient monitoring thresholds in intermediate staging zone.', ev: 'self-declared', verified: '2026-11-15' },
      { opened: '2026-09-05', days: 113, isOpen: true, eff: 'Pending', cat: 'Cleaning Validation Oversight', summary: 'Re-executing independent cleaning status review prior to EU re-audit.', ev: 'third-party-verified', verified: '2026-12-14' },
      { opened: '2026-09-12', days: 106, isOpen: true, eff: 'Pending', cat: 'Record Archival', summary: 'Updating vendor certificate renewal tracking summary.', ev: 'self-declared', verified: '2026-12-12' },
    ]),
    monthlyTrend: buildMonthlyTrend(303, 9, 2.5, 1.8, 28, ['third-party-verified', 'self-declared', 'system-generated'], { 30: { dev: 6, oos: 2 }, 31: { dev: 5 } }, '2026-12-14'),
    quarterlyOps: buildQuarterlyOps(303, 15.6, 2.8, 89.2, -3.5, 'self-declared', '2026-12-12'),
    capabilities: {
      dosageOrFormSummary: 'Non-sterile GI bulk APIs and fine chemical intermediates.',
      therapeuticAreas: ['Gastroenterology', 'Respiratory'],
      estimatedAnnualCapacityNote: 'Mid-scale multi-purpose plant (synthetic summary ~260 MT/yr equivalent).',
      packagingFormats: ['HDPE drums (25 kg / 50 kg)', 'Steel drums with poly liners'],
      coldChainCapable: false,
      exportMarkets: ['MENA', 'LATAM', 'CIS (EU supply paused pending renewal)'],
      workforceRange: '320–380 staff',
      siteEstablishedYear: 2006,
      evidenceLevel: 'self-declared',
      lastVerified: '2026-11-01',
    },
  },

  // ===================== 4. API — BENGALURU (STRONG, EXPIRING <90D) =====================
  {
    id: 'SUP-IN-04',
    name: 'Nandi BioChem Synthesis',
    siteLabel: 'Peenya Industrial Estate Block 4',
    city: 'Bengaluru',
    state: 'Karnataka',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    type: 'API Plant',
    productCategories: ['Oncology Intermediates (HPAPI)', 'CNS APIs'],
    profileLastVerified: '2026-12-22',
    approvals: [
      { id: 'A-401', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Valid', validFrom: '2025-01-10', validUntil: '2028-01-09', referenceSummary: 'Recorded as NAI after latest surveillance audit', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-22' },
      { id: 'A-402', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Expiring Soon', validFrom: '2024-02-15', validUntil: '2027-02-18', referenceSummary: 'Routine renewal audit scheduled within 60 days', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-20' },
      { id: 'A-403', type: 'WHO-GMP', authority: 'Karnataka DCA (Illustrative)', status: 'Valid', validFrom: '2024-09-01', validUntil: '2027-08-31', referenceSummary: 'Current export compliance status', evidenceLevel: 'system-generated', lastVerified: '2026-12-05' },
      { id: 'A-404', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-03-01', validUntil: '2028-02-28', referenceSummary: 'High-containment upgrades independently reviewed', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-10' },
      { id: 'A-405', type: 'State / CDSCO Licence', authority: 'Karnataka DCA (Illustrative)', status: 'Valid', validFrom: '2024-01-01', validUntil: '2028-12-31', referenceSummary: 'Active manufacturing licence', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-01' },
      { id: 'A-406', type: 'DMF / CEP (API)', authority: 'EDQM / USDMF (Illustrative)', status: 'Valid', validFrom: '2024-05-01', validUntil: '2028-04-30', referenceSummary: '5 active filings with annual update current', evidenceLevel: 'system-generated', lastVerified: '2026-12-18' },
    ],
    inspections: [
      {
        id: 'INSP-401',
        date: '2026-09-10',
        authority: 'USFDA Surveillance (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Containment governance summary, data integrity controls, and QA release oversight.',
        findings: [],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-22',
      },
      {
        id: 'INSP-402',
        date: '2025-04-28',
        authority: 'Swiss Partner Quality Team (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Annual HPAPI supplier qualification review.',
        findings: [
          { id: 'F-401', severity: 'Observation', category: 'Visual Management', summary: 'Suggested unified QR label standard for secondary outer shippers.', status: 'Closed', evidenceLevel: 'system-generated', lastVerified: '2025-07-10' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-05-02',
      },
      {
        id: 'INSP-403',
        date: '2024-02-12',
        authority: 'EU Member State Inspectorate (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Full EU GMP certificate issuance inspection.',
        findings: [],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2025-02-14',
      },
    ],
    capas: makeCapas('NBS', [
      { opened: '2024-06-01', days: 22, eff: 'Effective', cat: 'Documentation', summary: 'Harmonized retention summary register across archive rooms.', ev: 'system-generated', verified: '2026-11-10' },
      { opened: '2025-01-14', days: 26, eff: 'Effective', cat: 'Training', summary: 'Digitized annual EHS refresher sign-off summary.', ev: 'system-generated', verified: '2026-11-22' },
      { opened: '2025-06-05', days: 18, eff: 'Effective', cat: 'Visual Management', summary: 'Standardized outer carton QR labelling format.', ev: 'third-party-verified', verified: '2026-12-01' },
      { opened: '2026-01-19', days: 25, eff: 'Effective', cat: 'Vendor Control', summary: 'Shortened secondary supplier renewal reminder window to 120 days.', ev: 'third-party-verified', verified: '2026-12-15' },
      { opened: '2026-07-22', days: 20, eff: 'Effective', cat: 'Equipment PM', summary: 'Preventive filter inspection summary moved to monthly cadence.', ev: 'system-generated', verified: '2026-12-20' },
    ]),
    monthlyTrend: buildMonthlyTrend(404, 3, -0.5, 0.4, 24, ['third-party-verified', 'third-party-verified', 'system-generated'], {}, '2026-12-22'),
    quarterlyOps: buildQuarterlyOps(404, 9.2, -1.0, 97.1, 1.2, 'third-party-verified', '2026-12-21'),
    capabilities: {
      dosageOrFormSummary: 'Contained specialty APIs and low-volume potent intermediates (summary only).',
      therapeuticAreas: ['Oncology', 'CNS / Neurology'],
      estimatedAnnualCapacityNote: 'Boutique high-containment complex (synthetic summary ~45 MT/yr equivalent).',
      packagingFormats: ['Double-bagged stainless canisters', 'Tamper-evident HDPE drums'],
      coldChainCapable: true,
      exportMarkets: ['EU', 'United States', 'Switzerland', 'Japan'],
      workforceRange: '280–340 staff',
      siteEstablishedYear: 2011,
      evidenceLevel: 'third-party-verified',
      lastVerified: '2026-12-20',
    },
  },

  // ===================== 5. API — PUNE (SCHEDULE M GAP) =====================
  {
    id: 'SUP-IN-05',
    name: 'Sahyadri Active Molecules',
    siteLabel: 'Chakan MIDC Phase II',
    city: 'Pune',
    state: 'Maharashtra',
    coordinates: { lat: 18.5204, lng: 73.8567 },
    type: 'API Plant',
    productCategories: ['Dermatology APIs', 'Anti-Histamine APIs'],
    profileLastVerified: '2026-11-29',
    approvals: [
      { id: 'A-501', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Not Applicable', validFrom: '2024-01-01', validUntil: '2024-01-01', referenceSummary: 'Not currently supplying US market', evidenceLevel: 'self-declared', lastVerified: '2026-11-01' },
      { id: 'A-502', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Not Applicable', validFrom: '2024-01-01', validUntil: '2024-01-01', referenceSummary: 'Planned filing targeted post-Schedule M upgrade', evidenceLevel: 'self-declared', lastVerified: '2026-11-01' },
      { id: 'A-503', type: 'WHO-GMP', authority: 'Maharashtra FDA (Illustrative)', status: 'Valid', validFrom: '2024-05-01', validUntil: '2027-04-30', referenceSummary: 'Export certificate active for RoW markets', evidenceLevel: 'third-party-verified', lastVerified: '2026-11-18' },
      { id: 'A-504', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Gap Identified', validFrom: '2025-01-01', validUntil: '2026-12-31', referenceSummary: 'QMS digitization & HVAC re-qualification upgrade in progress', evidenceLevel: 'third-party-verified', lastVerified: '2026-11-29' },
      { id: 'A-505', type: 'State / CDSCO Licence', authority: 'Maharashtra FDA (Illustrative)', status: 'Valid', validFrom: '2023-08-01', validUntil: '2028-07-31', referenceSummary: 'Domestic manufacturing licence valid', evidenceLevel: 'system-generated', lastVerified: '2026-11-15' },
      { id: 'A-506', type: 'DMF / CEP (API)', authority: 'Regional Dossiers (Illustrative)', status: 'Valid', validFrom: '2024-01-01', validUntil: '2027-12-31', referenceSummary: '2 non-US/EU regional master files active', evidenceLevel: 'self-declared', lastVerified: '2026-10-20' },
    ],
    inspections: [
      {
        id: 'INSP-501',
        date: '2026-06-11',
        authority: 'State Licensing Authority (Illustrative)',
        inspectionType: 'State Licensing',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Revised Schedule M readiness gap assessment.',
        findings: [
          { id: 'F-501', severity: 'Major', category: 'Revised Schedule M', summary: 'QMS electronic review trail and HVAC monitoring upgrades incomplete against revised timeline.', status: 'CAPA In Progress', targetCloseDate: '2027-03-31', evidenceLevel: 'third-party-verified', lastVerified: '2026-11-29' },
          { id: 'F-502', severity: 'Minor', category: 'Documentation', summary: 'Supplier self-declaration templates missing latest verification date field.', status: 'Closed', evidenceLevel: 'self-declared', lastVerified: '2026-09-12' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-11-29',
      },
      {
        id: 'INSP-502',
        date: '2025-02-05',
        authority: 'Domestic Distributor Audit (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Baseline compliance overview for regional tenders.',
        findings: [
          { id: 'F-503', severity: 'Observation', category: 'Warehouse Controls', summary: 'Manual logbooks still used for ambient dock checks.', status: 'Open', targetCloseDate: '2027-03-01', evidenceLevel: 'self-declared', lastVerified: '2026-10-10' },
        ],
        evidenceLevel: 'self-declared',
        lastVerified: '2026-02-08',
      },
    ],
    capas: makeCapas('SAM', [
      { opened: '2024-07-02', days: 52, eff: 'Effective', cat: 'Documentation', summary: 'Updated paper archive indexing procedure.', ev: 'self-declared', verified: '2026-07-10' },
      { opened: '2025-03-10', days: 48, eff: 'Effective', cat: 'Training', summary: 'Added revised Schedule M awareness modules.', ev: 'self-declared', verified: '2026-09-01' },
      { opened: '2026-06-20', days: 190, isOpen: true, eff: 'Pending', cat: 'Revised Schedule M', summary: 'Phased HVAC monitoring and digital QMS rollout.', ev: 'third-party-verified', verified: '2026-11-29' },
      { opened: '2026-08-14', days: 61, eff: 'Pending', cat: 'Documentation', summary: 'Revised vendor declaration forms with date stamps.', ev: 'self-declared', verified: '2026-11-18' },
    ]),
    monthlyTrend: buildMonthlyTrend(505, 8, 0.5, 1.3, 22, ['self-declared', 'self-declared', 'system-generated'], {}, '2026-11-29'),
    quarterlyOps: buildQuarterlyOps(505, 13.8, 0.4, 90.8, -0.6, 'self-declared', '2026-11-29'),
    capabilities: {
      dosageOrFormSummary: 'Specialty topical & oral anti-histamine APIs for domestic and RoW buyers.',
      therapeuticAreas: ['Dermatology', 'Allergy / Respiratory'],
      estimatedAnnualCapacityNote: 'Small-to-mid batch facility (synthetic summary ~140 MT/yr equivalent).',
      packagingFormats: ['HDPE drums (25 kg)', 'Corrugated secondary shippers'],
      coldChainCapable: false,
      exportMarkets: ['Domestic India', 'Southeast Asia', 'Africa Tenders'],
      workforceRange: '180–230 staff',
      siteEstablishedYear: 2013,
      evidenceLevel: 'self-declared',
      lastVerified: '2026-10-20',
    },
  },

  // ===================== 6. FORMULATION — BADDI (EXPIRED WHO-GMP + SLOW CAPA) =====================
  {
    id: 'SUP-IN-06',
    name: 'Shivalik Oral Solids Ltd.',
    siteLabel: 'Baddi Pharma Park Plot 19',
    city: 'Baddi',
    state: 'Himachal Pradesh',
    coordinates: { lat: 30.9578, lng: 76.7914 },
    type: 'Formulation Plant',
    productCategories: ['Oral Solids (Tablets)', 'Oral Solids (Capsules)'],
    profileLastVerified: '2026-12-11',
    approvals: [
      { id: 'A-601', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Not Applicable', validFrom: '2024-01-01', validUntil: '2024-01-01', referenceSummary: 'Not targeting US market', evidenceLevel: 'self-declared', lastVerified: '2026-11-01' },
      { id: 'A-602', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Not Applicable', validFrom: '2024-01-01', validUntil: '2024-01-01', referenceSummary: 'Focused on emerging markets & domestic tenders', evidenceLevel: 'self-declared', lastVerified: '2026-11-01' },
      { id: 'A-603', type: 'WHO-GMP', authority: 'State Drug Controller HP (Illustrative)', status: 'Expired', validFrom: '2023-11-01', validUntil: '2026-11-05', referenceSummary: 'Recently expired — renewal audit awaiting CAPA evidence closure', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-11' },
      { id: 'A-604', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-05-01', validUntil: '2028-04-30', referenceSummary: 'Primary site upgrades completed', evidenceLevel: 'system-generated', lastVerified: '2026-11-15' },
      { id: 'A-605', type: 'State / CDSCO Licence', authority: 'HP State Drug Control (Illustrative)', status: 'Valid', validFrom: '2023-01-01', validUntil: '2027-12-31', referenceSummary: 'Commercial oral dosage licence valid', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-01' },
    ],
    inspections: [
      {
        id: 'INSP-601',
        date: '2026-09-22',
        authority: 'Export Tender Quality Audit (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'OAI / Major Gaps',
        scopeSummary: 'Recurring packaging deviations and slow CAPA closure rates.',
        findings: [
          { id: 'F-601', severity: 'Minor', category: 'Packaging Controls', summary: 'Repeat carton serialization reconciliation variances flagged in 2025 and 2026.', status: 'CAPA In Progress', targetCloseDate: '2027-02-28', evidenceLevel: 'system-generated', lastVerified: '2026-12-11' },
          { id: 'F-602', severity: 'Minor', category: 'CAPA Timeliness', summary: 'Median CAPA closure exceeded internal 45-day threshold across past 18 months.', status: 'Open', targetCloseDate: '2027-01-31', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-11' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-11',
      },
      {
        id: 'INSP-602',
        date: '2025-06-15',
        authority: 'State Drug Controller HP (Illustrative)',
        inspectionType: 'State Licensing',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Routine Schedule M compliance follow-up.',
        findings: [
          { id: 'F-603', severity: 'Minor', category: 'Warehouse Controls', summary: 'Finished-goods staging area humidity logging gaps during monsoon peak.', status: 'Closed', evidenceLevel: 'system-generated', lastVerified: '2026-01-12' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-02-01',
      },
    ],
    capas: makeCapas('SOS', [
      { opened: '2024-03-18', days: 79, recurrent: true, eff: 'Partially Effective', cat: 'Packaging Controls', summary: 'Recurring blister carton reconciliation discrepancies.', ev: 'system-generated', verified: '2026-09-01' },
      { opened: '2024-10-02', days: 92, eff: 'Effective', cat: 'Warehouse Controls', summary: 'Extended dehumidifier maintenance interval across Block B.', ev: 'self-declared', verified: '2026-09-15' },
      { opened: '2025-07-01', days: 84, recurrent: true, eff: 'Partially Effective', cat: 'Equipment PM', summary: 'Repeat tablet-press dust-extraction filter alert delays.', ev: 'system-generated', verified: '2026-11-10' },
      { opened: '2026-01-15', days: 98, eff: 'Partially Effective', cat: 'Documentation', summary: 'Overdue quarterly stability summary reviews.', ev: 'self-declared', verified: '2026-11-28' },
      { opened: '2026-09-30', days: 88, isOpen: true, recurrent: true, eff: 'Pending', cat: 'Packaging Controls', summary: 'Line clearance checklist redesign and supervisor sign-off.', ev: 'third-party-verified', verified: '2026-12-11' },
    ]),
    monthlyTrend: buildMonthlyTrend(606, 13, 3.2, 2.5, 58, ['self-declared', 'system-generated', 'system-generated'], { 18: { dev: 6, oos: 2 }, 32: { dev: 8, oos: 3 } }, '2026-12-11'),
    quarterlyOps: buildQuarterlyOps(606, 16.5, 2.2, 85.4, -2.5, 'system-generated', '2026-12-11'),
    capabilities: {
      dosageOrFormSummary: 'High-volume coated tablets and hard gelatin capsules for tender supply.',
      therapeuticAreas: ['Cardiovascular', 'Anti-Infectives', 'Pain / Analgesics'],
      estimatedAnnualCapacityNote: 'Large oral solid plant (synthetic summary ~2.4B units/yr equivalent).',
      packagingFormats: ['Alu-Alu & PVC/PVDC blisters', 'Bulk HDPE bottles'],
      coldChainCapable: false,
      exportMarkets: ['Domestic India', 'Africa Tenders', 'Southeast Asia'],
      workforceRange: '600–720 staff',
      siteEstablishedYear: 2005,
      evidenceLevel: 'self-declared',
      lastVerified: '2026-11-15',
    },
  },

  // ===================== 7. FORMULATION — HYDERABAD (INJECTABLES, STRONG) =====================
  {
    id: 'SUP-IN-07',
    name: 'Godavari Sterile Formulations',
    siteLabel: 'Genome Valley Sterile Block',
    city: 'Hyderabad',
    state: 'Telangana',
    coordinates: { lat: 17.551, lng: 78.579 },
    type: 'Formulation Plant',
    productCategories: ['Sterile Injectables (Vials)', 'Lyophilized Products'],
    profileLastVerified: '2026-12-23',
    approvals: [
      { id: 'A-701', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Valid', validFrom: '2025-03-01', validUntil: '2028-02-29', referenceSummary: 'NAI recorded across sterile injectable lines', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-23' },
      { id: 'A-702', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Valid', validFrom: '2024-11-01', validUntil: '2027-10-31', referenceSummary: 'Aseptic vial filling certificate active', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-20' },
      { id: 'A-703', type: 'WHO-GMP', authority: 'CDSCO / State DCA (Illustrative)', status: 'Valid', validFrom: '2024-06-01', validUntil: '2027-05-31', referenceSummary: 'WHO-GMP sterile export compliance current', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-10' },
      { id: 'A-704', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-01-10', validUntil: '2028-01-09', referenceSummary: 'Full sterile annex alignment verified', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-12' },
      { id: 'A-705', type: 'State / CDSCO Licence', authority: 'Telangana DCA (Illustrative)', status: 'Valid', validFrom: '2024-02-01', validUntil: '2029-01-31', referenceSummary: 'Active injectable dosage licence', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-01' },
    ],
    inspections: [
      {
        id: 'INSP-701',
        date: '2026-08-14',
        authority: 'EU Member State Inspectorate (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Sterile quality governance summary and environmental monitoring trend oversight.',
        findings: [],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-20',
      },
      {
        id: 'INSP-702',
        date: '2025-02-18',
        authority: 'USFDA Surveillance (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Full compliance check on aseptic governance and cold-chain release metadata.',
        findings: [
          { id: 'F-701', severity: 'Observation', category: 'Labeling', summary: 'Outer shipper serialization font contrast recommendation.', status: 'Closed', evidenceLevel: 'third-party-verified', lastVerified: '2025-05-10' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-03-01',
      },
      {
        id: 'INSP-703',
        date: '2024-04-11',
        authority: 'Nordic Hospital Tender Group (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Hospital tender supplier qualification review.',
        findings: [],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2025-04-15',
      },
    ],
    capas: makeCapas('GSF', [
      { opened: '2024-05-05', days: 19, eff: 'Effective', cat: 'Documentation', summary: 'Refreshed periodic audit summary archive format.', ev: 'system-generated', verified: '2026-11-20' },
      { opened: '2025-02-26', days: 22, eff: 'Effective', cat: 'Labeling', summary: 'Upgraded thermal ribbon grade on outer shipper printer.', ev: 'third-party-verified', verified: '2026-12-01' },
      { opened: '2025-09-10', days: 27, eff: 'Effective', cat: 'Cold Chain', summary: 'Added redundant dock temperature logger check summary.', ev: 'system-generated', verified: '2026-12-10' },
      { opened: '2026-04-02', days: 16, eff: 'Effective', cat: 'Training', summary: 'Streamlined annual aseptic refresher tracker.', ev: 'third-party-verified', verified: '2026-12-15' },
      { opened: '2026-09-20', days: 24, eff: 'Effective', cat: 'Vendor Control', summary: 'Added automated 90-day stopper supplier cert alerts.', ev: 'system-generated', verified: '2026-12-22' },
    ]),
    monthlyTrend: buildMonthlyTrend(707, 3, -0.8, 0.3, 38, ['third-party-verified', 'third-party-verified', 'system-generated'], {}, '2026-12-23'),
    quarterlyOps: buildQuarterlyOps(707, 10.4, -1.5, 97.4, 1.0, 'third-party-verified', '2026-12-22'),
    capabilities: {
      dosageOrFormSummary: 'Aseptic liquid and lyophilized vial injectables for hospital & export markets.',
      therapeuticAreas: ['Oncology', 'Critical Care / Anti-Infectives'],
      estimatedAnnualCapacityNote: 'High-speed sterile filling lines (synthetic summary ~62M vials/yr equivalent).',
      packagingFormats: ['Glass vials (2 mL – 50 mL)', 'Lyophilized trays', 'Insulated cold-chain shippers'],
      coldChainCapable: true,
      exportMarkets: ['EU', 'United States', 'UK', 'Australia', 'Nordics'],
      workforceRange: '820–950 staff',
      siteEstablishedYear: 2010,
      evidenceLevel: 'third-party-verified',
      lastVerified: '2026-12-18',
    },
  },

  // ===================== 8. FORMULATION — AHMEDABAD (OPEN MAJOR FINDING) =====================
  {
    id: 'SUP-IN-08',
    name: 'Girnar Tablet Works',
    siteLabel: 'Changodar Manufacturing Campus',
    city: 'Ahmedabad',
    state: 'Gujarat',
    coordinates: { lat: 22.922, lng: 72.44 },
    type: 'Formulation Plant',
    productCategories: ['Oral Solids (Tablets)', 'Cardiovascular Formulations'],
    profileLastVerified: '2026-12-16',
    approvals: [
      { id: 'A-801', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Valid', validFrom: '2024-03-01', validUntil: '2027-07-31', referenceSummary: 'Current status active; open remediation tracked from customer audit', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-16' },
      { id: 'A-802', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Valid', validFrom: '2024-06-01', validUntil: '2027-05-31', referenceSummary: 'Valid oral solid tablet approval', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-10' },
      { id: 'A-803', type: 'WHO-GMP', authority: 'State FDA Gujarat (Illustrative)', status: 'Valid', validFrom: '2024-08-01', validUntil: '2027-07-31', referenceSummary: 'Export certificate active', evidenceLevel: 'system-generated', lastVerified: '2026-11-28' },
      { id: 'A-804', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-02-01', validUntil: '2028-01-31', referenceSummary: 'Full transition confirmed', evidenceLevel: 'system-generated', lastVerified: '2026-11-20' },
      { id: 'A-805', type: 'State / CDSCO Licence', authority: 'Gujarat FDCA (Illustrative)', status: 'Valid', validFrom: '2023-04-01', validUntil: '2028-03-31', referenceSummary: 'Active manufacturing licence', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-01' },
    ],
    inspections: [
      {
        id: 'INSP-801',
        date: '2026-10-08',
        authority: 'EU Generic Importer Audit (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'Pending Closure',
        scopeSummary: 'Review of computerized system access logs and investigation thoroughness.',
        findings: [
          { id: 'F-801', severity: 'Major', category: 'Data Integrity Governance', summary: 'Periodic audit-trail review summary missed two secondary QC workstations.', status: 'CAPA In Progress', targetCloseDate: '2027-01-25', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-16' },
          { id: 'F-802', severity: 'Minor', category: 'Investigation Scope', summary: 'Deviation closure summary lacked clear cross-lot impact statement on one event.', status: 'Open', targetCloseDate: '2027-02-10', evidenceLevel: 'system-generated', lastVerified: '2026-12-14' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-16',
      },
      {
        id: 'INSP-802',
        date: '2025-03-19',
        authority: 'USFDA Surveillance (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Oral solid tablet manufacturing & QC governance check.',
        findings: [
          { id: 'F-803', severity: 'Minor', category: 'Calibration Tracking', summary: 'Spreadsheet reminder lag on non-critical warehouse sensors.', status: 'Closed', evidenceLevel: 'system-generated', lastVerified: '2025-08-12' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2025-10-01',
      },
    ],
    capas: makeCapas('GTW', [
      { opened: '2024-06-14', days: 39, eff: 'Effective', cat: 'Documentation', summary: 'Unified batch metadata sign-off templates.', ev: 'system-generated', verified: '2026-08-01' },
      { opened: '2025-04-02', days: 44, eff: 'Effective', cat: 'Calibration Tracking', summary: 'Automated calibration due-date dashboard alert.', ev: 'system-generated', verified: '2026-09-12' },
      { opened: '2026-02-20', days: 51, eff: 'Effective', cat: 'Training', summary: 'Added annual ALCOA+ governance refresher.', ev: 'third-party-verified', verified: '2026-11-18' },
      { opened: '2026-10-18', days: 70, isOpen: true, eff: 'Pending', cat: 'Data Integrity Governance', summary: 'Onboarding secondary workstations into monthly review summary.', ev: 'third-party-verified', verified: '2026-12-16' },
      { opened: '2026-10-25', days: 63, isOpen: true, eff: 'Pending', cat: 'Investigation Scope', summary: 'Adding mandatory cross-lot impact checkbox to QA templates.', ev: 'system-generated', verified: '2026-12-14' },
    ]),
    monthlyTrend: buildMonthlyTrend(808, 7, 1.0, 1.2, 48, ['third-party-verified', 'system-generated', 'system-generated'], { 33: { dev: 4, oos: 1 } }, '2026-12-16'),
    quarterlyOps: buildQuarterlyOps(808, 12.6, 0.8, 92.8, -0.8, 'system-generated', '2026-12-16'),
    capabilities: {
      dosageOrFormSummary: 'Commercial immediate- and extended-release oral tablets.',
      therapeuticAreas: ['Cardiovascular', 'Diabetes / Metabolic'],
      estimatedAnnualCapacityNote: 'High-throughput oral solid facility (synthetic summary ~3.1B tablets/yr equivalent).',
      packagingFormats: ['Blister packs (PVC/Alu, Alu-Alu)', 'HDPE count bottles'],
      coldChainCapable: false,
      exportMarkets: ['EU', 'United States', 'Canada', 'RoW'],
      workforceRange: '680–780 staff',
      siteEstablishedYear: 2007,
      evidenceLevel: 'system-generated',
      lastVerified: '2026-12-10',
    },
  },

  // ===================== 9. FORMULATION — VAPI (EXPIRING LICENCE <90D) =====================
  {
    id: 'SUP-IN-09',
    name: 'Daman-Ganga Pharma Labs',
    siteLabel: 'Sarigam Industrial Park Unit I',
    city: 'Vapi',
    state: 'Gujarat',
    coordinates: { lat: 20.285, lng: 72.851 },
    type: 'Formulation Plant',
    productCategories: ['Oral Solids (Capsules)', 'Gastrointestinal Formulations'],
    profileLastVerified: '2026-12-03',
    approvals: [
      { id: 'A-901', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Not Applicable', validFrom: '2024-01-01', validUntil: '2024-01-01', referenceSummary: 'Focused on EU regional & tender supply', evidenceLevel: 'self-declared', lastVerified: '2026-11-05' },
      { id: 'A-902', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Valid', validFrom: '2024-07-01', validUntil: '2027-06-30', referenceSummary: 'Active oral solid capsule approval', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-02' },
      { id: 'A-903', type: 'WHO-GMP', authority: 'State FDA Gujarat (Illustrative)', status: 'Valid', validFrom: '2024-04-01', validUntil: '2027-03-31', referenceSummary: 'Active export certification', evidenceLevel: 'system-generated', lastVerified: '2026-11-28' },
      { id: 'A-904', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-03-01', validUntil: '2028-02-28', referenceSummary: 'Remediated utilities confirmed', evidenceLevel: 'self-declared', lastVerified: '2026-10-20' },
      { id: 'A-905', type: 'State / CDSCO Licence', authority: 'Gujarat FDCA (Illustrative)', status: 'Expiring Soon', validFrom: '2022-03-01', validUntil: '2027-02-28', referenceSummary: '5-year renewal dossier submitted; inspection pending', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-03' },
    ],
    inspections: [
      {
        id: 'INSP-901',
        date: '2026-05-19',
        authority: 'EU Member State Inspectorate (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Oral capsule packaging and release-cycle timeliness review.',
        findings: [
          { id: 'F-901', severity: 'Minor', category: 'Supplier Oversight', summary: 'Two excipient vendor certificates lacked updated renewal tracking dates.', status: 'Closed', evidenceLevel: 'system-generated', lastVerified: '2026-09-14' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-02',
      },
      {
        id: 'INSP-902',
        date: '2024-09-04',
        authority: 'LATAM Distributor Audit (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Initial vendor onboarding review.',
        findings: [],
        evidenceLevel: 'self-declared',
        lastVerified: '2025-09-10',
      },
    ],
    capas: makeCapas('DGP', [
      { opened: '2024-11-12', days: 38, eff: 'Effective', cat: 'Documentation', summary: 'Refreshed packaging reconciliation summary checklist.', ev: 'self-declared', verified: '2026-07-01' },
      { opened: '2025-04-20', days: 46, eff: 'Effective', cat: 'Warehouse Controls', summary: 'Added monthly desiccant bin check summary.', ev: 'system-generated', verified: '2026-09-05' },
      { opened: '2026-05-29', days: 41, eff: 'Effective', cat: 'Supplier Oversight', summary: 'Migrated excipient cert expiry alerts into automated register.', ev: 'third-party-verified', verified: '2026-11-10' },
      { opened: '2026-10-03', days: 33, eff: 'Pending', cat: 'Licensing', summary: 'Submitted 5-year state licence renewal package ahead of expiry.', ev: 'system-generated', verified: '2026-12-03' },
    ]),
    monthlyTrend: buildMonthlyTrend(909, 6, 0.2, 0.9, 34, ['self-declared', 'system-generated', 'third-party-verified'], {}, '2026-12-03'),
    quarterlyOps: buildQuarterlyOps(909, 11.9, -0.5, 93.4, 0.6, 'system-generated', '2026-12-03'),
    capabilities: {
      dosageOrFormSummary: 'Pellet-filled and powder-filled oral capsules for GI & respiratory segments.',
      therapeuticAreas: ['Gastroenterology', 'Respiratory'],
      estimatedAnnualCapacityNote: 'Mid-volume capsule facility (synthetic summary ~1.2B capsules/yr equivalent).',
      packagingFormats: ['Alu-Alu blisters', 'Desiccant HDPE canisters'],
      coldChainCapable: false,
      exportMarkets: ['EU', 'LATAM', 'MENA'],
      workforceRange: '340–420 staff',
      siteEstablishedYear: 2009,
      evidenceLevel: 'system-generated',
      lastVerified: '2026-11-28',
    },
  },

  // ===================== 10. FORMULATION — PUNE (STRONG) =====================
  {
    id: 'SUP-IN-10',
    name: 'Kalyani Dosage Systems',
    siteLabel: 'Hinjewadi Life Sciences Annex',
    city: 'Pune',
    state: 'Maharashtra',
    coordinates: { lat: 18.591, lng: 73.738 },
    type: 'Formulation Plant',
    productCategories: ['Oral Solids (Tablets)', 'Sterile Injectables (PFS)'],
    profileLastVerified: '2026-12-21',
    approvals: [
      { id: 'A-1001', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Valid', validFrom: '2024-10-01', validUntil: '2027-09-30', referenceSummary: 'NAI outcome on latest oral & PFS review', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-21' },
      { id: 'A-1002', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Valid', validFrom: '2025-02-01', validUntil: '2028-01-31', referenceSummary: 'Valid multi-dosage certificate', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-19' },
      { id: 'A-1003', type: 'WHO-GMP', authority: 'Maharashtra FDA (Illustrative)', status: 'Valid', validFrom: '2024-06-15', validUntil: '2027-06-14', referenceSummary: 'Active export certificate', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-08' },
      { id: 'A-1004', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-01-01', validUntil: '2028-12-31', referenceSummary: 'Digital QMS & facility validation certified', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-10' },
      { id: 'A-1005', type: 'State / CDSCO Licence', authority: 'Maharashtra FDA (Illustrative)', status: 'Valid', validFrom: '2023-12-01', validUntil: '2028-11-30', referenceSummary: 'Active formulation & injectable licence', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-05' },
    ],
    inspections: [
      {
        id: 'INSP-1001',
        date: '2026-06-30',
        authority: 'Global Tender Consortium (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Supply reliability, CAPA speed, and QMS governance summary.',
        findings: [],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-19',
      },
      {
        id: 'INSP-1002',
        date: '2024-10-12',
        authority: 'USFDA Surveillance (Illustrative)',
        inspectionType: 'Regulatory',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Oral solid tablets and pre-filled syringe packaging review.',
        findings: [
          { id: 'F-1001', severity: 'Observation', category: 'Documentation', summary: 'Minor alignment suggestion for quarterly executive review charts.', status: 'Closed', evidenceLevel: 'system-generated', lastVerified: '2024-12-20' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2025-11-01',
      },
    ],
    capas: makeCapas('KDS', [
      { opened: '2024-10-20', days: 20, eff: 'Effective', cat: 'Documentation', summary: 'Standardized executive KPI review summary layout.', ev: 'system-generated', verified: '2026-10-01' },
      { opened: '2025-03-14', days: 23, eff: 'Effective', cat: 'Packaging Controls', summary: 'Updated carton barcode readability verification frequency.', ev: 'third-party-verified', verified: '2026-11-12' },
      { opened: '2025-09-02', days: 18, eff: 'Effective', cat: 'Cold Chain', summary: 'Added backup sensor calibration alert rule.', ev: 'system-generated', verified: '2026-12-01' },
      { opened: '2026-05-11', days: 25, eff: 'Effective', cat: 'Vendor Control', summary: 'Implemented annual excipient risk-tier summary.', ev: 'third-party-verified', verified: '2026-12-18' },
    ]),
    monthlyTrend: buildMonthlyTrend(1010, 3.5, -0.7, 0.4, 52, ['third-party-verified', 'system-generated', 'third-party-verified'], {}, '2026-12-21'),
    quarterlyOps: buildQuarterlyOps(1010, 7.8, -1.1, 97.6, 1.1, 'system-generated', '2026-12-21'),
    capabilities: {
      dosageOrFormSummary: 'High-volume oral solids plus pre-filled syringe sterile assembly.',
      therapeuticAreas: ['Cardiovascular', 'Diabetes / Metabolic', 'Autoimmune'],
      estimatedAnnualCapacityNote: 'Automated multi-format facility (synthetic summary ~1.8B oral units + 28M PFS/yr).',
      packagingFormats: ['Blister packs', 'HDPE bottles', 'Cold-chain PFS trays'],
      coldChainCapable: true,
      exportMarkets: ['United States', 'EU', 'UK', 'Japan', 'Australia'],
      workforceRange: '920–1,100 staff',
      siteEstablishedYear: 2012,
      evidenceLevel: 'third-party-verified',
      lastVerified: '2026-12-15',
    },
  },

  // ===================== 11. VACCINE / INJECTABLE — HYDERABAD (STRONG) =====================
  {
    id: 'SUP-IN-11',
    name: 'Indus Biologics & Vaccines',
    siteLabel: 'Shameerpet Biopark Campus',
    city: 'Hyderabad',
    state: 'Telangana',
    coordinates: { lat: 17.61, lng: 78.57 },
    type: 'Vaccine / Injectable',
    productCategories: ['Vaccines (Multi-Dose Vials)', 'Cold-Chain Biologics'],
    profileLastVerified: '2026-12-24',
    approvals: [
      { id: 'A-1101', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Valid', validFrom: '2025-01-15', validUntil: '2028-01-14', referenceSummary: 'NAI on sterile vaccine fill-finish review', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-24' },
      { id: 'A-1102', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Valid', validFrom: '2024-10-01', validUntil: '2027-09-30', referenceSummary: 'EU GMP sterile biologicals valid', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-22' },
      { id: 'A-1103', type: 'WHO-GMP', authority: 'CDSCO (Illustrative)', status: 'Valid', validFrom: '2024-08-01', validUntil: '2027-07-31', referenceSummary: 'Export WHO-GMP status valid', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-15' },
      { id: 'A-1104', type: 'Revised Schedule M', authority: 'CDSCO / State Authority (Illustrative)', status: 'Valid', validFrom: '2025-01-01', validUntil: '2028-12-31', referenceSummary: 'Biologics & sterile annex verified', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-18' },
      { id: 'A-1105', type: 'State / CDSCO Licence', authority: 'CDSCO New Delhi (Illustrative)', status: 'Valid', validFrom: '2024-03-01', validUntil: '2029-02-28', referenceSummary: 'Biological product manufacturing licence current', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-12' },
      { id: 'A-1106', type: 'WHO Prequalification (Vaccine)', authority: 'WHO PQ Program (Illustrative)', status: 'Valid', validFrom: '2024-05-01', validUntil: '2028-04-30', referenceSummary: 'Active prequalification across 3 pediatric/adult vaccine dossiers', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-24' },
    ],
    inspections: [
      {
        id: 'INSP-1101',
        date: '2026-09-02',
        authority: 'WHO Prequalification Team (Illustrative)',
        inspectionType: 'WHO / Prequalification',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Cold-chain integrity summary, sterile governance, and release timeliness.',
        findings: [],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-24',
      },
      {
        id: 'INSP-1102',
        date: '2025-05-14',
        authority: 'UN Procurement Technical Audit (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Global tender supply assurance and VVM cold-chain handling verification.',
        findings: [
          { id: 'F-1101', severity: 'Observation', category: 'Cold Chain', summary: 'Recommended standardized outer shipper lane code chart.', status: 'Closed', evidenceLevel: 'third-party-verified', lastVerified: '2025-08-01' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-06-01',
      },
    ],
    capas: makeCapas('IBV', [
      { opened: '2024-04-12', days: 17, eff: 'Effective', cat: 'Cold Chain', summary: 'Added dual-logger verification summary at dispatch dock.', ev: 'third-party-verified', verified: '2026-11-01' },
      { opened: '2025-05-22', days: 21, eff: 'Effective', cat: 'Cold Chain', summary: 'Standardized export lane codes across thermal cartons.', ev: 'third-party-verified', verified: '2026-12-01' },
      { opened: '2025-11-18', days: 19, eff: 'Effective', cat: 'Documentation', summary: 'Accelerated annual product quality summary publication.', ev: 'system-generated', verified: '2026-12-10' },
      { opened: '2026-06-04', days: 15, eff: 'Effective', cat: 'Vendor Control', summary: 'Automated glass vial supplier certification expiry alerts.', ev: 'third-party-verified', verified: '2026-12-20' },
    ]),
    monthlyTrend: buildMonthlyTrend(1111, 2.5, -0.5, 0.2, 32, ['third-party-verified', 'third-party-verified', 'system-generated'], {}, '2026-12-24'),
    quarterlyOps: buildQuarterlyOps(1111, 11.2, -1.4, 98.1, 0.9, 'third-party-verified', '2026-12-24'),
    capabilities: {
      dosageOrFormSummary: 'Prequalified multi-dose and single-dose vaccines & sterile cold-chain injectables.',
      therapeuticAreas: ['Vaccines / Immunization', 'Biologics'],
      estimatedAnnualCapacityNote: 'Dedicated biologics fill-finish campus (synthetic summary ~240M doses/yr equivalent).',
      packagingFormats: ['Multi-dose glass vials', 'Pre-filled syringes', 'WHO-aligned insulated shippers'],
      coldChainCapable: true,
      exportMarkets: ['Global UN / Gavi Tenders', 'EU', 'LATAM', 'Africa'],
      workforceRange: '1,200–1,450 staff',
      siteEstablishedYear: 2008,
      evidenceLevel: 'third-party-verified',
      lastVerified: '2026-12-24',
    },
  },

  // ===================== 12. VACCINE / INJECTABLE — BENGALURU (WHO PQ EXPIRING <90D) =====================
  {
    id: 'SUP-IN-12',
    name: 'Deccan Immunotech Site B',
    siteLabel: 'Electronic City Biopharma Zone',
    city: 'Bengaluru',
    state: 'Karnataka',
    coordinates: { lat: 12.8452, lng: 77.6602 },
    type: 'Vaccine / Injectable',
    productCategories: ['Vaccines (Single-Dose)', 'Sterile Injectables (Vials)'],
    profileLastVerified: '2026-12-17',
    approvals: [
      { id: 'A-1201', type: 'USFDA Inspection Status', authority: 'USFDA (Illustrative)', status: 'Valid', validFrom: '2024-05-01', validUntil: '2027-08-31', referenceSummary: 'VAI status recorded; routine remediation closed', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-10' },
      { id: 'A-1202', type: 'EU GMP', authority: 'EU Competent Authority (Illustrative)', status: 'Valid', validFrom: '2024-09-01', validUntil: '2027-08-31', referenceSummary: 'Active sterile biologicals approval', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-12' },
      { id: 'A-1203', type: 'WHO-GMP', authority: 'CDSCO / State DCA (Illustrative)', status: 'Valid', validFrom: '2024-07-01', validUntil: '2027-06-30', referenceSummary: 'Active export certificate', evidenceLevel: 'system-generated', lastVerified: '2026-12-05' },
      { id: 'A-1204', type: 'Revised Schedule M', authority: 'State Licensing Authority (Illustrative)', status: 'Valid', validFrom: '2025-02-01', validUntil: '2028-01-31', referenceSummary: 'Biologics & utilities confirmed', evidenceLevel: 'system-generated', lastVerified: '2026-12-01' },
      { id: 'A-1205', type: 'State / CDSCO Licence', authority: 'CDSCO / Karnataka DCA (Illustrative)', status: 'Valid', validFrom: '2023-10-01', validUntil: '2028-09-30', referenceSummary: 'Active manufacturing licence', evidenceLevel: 'third-party-verified', lastVerified: '2026-11-28' },
      { id: 'A-1206', type: 'WHO Prequalification (Vaccine)', authority: 'WHO PQ Program (Illustrative)', status: 'Expiring Soon', validFrom: '2024-03-01', validUntil: '2027-03-10', referenceSummary: 'Renewal dossier submitted; awaiting WHO PQ periodic review sign-off', evidenceLevel: 'third-party-verified', lastVerified: '2026-12-17' },
    ],
    inspections: [
      {
        id: 'INSP-1201',
        date: '2026-07-08',
        authority: 'WHO Prequalification Team (Illustrative)',
        inspectionType: 'WHO / Prequalification',
        outcome: 'VAI / Minor Gaps',
        scopeSummary: 'Cold-chain monitoring metadata and release cycle summary.',
        findings: [
          { id: 'F-1201', severity: 'Minor', category: 'Cold Chain', summary: 'One reefer lane qualification certificate lagged periodic renewal by 12 days.', status: 'Closed', evidenceLevel: 'third-party-verified', lastVerified: '2026-10-20' },
        ],
        evidenceLevel: 'third-party-verified',
        lastVerified: '2026-12-17',
      },
      {
        id: 'INSP-1202',
        date: '2025-01-29',
        authority: 'European Vaccine Distributor (Illustrative)',
        inspectionType: 'Customer Audit',
        outcome: 'NAI / Compliant',
        scopeSummary: 'Cold-chain readiness and tender fulfillment audit.',
        findings: [],
        evidenceLevel: 'system-generated',
        lastVerified: '2026-01-30',
      },
    ],
    capas: makeCapas('DIT', [
      { opened: '2024-08-10', days: 34, eff: 'Effective', cat: 'Cold Chain', summary: 'Centralized dock calibration reminder summary.', ev: 'system-generated', verified: '2026-09-01' },
      { opened: '2025-04-15', days: 41, eff: 'Effective', cat: 'Documentation', summary: 'Unified export certificate tracking sheet.', ev: 'system-generated', verified: '2026-11-10' },
      { opened: '2026-07-18', days: 37, eff: 'Effective', cat: 'Cold Chain', summary: 'Set 60-day pre-expiry lock on reefer lane qualifications.', ev: 'third-party-verified', verified: '2026-12-12' },
      { opened: '2026-11-05', days: 52, isOpen: true, eff: 'Pending', cat: 'Licensing', summary: 'Coordinating WHO PQ renewal documentation sign-off.', ev: 'third-party-verified', verified: '2026-12-17' },
    ]),
    monthlyTrend: buildMonthlyTrend(1212, 4.5, 0.3, 0.6, 29, ['third-party-verified', 'system-generated', 'system-generated'], {}, '2026-12-17'),
    quarterlyOps: buildQuarterlyOps(1212, 12.8, -0.4, 94.5, 0.8, 'system-generated', '2026-12-17'),
    capabilities: {
      dosageOrFormSummary: 'Single-dose sterile vaccines and temperature-controlled liquid injectables.',
      therapeuticAreas: ['Vaccines / Immunization', 'Critical Care'],
      estimatedAnnualCapacityNote: 'Medium-scale sterile campus (synthetic summary ~95M doses/yr equivalent).',
      packagingFormats: ['Single-dose vials', 'Pre-filled syringes', 'Validated 2–8°C containers'],
      coldChainCapable: true,
      exportMarkets: ['Global Tenders', 'EU', 'Southeast Asia', 'LATAM'],
      workforceRange: '640–760 staff',
      siteEstablishedYear: 2014,
      evidenceLevel: 'third-party-verified',
      lastVerified: '2026-12-12',
    },
  },
];
