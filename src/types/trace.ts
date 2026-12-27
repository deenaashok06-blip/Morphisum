export type LifecycleStageId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface LifecycleStageMeta {
  id: LifecycleStageId;
  chain: 'API' | 'DrugProduct';
  name: string;
  shortName: string;
  description: string;
  typicalScale: string;
  targetDurationDays: number;
}

export type MaterialType =
  | 'starting_material'
  | 'intermediate'
  | 'crude_api'
  | 'final_api'
  | 'drug_product';

export type BatchStatus =
  | 'In process'
  | 'Quarantine'
  | 'Released'
  | 'Rejected'
  | 'On hold'
  | 'In transit'
  | 'On stability';

export type StuckReason =
  | 'Waiting for QC results'
  | 'Waiting for QA release'
  | 'Open deviation or investigation'
  | 'Waiting for room or equipment slot'
  | 'Waiting for raw material'
  | 'Waiting for tech transfer approval'
  | 'Hold time nearly exceeded'
  | 'Stability pull overdue'
  | 'Containment not suitable for OEB level'
  | 'Awaiting transport';

export type OebBand = 1 | 2 | 3 | 4 | 5;

export type LocationType =
  | 'lab_room'
  | 'kilo_lab_suite'
  | 'pilot_suite'
  | 'production_suite'
  | 'raw_starting_warehouse'
  | 'intermediate_storage'
  | 'api_warehouse'
  | 'finished_goods_warehouse'
  | 'quarantine_zone'
  | 'rejected_cage'
  | 'stability_chamber'
  | 'retain_store'
  | 'standards_store'
  | 'distribution_depot';

export interface LocationRef {
  siteId: string;
  siteName: string;
  building: string;
  floor: string;
  room: string;
  locationType: LocationType;
  maxOebBand?: OebBand;
  tempCondition?: string;
}

export interface StuckInfo {
  reason: StuckReason;
  ownerName: string;
  ownerRole: string;
  daysStuck: number;
  nextAction: string;
  criticality: 'High' | 'Medium' | 'Low';
  escalatedTo?: string;
}

export interface StageHistoryEntry {
  stageId: LifecycleStageId;
  stageName: string;
  enteredDate: string;
  exitedDate?: string;
  durationDays: number;
  location: string;
  sourceSystem: string;
  recordId: string;
}

export interface QcTestResult {
  testId: string;
  testName: string;
  specification: string;
  result: string;
  status: 'Pass' | 'Fail' | 'Pending';
  analyst: string;
  completedDate?: string;
  sourceLimsId: string;
}

export interface TraceBatchRecord {
  id: string; // Batch ID e.g. "LX-API-2401"
  materialName: string;
  materialType: MaterialType;
  project: 'LX-204' | 'NB-77' | 'QZ-12';
  stage: LifecycleStageId;
  currentLocation: LocationRef;
  quantity: number;
  unit: string; // e.g. "kg", "g", "L", "tablets"
  status: BatchStatus;
  oebBand: OebBand;
  hazardNote: string;
  storageCondition: string;
  dateEnteredStage: string;
  daysInStage: number;
  expectedExitDate: string;
  holdTimeLimitDays?: number; // max hold time allowed
  owner: string; // Named person
  ownerRole: string;
  parentBatchIds: string[]; // Genealogy parents
  childBatchIds: string[]; // Genealogy children
  sourceSystem: 'ELN' | 'LIMS' | 'QMS' | 'ERP/WMS' | 'MES';
  sourceRecordId: string;
  lastSynced: string;
  isStuck: boolean;
  stuckInfo?: StuckInfo;
  stageHistory: StageHistoryEntry[];
  qcResults: QcTestResult[];
  deviations?: {
    id: string;
    title: string;
    severity: 'Major' | 'Minor' | 'Critical';
    openDate: string;
    status: 'Open' | 'Under Investigation' | 'Closed';
    qmsRecordId: string;
  }[];
  stabilityStudyIds?: string[];
  retainSampleId?: string;
  marketDestination?: string; // For drug product (e.g. "Market X - EU/US")
}

export interface StabilityStudy {
  id: string;
  batchId: string;
  materialName: string;
  project: string;
  chamberId: string;
  chamberName: string;
  condition: string; // e.g. "25°C / 60% RH", "40°C / 75% RH", "2–8°C"
  pullScheduleMonths: number[]; // [0, 3, 6, 9, 12]
  completedPulls: number[];
  nextPullMonth: number;
  nextPullDate: string;
  isOverdue: boolean;
  hasExcursion: boolean;
  excursionDetails?: string;
  sourceLimsId: string;
}

export interface RetainSample {
  id: string;
  batchId: string;
  materialName: string;
  project: string;
  storageRoom: string;
  quantityRetained: string;
  retainDate: string;
  retainExpiry: string;
  inspectSchedule: string;
  sourceRecordId: string;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  siteId: string;
}

export interface SiteInfo {
  id: string;
  name: string;
  city: string;
  type: 'R&D' | 'Pilot' | 'API Plant' | 'DP Plant' | '3PL Logistics';
  buildings: {
    name: string;
    floors: {
      floor: string;
      rooms: {
        id: string;
        name: string;
        locationType: LocationType;
        maxOebBand: OebBand;
        tempCondition: string;
        isExcursion?: boolean;
        excursionNote?: string;
      }[];
    }[];
  }[];
}

