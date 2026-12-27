export type SourceSystem = 'ELN' | 'LIMS' | 'QMS' | 'SAP Ariba' | 'ERP' | 'ERP/WMS' | 'MES';

export type UserRole = 'Scientist' | 'Lab Coordinator' | 'Inventory Manager' | 'QA' | 'Auditor';

export type HazardClass = 
  | 'Flammable Liquid (Class 3)'
  | 'Toxic / Poison (Class 6.1)'
  | 'Corrosive (Class 8)'
  | 'Oxidizing (Class 5.1)'
  | 'Environmental / Irritant (Class 9)'
  | 'Non-Hazardous General';

export type ChemicalCategory = 
  | 'Solvent'
  | 'Reagent'
  | 'Buffer'
  | 'Primary Standard'
  | 'Working Standard'
  | 'Impurity Standard';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Expiring Soon' | 'Expired';

export interface StorageLocation {
  id: string;
  name: string; // e.g., "Flammables Cabinet FC-1, Shelf 2"
  labId: string;
  labName: string; // e.g., "Analytical QC Lab 1"
  floor: number; // 1, 2, or 3
  building: string;
  temperature: string; // e.g., "Ambient (15°C - 25°C)", "2°C - 8°C", "-20°C"
}

export interface DeductionHistoryItem {
  id: string;
  timestamp: string;
  experimentId: string;
  chemist: string;
  rawText: string;
  amountDeducted: number;
  unit: string;
  beforeQty: number;
  afterQty: number;
  confidence: number;
  containerId: string;
}

export interface ChemicalInventoryItem {
  id: string;
  containerId: string; // e.g. "CNT-MEOH-101A"
  qrCode: string;
  name: string;
  synonyms: string[];
  casNumber: string;
  category: ChemicalCategory;
  grade: string;
  supplier: string;
  lot: string;
  packSize: number;
  quantityRemaining: number;
  unit: string; // "mL", "L", "g", "kg", "mg"
  density: number; // g/mL (for automatic volumetric <-> gravimetric conversion)
  minThreshold: number;
  storageCondition: string;
  hazardClass: HazardClass;
  expiryDate: string;
  labId: string;
  labName: string;
  floor: number;
  location: string;
  status: StockStatus;
  lastCycleCountDate: string;
  lastCycleCountQty: number;
  sourceSystem: SourceSystem;
  sourceRecordId: string;
  lastSynced: string;
  poNumber?: string;
  receivedDate?: string;
  receivedBy?: string;
  deductionHistory: DeductionHistoryItem[];
}

export interface SyntheticElnEntry {
  id: string;
  rawText: string;
  chemist: string;
  labId: string;
  labName: string;
  floor: number;
  timestamp: string;
  experimentId: string;
  parsedChemical: string;
  extractedQty: number;
  extractedUnit: string;
  convertedQty?: number;
  convertedUnit?: string;
  matchedContainerId?: string;
  confidence: number;
  status: 'Pending' | 'Auto-Deducted' | 'In Exception Queue' | 'Approved' | 'Rejected';
  reason?: string;
  exceptionType?: 'Ambiguous Match' | 'Missing Unit' | 'Implausible Quantity' | 'Unknown Chemical' | 'Unregistered Code';
  suggestedMatch?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  resolutionNote?: string;
  beforeStock?: number;
  afterStock?: number;
}

export interface CycleCountRecord {
  id: string;
  containerId: string;
  chemicalName: string;
  labName: string;
  floor: number;
  timestamp: string;
  coordinator: string;
  systemEstimatedQty: number;
  actualPhysicalQty: number;
  variance: number; // actual - system
  variancePercent: number;
  unit: string;
  reasonCode: 
    | 'Spill / Bench loss'
    | 'Evaporation (headspace loss)'
    | 'Shared unlogged stock solution'
    | 'Waste / Overfill variance'
    | 'Transfer holdup'
    | 'Routine reconciliation';
  notes: string;
  correctionApplied: boolean;
}

// Order-to-Receipt Types (SAP Ariba Integration)
export type PurchaseOrderStatus = 
  | 'Ordered'
  | 'Shipped'
  | 'Delayed'
  | 'Received'
  | 'Collected'
  | 'Partially Received'
  | 'Rejected';

