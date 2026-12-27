// Illustrative and unverified data types for Morphisum Verify (Buyer Explorer).
// Stores compliance metadata and summaries only — never formulas, process details, or batch records.

export type EvidenceLevel =
  | 'self-declared'
  | 'system-generated'
  | 'third-party-verified';

export type VerifySupplierType = 'API Plant' | 'Formulation Plant' | 'Vaccine / Injectable';

export type VerifyCity =
  | 'Hyderabad'
  | 'Ahmedabad'
  | 'Baddi'
  | 'Vapi'
  | 'Bengaluru'
  | 'Pune';

export type ApprovalType =
  | 'USFDA Inspection Status'
  | 'EU GMP'
  | 'WHO-GMP'
  | 'Revised Schedule M'
  | 'State / CDSCO Licence'
  | 'DMF / CEP (API)'
  | 'WHO Prequalification (Vaccine)';

export type ApprovalStatus = 'Valid' | 'Expiring Soon' | 'Expired' | 'Gap Identified' | 'Not Applicable';

export interface ApprovalRecord {
  id: string;
  type: ApprovalType;
  authority: string;
  status: ApprovalStatus;
  validFrom: string; // YYYY-MM-DD
  validUntil: string; // YYYY-MM-DD
  referenceSummary: string;
  evidenceLevel: EvidenceLevel;
  lastVerified: string; // YYYY-MM-DD
}

export type FindingSeverity = 'Critical' | 'Major' | 'Minor' | 'Observation';

export interface InspectionFinding {
  id: string;
  severity: FindingSeverity;
  category: string;
  summary: string;
  status: 'Open' | 'CAPA In Progress' | 'Closed';
  targetCloseDate?: string;
  evidenceLevel: EvidenceLevel;
  lastVerified: string;
}

export interface InspectionRecord {
  id: string;
  date: string; // YYYY-MM-DD
  authority: string;
  inspectionType: 'Regulatory' | 'Customer Audit' | 'WHO / Prequalification' | 'State Licensing';
  outcome: 'NAI / Compliant' | 'VAI / Minor Gaps' | 'OAI / Major Gaps' | 'Pending Closure';
  scopeSummary: string;
  findings: InspectionFinding[];
  evidenceLevel: EvidenceLevel;
  lastVerified: string;
}

export interface VerifyCapaRecord {
  id: string;
  openedDate: string; // YYYY-MM-DD
  closedDate?: string; // YYYY-MM-DD (undefined if still open)
  daysToClose: number; // actual days if closed, elapsed days if open
  isOpen: boolean;
  recurrenceFlag: boolean;
  effectivenessCheck: 'Effective' | 'Pending' | 'Partially Effective';
  category: string;
  summary: string;
  evidenceLevel: EvidenceLevel;
  lastVerified: string;
}

export interface MonthlyQualityPoint {
  month: string; // YYYY-MM
  label: string; // e.g. Jan 24
  deviations: number;
  oos: number;
  batchesProduced: number;
  evidenceLevel: EvidenceLevel;
  lastVerified: string;
}

export interface QuarterlyOpsPoint {
  quarter: string; // e.g. Q1 2024
  avgBatchReleaseDays: number;
  onTimeDeliveryPct: number;
  evidenceLevel: EvidenceLevel;
  lastVerified: string;
}

export interface CapabilitySummary {
  dosageOrFormSummary: string;
  therapeuticAreas: string[];
  estimatedAnnualCapacityNote: string;
  packagingFormats: string[];
  coldChainCapable: boolean;
  exportMarkets: string[];
  workforceRange: string;
  siteEstablishedYear: number;
  evidenceLevel: EvidenceLevel;
  lastVerified: string;
}

export interface VerifySupplier {
  id: string;
  name: string;
  siteLabel: string;
  city: VerifyCity;
  state: string;
  coordinates: { lat: number; lng: number };
  type: VerifySupplierType;
  productCategories: string[];
  profileLastVerified: string; // YYYY-MM-DD
  approvals: ApprovalRecord[];
  inspections: InspectionRecord[];
  capas: VerifyCapaRecord[];
  monthlyTrend: MonthlyQualityPoint[]; // 36 months
  quarterlyOps: QuarterlyOpsPoint[]; // 12 quarters
  capabilities: CapabilitySummary;
}