export interface TraceAuditEntry {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action:
    | 'SEARCH'
    | 'VIEW_BATCH'
    | 'STATUS_CHANGE'
    | 'AI_DRAFT'
    | 'EXPORT'
    | 'SYNC'
    | 'ESCALATION'
    | 'CAPA_UPDATE'
    | 'FISHBONE_UPDATE'
    | 'OOS_REVIEW'
    | 'AUDIT_LOGGED';
  details: string;
  batchId?: string;
  sourceReference: string;
}

export type TraceUserRole = 'CEO' | 'Project lead' | 'QA' | 'Warehouse manager' | 'EHS';

export type QualityTabId = 'overview' | 'oos' | 'capa' | 'audits' | 'fishbone';

export type OosPhase =
  | 'Phase I (Lab)'
  | 'Phase II (Full Scale)'
  | 'Confirmed OOS'
  | 'Invalidated'
  | 'Closed';

export type FacilityAreaType =
  | 'R&D & Kilo Lab'
  | 'Pilot Plant'
  | 'API Manufacturing'
  | 'Drug Product & Packaging'
  | 'QC Lab'
  | 'Warehouse & 3PL';

export interface OosInvestigation {
  id: string;
  batchId: string;
  materialName: string;
  project: 'LX-204' | 'NB-77' | 'QZ-12';
  stage: LifecycleStageId;
  siteId: string;
  siteName: string;
  locationRoom: string;
  areaType: FacilityAreaType;
  testName: string;
  methodRef: string;
  specification: string;
  initialResult: string;
  phase: OosPhase;
  status: 'Open' | 'Under Investigation' | 'CAPA Triggered' | 'Closed';
  severity: 'Critical' | 'Major' | 'Minor';
  openedDate: string;
  targetCloseDate: string;
  analyst: string;
  qaOwner: string;
  summary: string;
  linkedCapaId?: string;
  linkedFishboneId?: string;
  cfrCitation?: string;
  sourceSystem: 'LIMS' | 'QMS' | 'MES';
  sourceRecordId: string;
}

export type CapaStatus = 'Open' | 'In Progress' | 'Effectiveness Check' | 'Closed';
export type CapaSourceType =
  | 'OOS'
  | 'Deviation'
  | 'Internal Audit'
  | 'Gemba Walk'
  | 'Stability Excursion';

export interface CapaRecord {
  id: string;
  title: string;
  type: 'Corrective' | 'Preventive' | 'Corrective & Preventive';
  sourceType: CapaSourceType;
  sourceRefId: string;
  batchId?: string;
  project?: 'LX-204' | 'NB-77' | 'QZ-12';
  siteId: string;
  siteName: string;
  areaType: FacilityAreaType;
  severity: 'Critical' | 'Major' | 'Minor';
  status: CapaStatus;
  owner: string;
  ownerRole: string;
  openedDate: string;
  dueDate: string;
  effectivenessStatus: 'Pending' | 'Effective' | 'Needs Review';
  actionSummary: string;
  linkedSopRecordId?: string;
  linkedSopCode?: string;
  linkedSopTitle?: string;
  linkedFishboneId?: string;
  cfrCitation?: string;
  sourceRecordId: string;
}

export type AuditWalkType = 'Gemba Walk' | 'Internal Audit' | 'Mock Regulatory' | 'EHS Walk';

export interface AuditFindingItem {
  id: string;
  category: string;
  severity: 'Critical' | 'Major' | 'Minor' | 'Observation';
  description: string;
  linkedBatchId?: string;
  linkedCapaId?: string;
  status: 'Open' | 'Closed';
}

export interface AuditWalkRecord {
  id: string;
  title: string;
  auditType: AuditWalkType;
  siteId: string;
  siteName: string;
  areaType: FacilityAreaType;
  buildingRoom: string;
  scheduledDate: string;
  completedDate?: string;
  leadAuditor: string;
  participants: string;
  status: 'Scheduled' | 'In Progress' | 'Findings Open' | 'Closed';
  fdaClassification?: 'NAI' | 'VAI' | 'OAI';
  cfrCitation?: string;
  scorePercent?: number;
  summary: string;
  findings: AuditFindingItem[];
  sourceRecordId: string;
}

export type FishboneCategoryKey =
  | 'Man'
  | 'Machine'
  | 'Method'
  | 'Material'
  | 'Measurement'
  | 'Environment';

export interface FishboneCause {
  id: string;
  cause: string;
  evidence: string;
  isRootCause: boolean;
}

export interface FishboneAnalysis {
  id: string;
  title: string;
  problemStatement: string;
  sourceType: 'OOS' | 'Deviation' | 'Audit Finding';
  sourceRefId: string;
  siteId: string;
  siteName: string;
  areaType: FacilityAreaType;
  batchId?: string;
  project?: 'LX-204' | 'NB-77' | 'QZ-12';
  owner: string;
  createdDate: string;
  status: 'Draft' | 'In Review' | 'Confirmed';
  linkedCapaId?: string;
  cfrCitation?: string;
  ichReference?: string;
  fiveWhyChain?: string[];
  categories: Record<FishboneCategoryKey, FishboneCause[]>;
}