export type GoodsReceiptCondition = 
  | 'Intact / Normal'
  | 'Damaged Packaging'
  | 'Temperature Excursion'
  | 'Wrong Grade Delivered'
  | 'Quantity Mismatch';

export interface GoodsReceiptRecord {
  id: string;
  poNumber: string;
  receivedDate: string;
  receivedBy: string; // Inventory Manager name
  quantityReceived: number;
  containerCount: number;
  unit: string;
  lotNumber: string;
  expiryDate: string;
  containerIdsCreated: string[];
  pickupLocation: string; // e.g. "Central Store - Cold Room Shelf B2"
  condition: GoodsReceiptCondition;
  isPartial: boolean;
  discrepancyNote?: string;
  handlingInstructions: string;
  notificationDraft: string;
  notificationSentAt?: string;
}

export interface HandoverRecord {
  id: string;
  poNumber: string;
  collectedAt: string;
  collectedBy: string; // Name of person picking up
  collectedByRole: string;
  handedOverBy: string; // Inventory storekeeper/manager
  pickupLocation: string;
  signatureHash: string;
  confirmationCode: string;
  notes?: string;
}

export interface NotificationRecord {
  id: string;
  poNumber: string;
  recipientName: string;
  recipientEmail: string;
  chemicalName: string;
  quantity: string;
  lotNumber: string;
  pickupLocation: string;
  pickupCode: string;
  handlingInstructions: string;
  emailSubject: string;
  emailBody: string;
  teamsMessage: string;
  sentAt: string;
  status: 'Sent' | 'Delivered' | 'Read' | 'Overdue';
  readAt?: string;
  isOverdueReminder?: boolean;
  hoursUncollected?: number;
}

export interface PurchaseOrderRecord {
  id: string;
  poNumber: string; // e.g. "PO-ARB-90123"
  requisitionId: string; // e.g. "REQ-ARB-4412"
  requesterName: string; // Chemist name
  requesterId: string;
  requesterRole: string;
  requesterLab: string;
  requesterEmail: string;
  chemicalName: string;
  casNumber: string;
  grade: string;
  orderedQty: number;
  packSize: number;
  unit: string;
  supplier: string;
  orderDate: string;
  expectedDeliveryDate: string;
  costCentre: string;
  status: PurchaseOrderStatus;
  isDelayed?: boolean;
  delayReason?: string;
  hazardClass: HazardClass;
  storageCondition: string;
  isColdChain?: boolean;
  isHazardous?: boolean;
  notes?: string;
  sourceSystem: SourceSystem;
  sourceRecordId: string;
  lastSynced: string;
  receiptData?: GoodsReceiptRecord;
  collectionData?: HandoverRecord;
}

export interface InventoryAuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  userRole: UserRole;
  action: 
    | 'AUTO_DEDUCTION'
    | 'EXCEPTION_APPROVED'
    | 'EXCEPTION_REJECTED'
    | 'EXCEPTION_CORRECTED'
    | 'CYCLE_COUNT_CORRECTION'
    | 'CONTAINER_CREATED'
    | 'THRESHOLD_OVERRIDE'
    | 'PO_CREATED'
    | 'GOODS_RECEIVED'
    | 'NOTIFICATION_SENT'
    | 'HANDOVER_COLLECTED'
    | 'DISCREPANCY_FLAGGED'
    | 'REMINDER_SENT'
    | 'VIEW';
  entityId: string;
  entityType: 'Container' | 'ELN_Entry' | 'Cycle_Count' | 'Chemical' | 'PurchaseOrder' | 'GoodsReceipt' | 'Notification' | 'Handover';
  details: string;
  beforeValue?: string | number;
  afterValue?: string | number;
  sourceSystem: SourceSystem;
  sourceRecordRef: string;
  verificationHash: string;
}