export interface EvidenceBreakdown {
  selfDeclared: number;
  systemGenerated: number;
  thirdPartyVerified: number;
  total: number;
}

export type VerifySortMetric =
  | 'name_asc'
  | 'capa_median_asc'
  | 'deviations_recent_asc'
  | 'release_days_asc'
  | 'otd_latest_desc'
  | 'last_verified_desc'
  | 'open_major_desc';

export interface VerifyFilterState {
  search: string;
  type: VerifySupplierType | 'All';
  city: VerifyCity | 'All';
  approval: ApprovalType | 'All';
  evidenceLevel: EvidenceLevel | 'All';
  productCategory: string;
  onlyOpenMajorFindings: boolean;
  onlyExpiringWithin90Days: boolean;
}

export type VerifySubView =
  | 'explorer'
  | 'profile'
  | 'compare'
  | 'watchlist'
  | 'verification-log'
  | 'plant-view';

export type ConsentLevel = 'Summary only' | 'Summary + metrics' | 'Hidden';

export type ProfileSectionKey =
  | 'approvals'
  | 'inspections'
  | 'capas'
  | 'deviations'
  | 'operations'
  | 'evidence'
  | 'capabilities';

export type SupplierConsentMap = Record<ProfileSectionKey, ConsentLevel>;

export interface IndependentVerificationRecord {
  id: string; // e.g. VR-SUP01-01
  supplierId: string;
  itemRefId: string; // e.g. A-101, INSP-101, SUP01-CAPA-01
  itemLabel: string;
  evidenceLevel: EvidenceLevel;
  auditorName: string; // Fictional independent verifier
  auditorFirm: string;
  verifiedDate: string; // YYYY-MM-DD
  evidenceRefId: string; // e.g. AUD-REF-2026-8841
  fixedFeeInr: number; // Fixed flat fee demonstrating no contingency
  feeDisclosure: string;
  scopeNote: string;
}

export interface VerificationLogEvent {
  index: number;
  eventId: string;
  timestamp: string; // ISO string
  eventType:
    | 'VERIFICATION_RECORDED'
    | 'TRACE_SYNC_SNAPSHOT'
    | 'CONSENT_UPDATED'
    | 'BUYER_REQUEST_LOGGED'
    | 'WATCHLIST_UPDATED';
  supplierId: string;
  supplierName: string;
  recordId: string;
  actor: string;
  summary: string;
  evidenceLevel: EvidenceLevel;
  prevHash: string;
  hash: string;
}

export interface BuyerAccessLogEntry {
  id: string;
  timestamp: string;
  buyerOrg: string;
  buyerContact: string;
  supplierId: string;
  supplierName: string;
  sectionViewed: string;
  consentApplied: ConsentLevel | 'Mandatory';
}

export type BuyerRequestType = 'access' | 'audit-slot' | 'quote';

export interface BuyerRequestRecord {
  id: string;
  type: BuyerRequestType;
  supplierId: string;
  supplierName: string;
  buyerOrg: string;
  buyerEmail: string;
  details: string;
  targetDateOrWindow?: string;
  submittedAt: string;
  status: 'Submitted (Illustrative)';
}

export interface WatchlistAlert {
  id: string;
  supplierId: string;
  supplierName: string;
  severity: 'High' | 'Medium';
  kind: 'Approval Expiring' | 'Approval Expired' | 'Major Finding' | 'CAPA Overdue';
  recordId: string;
  message: string;
  date: string;
}

export interface TraceLinkMetric {
  id: string;
  label: string;
  value: string;
  sourceLabel: string;
  sourceRecordIds: string[];
  evidenceLevel: EvidenceLevel;
  note: string;
}

export interface AssistantCitation {
  recordId: string;
  supplierId?: string;
  label: string;
  evidenceLevel: EvidenceLevel;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citations?: AssistantCitation[];
  notFound?: boolean;
  isAiGenerated?: boolean;
  sourceMode?: 'gemini' | 'keyword-fallback';
  timestamp: string;
}