// Retain compatibility with Turn 1 SOP Change Impact models
export type StandardType = 'Primary Standard' | 'Working Standard' | 'Impurity Standard';
export type StandardStatus = 'Qualified' | 'Retest Due' | 'Quarantined' | 'Expired';
export type BatchReleaseStatus = 'Released' | 'Quarantined' | 'In Testing' | 'On QA Hold' | 'Rejected';
export type RiskTier = 'High' | 'Medium' | 'Low';
export type DecisionOption = 'Requalify' | 'Retain with justification' | 'Discard' | 'Defer';

export interface MethodReference {
  methodId: string;
  methodName: string;
  version: string;
  sopId: string;
  sopVersion: string;
}

export interface QualificationEvent {
  id: string;
  date: string;
  eventType: 'Initial Qualification' | 'Annual Retest' | 'Interim Stability' | 'Impurity Profile Check';
  purityResult: number;
  karlFischerWater?: number;
  analyst: string;
  instrument: string;
  elnReference: string;
  status: 'Pass' | 'Fail' | 'Conditional';
  comments: string;
}

export interface ReferenceStandard {
  id: string;
  name: string;
  product: string;
  type: StandardType;
  casNumber: string;
  lot: string;
  purity: number;
  qualifiedDate: string;
  retestDate: string;
  storageCondition: string;
  qtyRemaining: string;
  status: StandardStatus;
  parentPrimaryStandard: string;
  sourceSystem: SourceSystem;
  sourceRecordId: string;
  lastSynced: string;
  linkedMethodVersions: MethodReference[];
  batchesUsedIn: string[];
  qualificationHistory: QualificationEvent[];
}

export interface AnalyticalMethod {
  id: string;
  code: string;
  title: string;
  currentVersion: string;
  previousVersion?: string;
  effectiveDate: string;
  technique: 'RP-HPLC' | 'Headspace GC' | 'UV-Vis' | 'Karl Fischer' | 'Chiral HPLC';
  sourceSystem: SourceSystem;
  sourceRecordId: string;
  lastSynced: string;
}

export interface SopChangeRecord {
  id: string;
  code: string;
  title: string;
  previousVersion: string;
  newVersion: string;
  effectiveDate: string;
  qmsEventId: string;
  changeType: string;
  description: string;
  sourceSystem: SourceSystem;
  sourceRecordId: string;
  lastSynced: string;
  status: 'Effective' | 'Draft Under Review' | 'Pending QA Assessment';
}

export interface BatchRecord {
  id: string;
  batchNumber: string;
  product: string;
  manufacturingDate: string;
  releaseDate?: string;
  releaseStatus: BatchReleaseStatus;
  assayResult: number;
  impuritiesTotal: number;
  standardsUsed: string[];
  sourceSystem: SourceSystem;
  sourceRecordId: string;
  lastSynced: string;
}

export interface QaDecision {
  standardId: string;
  changeCode: string;
  decision: DecisionOption;
  justification: string;
  signedBy: string;
  signedAt: string;
  signatureRole: string;
  signatureHash: string;
}

export interface ReagentInventoryItem {
  id: string;
  name: string;
  casNumber?: string;
  grade: string;
  lotNumber: string;
  labLocation: string;
  floor: number;
  qtyOnHand: number;
  unit: string;
  minThreshold: number;
  expiryDate: string;
  status: 'In Stock' | 'Low Stock' | 'Expired';
  sourceSystem: SourceSystem;
  sourceRecordId: string;
  lastSynced: string;
}

export interface ElnParsedItem {
  id: string;
  rawText: string;
  chemical: string;
  category: string;
  quantity: number;
  unit: string;
  confidence: number;
  reason: string;
  requiresReview: boolean;
  status: 'Auto-Deducted' | 'Pending Review' | 'Approved' | 'Rejected';
  timestamp: string;
  analyst: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  userRole: UserRole;
  action: 'VIEW' | 'SIMULATION_RUN' | 'QA_DECISION_RECORDED' | 'E_SIGNATURE' | 'INVENTORY_DEDUCTED' | 'ELN_SYNC_PROCESSED' | 'REPORT_EXPORTED';
  entityId: string;
  entityType: 'Standard' | 'SOP' | 'Method' | 'Batch' | 'Inventory' | 'Impact Assessment';
  details: string;
  sourceSystem: SourceSystem;
  sourceRecordRef: string;
  verificationHash: string;
}
