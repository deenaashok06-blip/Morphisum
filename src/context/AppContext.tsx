import React, { createContext, useContext, useState } from 'react';
import {
  ChemicalInventoryItem,
  SyntheticElnEntry,
  CycleCountRecord,
  InventoryAuditLogEntry,
  UserRole,
  SourceSystem,
  ReferenceStandard,
  AnalyticalMethod,
  SopChangeRecord,
  BatchRecord,
  QaDecision,
  AuditLogEntry,
  PurchaseOrderRecord,
  GoodsReceiptRecord,
  HandoverRecord,
  NotificationRecord,
  GoodsReceiptCondition,
} from '../types';
import {
  INITIAL_CHEMICALS,
  SYNTHETIC_ELN_ENTRIES,
  INITIAL_CYCLE_COUNTS,
  INITIAL_INVENTORY_AUDIT_LOG,
} from '../data/inventoryData';
import {
  INITIAL_PURCHASE_ORDERS,
  INITIAL_NOTIFICATIONS,
} from '../data/aribaOrdersData';
import {
  SYNTHETIC_STANDARDS,
  SYNTHETIC_METHODS,
  SYNTHETIC_SOPS,
  SYNTHETIC_BATCHES,
  INITIAL_AUDIT_LOG,
} from '../data/syntheticData';

import {
  TraceBatchRecord,
  SiteInfo,
  StabilityStudy,
  RetainSample,
  Person,
  TraceAuditEntry,
  TraceUserRole,
  LifecycleStageId,
  BatchStatus,
  QualityTabId,
  OosInvestigation,
  CapaRecord,
  CapaStatus,
  AuditWalkRecord,
  FishboneAnalysis,
  FishboneCategoryKey,
} from '../types/trace';
import {
  TRACE_BATCHES,
  SITES_DATA,
  STABILITY_STUDIES,
  RETAIN_SAMPLES,
  PEOPLE_DIRECTORY,
  INITIAL_AUDIT_LOG as TRACE_INITIAL_AUDIT,
} from '../data/traceData';
import {
  INITIAL_OOS_INVESTIGATIONS,
  INITIAL_CAPA_RECORDS,
  INITIAL_AUDIT_WALKS,
  INITIAL_FISHBONE_ANALYSES,
} from '../data/traceQualityData';

interface LineageModalData {
  system: SourceSystem;
  recordId: string;
  type: string;
  title: string;
  lastSynced?: string;
  rawPayload?: Record<string, any>;
}

export type AppModule = 'trace' | 'inventory' | 'sop_impact' | 'verify';

export type TraceScreenId =
  | 'trace_control_tower'
  | 'trace_pipeline_board'
  | 'trace_stuck_bottlenecks'
  | 'trace_site_locations'
  | 'trace_stage_view'
  | 'trace_quality_hub'
  | 'trace_audit';

export type InventoryScreenId = 
  | 'inv_dashboard'
  | 'inv_orders'
  | 'inv_receipt'
  | 'inv_store_overview'
  | 'inv_handover'
  | 'inv_simulator'
  | 'inv_exceptions'
  | 'inv_registry'
  | 'inv_cycle_count'
  | 'inv_scientist'
  | 'inv_audit';

export interface TraceFilterState {
  project?: 'LX-204' | 'NB-77' | 'QZ-12' | 'All';
  stage?: LifecycleStageId | 'All';
  status?: BatchStatus | 'All';
  siteId?: string | 'All';
  oebBand?: number | 'All';
  isStuckOnly?: boolean;
  searchKeywords?: string;
}

interface AppContextType {
  // Navigation & Module
  currentModule: AppModule;
  setCurrentModule: (mod: AppModule) => void;
  currentScreen: string;
  setCurrentScreen: (screen: string) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // =================== MORPHISUM TRACE STATE & ACTIONS ===================
  traceBatches: TraceBatchRecord[];
  traceSites: SiteInfo[];
  stabilityStudies: StabilityStudy[];
  retainSamples: RetainSample[];
  peopleDirectory: Person[];
  traceAuditLog: TraceAuditEntry[];
  traceRole: TraceUserRole;
  setTraceRole: (role: TraceUserRole) => void;
  selectedTraceBatchId: string | null;
  setSelectedTraceBatchId: (id: string | null) => void;
  selectedTraceStageId: LifecycleStageId | null;
  setSelectedTraceStageId: (id: LifecycleStageId | null) => void;
  isTraceSearchOpen: boolean;
  setIsTraceSearchOpen: (open: boolean) => void;
  traceFilter: TraceFilterState;
  setTraceFilter: React.Dispatch<React.SetStateAction<TraceFilterState>>;
  addTraceAuditEntry: (
    action: TraceAuditEntry['action'],
    details: string,
    batchId?: string,
    sourceReference?: string
  ) => void;
  escalateStuckBatch: (batchId: string, actionNote: string) => void;
  updateBatchStatus: (batchId: string, newStatus: BatchStatus) => void;

  // Quality & Investigations (inside Morphisum Trace)
  oosInvestigations: OosInvestigation[];
  capaRecords: CapaRecord[];
  auditWalks: AuditWalkRecord[];
  fishboneAnalyses: FishboneAnalysis[];
  selectedQualityTab: QualityTabId;
  setSelectedQualityTab: (tab: QualityTabId) => void;
  selectedQualitySiteId: string;
  setSelectedQualitySiteId: (siteId: string) => void;
  selectedFishboneId: string;
  setSelectedFishboneId: (id: string) => void;
  openQualityHub: (tab: QualityTabId, fishboneId?: string, siteId?: string) => void;
  advanceCapaStatus: (capaId: string, nextStatus: CapaStatus) => void;
  toggleFishboneRootCause: (fishboneId: string, category: FishboneCategoryKey, causeId: string) => void;
  addFishboneCause: (fishboneId: string, category: FishboneCategoryKey, cause: string, evidence: string) => void;
  jumpToSopVariation: (sopRecordId: string, sopCode?: string) => void;

  // Inventory State
  chemicals: ChemicalInventoryItem[];
  elnEntries: SyntheticElnEntry[];
  cycleCounts: CycleCountRecord[];
  inventoryAuditLog: InventoryAuditLogEntry[];
  selectedChemicalId: string | null;
  setSelectedChemicalId: (id: string | null) => void;
  isSyncing: boolean;

  // Order-to-Receipt State (SAP Ariba Integration)
  purchaseOrders: PurchaseOrderRecord[];
  notifications: NotificationRecord[];
  autoReceiveEnabled: boolean;
  setAutoReceiveEnabled: (enabled: boolean) => void;
  activeNotificationPreview: NotificationRecord | null;
  setActiveNotificationPreview: (notif: NotificationRecord | null) => void;
  prefilledPoForReceipt: string | null;
  setPrefilledPoForReceipt: (poNumber: string | null) => void;

  // Order-to-Receipt Actions
  receiveGoods: (params: {
    poNumber: string;
    quantityReceived: number;
    containerCount: number;
    lotNumber: string;
    expiryDate: string;
    pickupLocation: string;
    condition: GoodsReceiptCondition;
    isPartial: boolean;
    discrepancyNote?: string;
    handlingInstructions: string;
    notificationDraft?: string;
  }) => void;
  collectHandover: (params: {
    poNumber: string;
    collectedBy: string;
    collectedByRole: string;
    notes?: string;
  }) => void;
  sendPickupReminder: (poNumber: string) => void;
  flagDiscrepancy: (poNumber: string, condition: GoodsReceiptCondition, note: string) => void;
  markNotificationRead: (notifId: string) => void;
  triggerAutoReceiveDemo: (poNumber: string) => void;

  // Inventory Actions
  runElnSync: () => Promise<void>;
  resetElnSync: () => void;
  approveException: (entryId: string) => void;
  correctAndApproveException: (entryId: string, containerId: string, correctedQty: number, unit: string) => void;
  rejectException: (entryId: string, note?: string) => void;
  askChemistException: (entryId: string, memo: string) => void;
  applyCycleCountCorrection: (record: Omit<CycleCountRecord, 'id' | 'timestamp' | 'correctionApplied'>) => void;

  // Global Lineage Modal
  lineageModalData: LineageModalData | null;
  openLineageModal: (data: LineageModalData) => void;
  closeLineageModal: () => void;

  // SOP Impact Compatibility
  standards: ReferenceStandard[];
  methods: AnalyticalMethod[];
  sops: SopChangeRecord[];
  batches: BatchRecord[];
  auditLog: AuditLogEntry[];
  qaDecisions: Record<string, QaDecision>;
  recordQaDecision: (decision: QaDecision) => void;
  selectedStandardId: string | null;
  setSelectedStandardId: (id: string | null) => void;
  activeSimulationSopId: string;
  setActiveSimulationSopId: (id: string) => void;
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'verificationHash'>) => void;

  // Legacy Inventory Compatibility
  inventory: any[];
  deductInventory: (id: string, amount: number) => boolean;
  elnParsedQueue: any[];
  addElnParsedItem: (item: any) => void;
  approveElnItem: (id: string, adjustedQty?: number) => void;
  rejectElnItem: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation: Default to Morphisum Trace module
  const [currentModule, setCurrentModule] = useState<AppModule>('trace');
  const [currentScreen, setCurrentScreen] = useState<string>('trace_control_tower');
  const [currentRole, setCurrentRole] = useState<UserRole>('Lab Coordinator');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // =================== MORPHISUM TRACE STATE ===================
  const [traceBatches, setTraceBatches] = useState<TraceBatchRecord[]>(TRACE_BATCHES);
  const [traceSites] = useState<SiteInfo[]>(SITES_DATA);
  const [stabilityStudies] = useState<StabilityStudy[]>(STABILITY_STUDIES);
  const [retainSamples] = useState<RetainSample[]>(RETAIN_SAMPLES);
  const [peopleDirectory] = useState<Person[]>(PEOPLE_DIRECTORY);
  const [traceAuditLog, setTraceAuditLog] = useState<TraceAuditEntry[]>(TRACE_INITIAL_AUDIT);
  const [traceRole, setTraceRoleState] = useState<TraceUserRole>('CEO');
  const [selectedTraceBatchId, setSelectedTraceBatchId] = useState<string | null>(null);
  const [selectedTraceStageId, setSelectedTraceStageId] = useState<LifecycleStageId | null>(null);
  const [isTraceSearchOpen, setIsTraceSearchOpen] = useState<boolean>(false);
  const [traceFilter, setTraceFilter] = useState<TraceFilterState>({
    project: 'All',
    stage: 'All',
    status: 'All',
    siteId: 'All',
    oebBand: 'All',
    isStuckOnly: false,
    searchKeywords: '',
  });

  // Quality & Investigations State
  const [oosInvestigations] = useState<OosInvestigation[]>(INITIAL_OOS_INVESTIGATIONS);
  const [capaRecords, setCapaRecords] = useState<CapaRecord[]>(INITIAL_CAPA_RECORDS);
  const [auditWalks] = useState<AuditWalkRecord[]>(INITIAL_AUDIT_WALKS);
  const [fishboneAnalyses, setFishboneAnalyses] = useState<FishboneAnalysis[]>(INITIAL_FISHBONE_ANALYSES);
  const [selectedQualityTab, setSelectedQualityTab] = useState<QualityTabId>('overview');
  const [selectedQualitySiteId, setSelectedQualitySiteId] = useState<string>('All');
  const [selectedFishboneId, setSelectedFishboneId] = useState<string>('FISH-001');

  const setTraceRole = (newRole: TraceUserRole) => {
    setTraceRoleState(newRole);
    // Role switcher changes landing view
    if (newRole === 'CEO') {
      setCurrentScreen('trace_control_tower');
    } else if (newRole === 'Project lead') {
      setCurrentScreen('trace_pipeline_board');
    } else if (newRole === 'QA') {
      setCurrentScreen('trace_stuck_bottlenecks');
    } else if (newRole === 'Warehouse manager') {
      setCurrentScreen('trace_site_locations');
    } else if (newRole === 'EHS') {
      setCurrentScreen('trace_site_locations');
    }
    showToast(`Role switched to ${newRole}`);
  };

  const addTraceAuditEntry = (
    action: TraceAuditEntry['action'],
    details: string,
    batchId?: string,
    sourceReference?: string
  ) => {
    const newEntry: TraceAuditEntry = {
      id: `AUD-${String(traceAuditLog.length + 1).padStart(3, '0')}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      user: traceRole === 'CEO' ? 'Dr. Evelyn Reed (CEO)' : traceRole,
      role: traceRole,
      action,
      details,
      batchId,
      sourceReference: sourceReference || 'USER-UI-ACTION',
    };
    setTraceAuditLog((prev) => [newEntry, ...prev]);
  };

  const escalateStuckBatch = (batchId: string, actionNote: string) => {
    setTraceBatches((prev) =>
      prev.map((b) => {
        if (b.id === batchId && b.stuckInfo) {
          return {
            ...b,
            stuckInfo: {
              ...b.stuckInfo,
              nextAction: actionNote,
              escalatedTo: `${traceRole} Escalation Priority`,
            },
          };
        }
        return b;
      })
    );
    addTraceAuditEntry('ESCALATION', `Escalated stuck batch ${batchId}: ${actionNote}`, batchId, 'QMS-ESCALATE');
    showToast(`Escalation logged for ${batchId}`);
  };

  const updateBatchStatus = (batchId: string, newStatus: BatchStatus) => {
    setTraceBatches((prev) =>
      prev.map((b) => {
        if (b.id === batchId) {
          const wasStuck = b.isStuck;
          const isNowStuck = newStatus === 'On hold' ? true : wasStuck && newStatus === 'Quarantine';
          return {
            ...b,
            status: newStatus,
            isStuck: isNowStuck,
          };
        }
        return b;
      })
    );
    addTraceAuditEntry('STATUS_CHANGE', `Updated batch ${batchId} status to ${newStatus}`, batchId, 'MES-STATUS-SYNC');
    showToast(`Updated ${batchId} status to ${newStatus}`);
  };

  const openQualityHub = (tab: QualityTabId, fishboneId?: string, siteId?: string) => {
    setSelectedTraceBatchId(null);
    setCurrentModule('trace');
    setCurrentScreen('trace_quality_hub');
    setSelectedQualityTab(tab);
    if (siteId) {
      setSelectedQualitySiteId(siteId);
    }
    if (fishboneId) {
      setSelectedFishboneId(fishboneId);
    }
  };

  const advanceCapaStatus = (capaId: string, nextStatus: CapaStatus) => {
    const target = capaRecords.find((c) => c.id === capaId);
    setCapaRecords((prev) =>
      prev.map((c) =>
        c.id === capaId
          ? {
              ...c,
              status: nextStatus,
              effectivenessStatus:
                nextStatus === 'Closed' ? 'Effective' : nextStatus === 'Effectiveness Check' ? 'Pending' : c.effectivenessStatus,
            }
          : c
      )
    );
    addTraceAuditEntry(
      'CAPA_UPDATE',
      `Advanced ${capaId} status to ${nextStatus}`,
      target?.batchId,
      target?.sourceRecordId || capaId
    );
    showToast(`${capaId} moved to ${nextStatus}`);
  };

  const toggleFishboneRootCause = (fishboneId: string, category: FishboneCategoryKey, causeId: string) => {
    const target = fishboneAnalyses.find((f) => f.id === fishboneId);
    setFishboneAnalyses((prev) =>
      prev.map((f) => {
        if (f.id !== fishboneId) return f;
        return {
          ...f,
          categories: {
            ...f.categories,
            [category]: f.categories[category].map((item) =>
              item.id === causeId ? { ...item, isRootCause: !item.isRootCause } : item
            ),
          },
        };
      })
    );
    addTraceAuditEntry(
      'FISHBONE_UPDATE',
      `Updated root-cause flag in ${fishboneId} (${category})`,
      target?.batchId,
      fishboneId
    );
  };

  const addFishboneCause = (
    fishboneId: string,
    category: FishboneCategoryKey,
    cause: string,
    evidence: string
  ) => {
    const trimmedCause = cause.trim();
    if (!trimmedCause) return;
    const target = fishboneAnalyses.find((f) => f.id === fishboneId);
    const newId = `c-${Date.now().toString().slice(-5)}`;
    setFishboneAnalyses((prev) =>
      prev.map((f) => {
        if (f.id !== fishboneId) return f;
        return {
          ...f,
          categories: {
            ...f.categories,
            [category]: [
              ...f.categories[category],
              {
                id: newId,
                cause: trimmedCause,
                evidence: evidence.trim() || 'Added during interactive 6M review',
                isRootCause: false,
              },
            ],
          },
        };
      })
    );
    addTraceAuditEntry(
      'FISHBONE_UPDATE',
      `Added ${category} factor to ${fishboneId}: "${trimmedCause}"`,
      target?.batchId,
      fishboneId
    );
    showToast(`Added ${category} factor to ${fishboneId}`);
  };

  const jumpToSopVariation = (sopRecordId: string, sopCode?: string) => {
    setSelectedTraceBatchId(null);
    setActiveSimulationSopId(sopRecordId);
    setCurrentModule('sop_impact');
    setCurrentScreen('simulator');
    showToast(`Opened ${sopCode || sopRecordId} in SOP Variations`);
  };

  // Inventory State
  const [chemicals, setChemicals] = useState<ChemicalInventoryItem[]>(INITIAL_CHEMICALS);
  const [elnEntries, setElnEntries] = useState<SyntheticElnEntry[]>(SYNTHETIC_ELN_ENTRIES);
  const [cycleCounts, setCycleCounts] = useState<CycleCountRecord[]>(INITIAL_CYCLE_COUNTS);
  const [inventoryAuditLog, setInventoryAuditLog] = useState<InventoryAuditLogEntry[]>(INITIAL_INVENTORY_AUDIT_LOG);
  const [selectedChemicalId, setSelectedChemicalId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Order-to-Receipt State (SAP Ariba Integration)
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderRecord[]>(INITIAL_PURCHASE_ORDERS);
  const [notifications, setNotifications] = useState<NotificationRecord[]>(INITIAL_NOTIFICATIONS);
  const [autoReceiveEnabled, setAutoReceiveEnabled] = useState<boolean>(false);
  const [activeNotificationPreview, setActiveNotificationPreview] = useState<NotificationRecord | null>(null);
  const [prefilledPoForReceipt, setPrefilledPoForReceipt] = useState<string | null>(null);

  // Lineage Modal
  const [lineageModalData, setLineageModalData] = useState<LineageModalData | null>(null);

  // SOP Change Impact State (for cross-module navigation)
  const [standards, setStandards] = useState<ReferenceStandard[]>(SYNTHETIC_STANDARDS);
  const [methods] = useState<AnalyticalMethod[]>(SYNTHETIC_METHODS);
  const [sops] = useState<SopChangeRecord[]>(SYNTHETIC_SOPS);
  const [batches] = useState<BatchRecord[]>(SYNTHETIC_BATCHES);
  const [activeSimulationSopId, setActiveSimulationSopId] = useState<string>('SOP-REC-01');
  const [selectedStandardId, setSelectedStandardId] = useState<string | null>(null);
  const [qaDecisions, setQaDecisions] = useState<Record<string, QaDecision>>({
    'SOP-QC-014_RS-0008': {
      standardId: 'RS-0008',
      changeCode: 'SOP-QC-014',
      decision: 'Retain with justification',
      justification: 'Standard RS-0008 (Metformin WS-04) is utilized strictly for UV-Vis spectrophotometric identity and dissolution testing; unaffected by chromatographic mobile phase pH or tailing specifications in SOP-QC-014 Section 6.4.',
      signedBy: 'Rachel Vance',
      signedAt: '2026-10-14 18:24 UTC',
      signatureRole: 'QA Specialist',
      signatureHash: 'SHA256:4a8b...1f99',
    },
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const addInventoryAuditLog = (
    entry: Omit<InventoryAuditLogEntry, 'id' | 'timestamp' | 'verificationHash'>
  ) => {
    const id = `LOG-INV-${String(inventoryAuditLog.length + 1).padStart(3, '0')}`;
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const hash = `SHA256:${Math.random().toString(36).substring(2, 7)}...${Math.random().toString(36).substring(2, 6)}`;
    const newEntry: InventoryAuditLogEntry = {
      ...entry,
      id,
      timestamp,
      verificationHash: hash,
    };
    setInventoryAuditLog((prev) => [newEntry, ...prev]);
  };

  const openLineageModal = (data: LineageModalData) => {
    setLineageModalData(data);
    addInventoryAuditLog({
      user: currentRole === 'Lab Coordinator' ? 'Priya Sharma' : currentRole === 'Scientist' ? 'Marcus Chen' : 'Arthur Pendelton',
      userRole: currentRole,
      action: 'VIEW',
      entityId: data.recordId,
      entityType: 'Container',
      details: `Inspected 21 CFR Part 11 federated source lineage for ${data.recordId} from ${data.system}.`,
      sourceSystem: data.system,
      sourceRecordRef: data.recordId,
    });
  };

  const closeLineageModal = () => {
    setLineageModalData(null);
  };

  // Run ELN Sync: Processes entries step-by-step with live visual feedback
  const runElnSync = async () => {
    setIsSyncing(true);

    // Process all pending entries sequentially
    for (let i = 0; i < elnEntries.length; i++) {
      const entry = elnEntries[i];
      if (entry.status !== 'Pending') continue;

      // Small delay to allow the live feed animation to be seen cleanly
      await new Promise((resolve) => setTimeout(resolve, 80));

      const isHighConfidence = entry.confidence >= 0.85 && !entry.exceptionType;

      if (isHighConfidence && entry.matchedContainerId) {
        // Find matching chemical container
        let beforeVal = 0;
        let afterVal = 0;
        let deductQty = entry.convertedQty !== undefined ? entry.convertedQty : entry.extractedQty;

        setChemicals((prev) =>
          prev.map((c) => {
            if (c.containerId === entry.matchedContainerId) {
              beforeVal = c.quantityRemaining;
              afterVal = Math.max(0, Math.round((c.quantityRemaining - deductQty) * 100) / 100);
              const newStatus = afterVal === 0 ? 'Expired' : afterVal <= c.minThreshold ? 'Low Stock' : c.status;

              const historyItem = {
                id: `DED-${Date.now().toString().slice(-5)}`,
                timestamp: entry.timestamp,
                experimentId: entry.experimentId,
                chemist: entry.chemist,
                rawText: entry.rawText,
                amountDeducted: deductQty,
                unit: entry.convertedUnit || entry.extractedUnit,
                beforeQty: beforeVal,
                afterQty: afterVal,
                confidence: entry.confidence,
                containerId: c.containerId,
              };

              return {
                ...c,
                quantityRemaining: afterVal,
                status: newStatus,
                lastSynced: 'Just now',
                deductionHistory: [historyItem, ...c.deductionHistory],
              };
            }
            return c;
          })
        );

        setElnEntries((prev) =>
          prev.map((e) =>
            e.id === entry.id
              ? {
                  ...e,
                  status: 'Auto-Deducted',
                  beforeStock: beforeVal,
                  afterStock: afterVal,
                }
              : e
          )
        );

        addInventoryAuditLog({
          user: 'Biovia ELN Sync Agent',
          userRole: 'Scientist',
          action: 'AUTO_DEDUCTION',
          entityId: entry.matchedContainerId,
          entityType: 'Container',
          details: `Auto-deducted ${deductQty} ${entry.convertedUnit || entry.extractedUnit} from ${entry.matchedContainerId}. Notebook: "${entry.rawText}" (${entry.chemist}).`,
          beforeValue: `${beforeVal} ${entry.convertedUnit || entry.extractedUnit}`,
          afterValue: `${afterVal} ${entry.convertedUnit || entry.extractedUnit}`,
          sourceSystem: 'ELN',
          sourceRecordRef: entry.experimentId,
        });
      } else {
        // Route to Exceptions Queue
        setElnEntries((prev) =>
          prev.map((e) =>
            e.id === entry.id
              ? {
                  ...e,
                  status: 'In Exception Queue',
                }
              : e
          )
        );

        addInventoryAuditLog({
          user: 'Biovia ELN Sync Agent',
          userRole: 'Scientist',
          action: 'AUTO_DEDUCTION',
          entityId: entry.id,
          entityType: 'ELN_Entry',
          details: `Flagged ambiguous entry "${entry.rawText}" (${entry.chemist}) to Coordinator Exceptions Queue. Reason: ${entry.reason}`,
          beforeValue: 'Unprocessed Free Text',
          afterValue: 'In Exceptions Queue',
          sourceSystem: 'ELN',
          sourceRecordRef: entry.experimentId,
        });
      }
    }

    setIsSyncing(false);
    showToast('ELN Sync complete! 24 entries auto-deducted, 6 routed to Exceptions Queue.');
  };

  // Reset ELN Sync to initial state for testing
  const resetElnSync = () => {
    setChemicals(INITIAL_CHEMICALS);
    setElnEntries(SYNTHETIC_ELN_ENTRIES);
    setCycleCounts(INITIAL_CYCLE_COUNTS);
    setInventoryAuditLog(INITIAL_INVENTORY_AUDIT_LOG);
    showToast('Simulation reset: All 30 ELN entries restored to Pending state.');
  };

  // Approve Exception (1-click match)
  const approveException = (entryId: string) => {
    const entry = elnEntries.find((e) => e.id === entryId);
    if (!entry) return;

    // Pick target container
    const targetChem = chemicals.find(
      (c) =>
        (entry.matchedContainerId && c.containerId === entry.matchedContainerId) ||
        c.name.toLowerCase().includes(entry.parsedChemical.toLowerCase().slice(0, 7)) ||
        c.synonyms.some((s) => s.toLowerCase() === entry.parsedChemical.toLowerCase())
    );

    const deductQty = entry.convertedQty || entry.extractedQty || 50;
    const unit = entry.convertedUnit || entry.extractedUnit || 'mL';

    if (targetChem) {
      const before = targetChem.quantityRemaining;
      const after = Math.max(0, Math.round((before - deductQty) * 100) / 100);

      setChemicals((prev) =>
        prev.map((c) =>
          c.id === targetChem.id
            ? {
                ...c,
                quantityRemaining: after,
                status: after === 0 ? 'Expired' : after <= c.minThreshold ? 'Low Stock' : c.status,
                lastSynced: 'Just now',
                deductionHistory: [
                  {
                    id: `DED-${Date.now().toString().slice(-5)}`,
                    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
                    experimentId: entry.experimentId,
                    chemist: entry.chemist,
                    rawText: entry.rawText,
                    amountDeducted: deductQty,
                    unit: unit,
                    beforeQty: before,
                    afterQty: after,
                    confidence: 1.0,
                    containerId: targetChem.containerId,
                  },
                  ...c.deductionHistory,
                ],
              }
            : c
        )
      );

      setElnEntries((prev) =>
        prev.map((e) =>
          e.id === entryId
            ? {
                ...e,
                status: 'Approved',
                matchedContainerId: targetChem.containerId,
                resolvedBy: 'Priya Sharma (Lead Coordinator)',
                resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
                resolutionNote: `Approved match to ${targetChem.containerId}. Deducted ${deductQty} ${unit}.`,
                beforeStock: before,
                afterStock: after,
              }
            : e
        )
      );

      addInventoryAuditLog({
        user: 'Priya Sharma',
        userRole: 'Lab Coordinator',
        action: 'EXCEPTION_APPROVED',
        entityId: targetChem.containerId,
        entityType: 'Container',
        details: `Coordinator approved suggested match for entry ${entry.id} ("${entry.rawText}"). Deducted ${deductQty} ${unit}.`,
        beforeValue: `${before} ${unit}`,
        afterValue: `${after} ${unit}`,
        sourceSystem: 'ELN',
        sourceRecordRef: entry.experimentId,
      });

      showToast(`Approved match: Deducted ${deductQty} ${unit} from ${targetChem.containerId}`);
    }
  };

  // Correct and Approve Exception
  const correctAndApproveException = (
    entryId: string,
    containerId: string,
    correctedQty: number,
    unit: string
  ) => {
    const entry = elnEntries.find((e) => e.id === entryId);
    if (!entry) return;

    const targetChem = chemicals.find((c) => c.containerId === containerId);
    if (!targetChem) return;

    const before = targetChem.quantityRemaining;
    const after = Math.max(0, Math.round((before - correctedQty) * 100) / 100);

    setChemicals((prev) =>
      prev.map((c) =>
        c.containerId === containerId
          ? {
              ...c,
              quantityRemaining: after,
              status: after === 0 ? 'Expired' : after <= c.minThreshold ? 'Low Stock' : c.status,
              lastSynced: 'Just now',
              deductionHistory: [
                {
                  id: `DED-${Date.now().toString().slice(-5)}`,
                  timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
                  experimentId: entry.experimentId,
                  chemist: entry.chemist,
                  rawText: entry.rawText,
                  amountDeducted: correctedQty,
                  unit: unit,
                  beforeQty: before,
                  afterQty: after,
                  confidence: 1.0,
                  containerId: containerId,
                },
                ...c.deductionHistory,
              ],
            }
          : c
      )
    );

    setElnEntries((prev) =>
      prev.map((e) =>
        e.id === entryId
          ? {
              ...e,
              status: 'Approved',
              matchedContainerId: containerId,
              extractedQty: correctedQty,
              extractedUnit: unit,
              resolvedBy: 'Priya Sharma (Lead Coordinator)',
              resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
              resolutionNote: `Coordinator corrected quantity to ${correctedQty} ${unit} and assigned ${containerId}.`,
              beforeStock: before,
              afterStock: after,
            }
          : e
      )
    );

    addInventoryAuditLog({
      user: 'Priya Sharma',
      userRole: 'Lab Coordinator',
      action: 'EXCEPTION_CORRECTED',
      entityId: containerId,
      entityType: 'Container',
      details: `Coordinator corrected and approved entry ${entry.id}: Assigned ${containerId}, adjusted quantity from "${entry.extractedQty} ${entry.extractedUnit}" to "${correctedQty} ${unit}".`,
      beforeValue: `${before} ${unit}`,
      afterValue: `${after} ${unit}`,
      sourceSystem: 'ELN',
      sourceRecordRef: entry.experimentId,
    });

    showToast(`Corrected & Approved: Deducted ${correctedQty} ${unit} from ${containerId}`);
  };

  // Reject Exception
  const rejectException = (entryId: string, note = 'Invalid/Non-chemical entry rejected by coordinator') => {
    setElnEntries((prev) =>
      prev.map((e) =>
        e.id === entryId
          ? {
              ...e,
              status: 'Rejected',
              resolvedBy: 'Priya Sharma (Lead Coordinator)',
              resolvedAt: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
              resolutionNote: note,
            }
          : e
      )
    );

    addInventoryAuditLog({
      user: 'Priya Sharma',
      userRole: 'Lab Coordinator',
      action: 'EXCEPTION_REJECTED',
      entityId: entryId,
      entityType: 'ELN_Entry',
      details: `Coordinator rejected exception entry ${entryId}. Reason: ${note}`,
      sourceSystem: 'ELN',
      sourceRecordRef: entryId,
    });

    showToast(`Rejected entry ${entryId}`);
  };

  // Ask Chemist
  const askChemistException = (entryId: string, memo: string) => {
    const entry = elnEntries.find((e) => e.id === entryId);
    if (!entry) return;

    setElnEntries((prev) =>
      prev.map((e) =>
        e.id === entryId
          ? {
              ...e,
              resolutionNote: `Sent inquiry to ${entry.chemist}: "${memo}"`,
            }
          : e
      )
    );

    showToast(`Inquiry sent to ${entry.chemist}`);
  };

  // Apply Cycle Count Correction
  const applyCycleCountCorrection = (
    record: Omit<CycleCountRecord, 'id' | 'timestamp' | 'correctionApplied'>
  ) => {
    const id = `CC-${Date.now().toString().slice(-4)}`;
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

    const newCycleCount: CycleCountRecord = {
      ...record,
      id,
      timestamp,
      correctionApplied: true,
    };

    setCycleCounts((prev) => [newCycleCount, ...prev]);

    // Update the physical chemical quantity in inventory
    setChemicals((prev) =>
      prev.map((c) => {
        if (c.containerId === record.containerId) {
          const newStatus =
            record.actualPhysicalQty === 0
              ? 'Expired'
              : record.actualPhysicalQty <= c.minThreshold
              ? 'Low Stock'
              : c.status === 'Expiring Soon'
              ? 'Expiring Soon'
              : 'In Stock';

          return {
            ...c,
            quantityRemaining: record.actualPhysicalQty,
            status: newStatus,
            lastCycleCountDate: timestamp.substring(0, 10),
            lastCycleCountQty: record.actualPhysicalQty,
            lastSynced: 'Just now (Cycle Count)',
          };
        }
        return c;
      })
    );

    addInventoryAuditLog({
      user: record.coordinator,
      userRole: 'Lab Coordinator',
      action: 'CYCLE_COUNT_CORRECTION',
      entityId: record.containerId,
      entityType: 'Cycle_Count',
      details: `Physical cycle count adjustment for ${record.containerId} (${record.chemicalName}): System ${record.systemEstimatedQty} ${record.unit} -> Actual ${record.actualPhysicalQty} ${record.unit} (Variance: ${record.variance > 0 ? '+' : ''}${record.variance} ${record.unit}, ${record.variancePercent.toFixed(1)}%). Reason: ${record.reasonCode}. Notes: ${record.notes || 'None'}`,
      beforeValue: `${record.systemEstimatedQty} ${record.unit}`,
      afterValue: `${record.actualPhysicalQty} ${record.unit}`,
      sourceSystem: 'LIMS',
      sourceRecordRef: id,
    });

    showToast(`Cycle count applied: Corrected ${record.containerId} to ${record.actualPhysicalQty} ${record.unit}`);
  };

  // Receive Goods
  const receiveGoods = (params: {
    poNumber: string;
    quantityReceived: number;
    containerCount: number;
    lotNumber: string;
    expiryDate: string;
    pickupLocation: string;
    condition: GoodsReceiptCondition;
    isPartial: boolean;
    discrepancyNote?: string;
    handlingInstructions: string;
    notificationDraft?: string;
  }) => {
    const po = purchaseOrders.find((p) => p.poNumber === params.poNumber);
    if (!po) return;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const rcvId = `RCV-${po.poNumber.slice(-5)}`;
    const managerName = currentRole === 'Inventory Manager' ? 'Carlos Mendez (Central Store)' : 'Priya Sharma (Lead Coordinator)';

    // 1. Generate Container IDs
    const createdContainerIds: string[] = [];
    const newContainers: ChemicalInventoryItem[] = [];

    const prefix = po.chemicalName.split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) || 'CHEM';
    for (let i = 0; i < params.containerCount; i++) {
      const charSuffix = params.containerCount > 1 ? String.fromCharCode(65 + i) : '';
      const containerId = `CNT-${prefix}-${Date.now().toString().slice(-4)}${charSuffix}`;
      createdContainerIds.push(containerId);

      const containerQty = params.quantityReceived / params.containerCount;
      const newChem: ChemicalInventoryItem = {
        id: `CHEM-${Date.now().toString().slice(-6)}-${i}`,
        containerId: containerId,
        qrCode: `QR:${containerId}:${po.casNumber}:${params.lotNumber}`,
        name: po.chemicalName,
        synonyms: [po.chemicalName, po.chemicalName.split(' ')[0]],
        casNumber: po.casNumber,
        category: po.chemicalName.includes('Standard') || po.chemicalName.includes('Impurity') ? 'Primary Standard' : 'Solvent',
        grade: po.grade,
        supplier: po.supplier,
        lot: params.lotNumber,
        packSize: po.packSize,
        quantityRemaining: containerQty,
        unit: po.unit,
        density: po.unit === 'mL' || po.unit === 'L' ? 0.792 : 1.0,
        minThreshold: containerQty * 0.2,
        storageCondition: po.storageCondition,
        hazardClass: po.hazardClass,
        expiryDate: params.expiryDate,
        labId: 'STORE-01',
        labName: 'Central Stores Staging',
        floor: 1,
        location: params.pickupLocation,
        status: 'In Stock',
        lastCycleCountDate: timestamp.substring(0, 10),
        lastCycleCountQty: containerQty,
        sourceSystem: 'SAP Ariba',
        sourceRecordId: po.poNumber,
        lastSynced: 'Just now (Goods Receipt)',
        poNumber: po.poNumber,
        receivedDate: timestamp,
        receivedBy: managerName,
        deductionHistory: [],
      };
      newContainers.push(newChem);
    }

    // Add containers to inventory
    setChemicals((prev) => [...newContainers, ...prev]);

    // 2. Create Receipt Record
    const receiptData: GoodsReceiptRecord = {
      id: rcvId,
      poNumber: po.poNumber,
      receivedDate: timestamp,
      receivedBy: managerName,
      quantityReceived: params.quantityReceived,
      containerCount: params.containerCount,
      unit: po.unit,
      lotNumber: params.lotNumber,
      expiryDate: params.expiryDate,
      containerIdsCreated: createdContainerIds,
      pickupLocation: params.pickupLocation,
      condition: params.condition,
      isPartial: params.isPartial,
      discrepancyNote: params.discrepancyNote,
      handlingInstructions: params.handlingInstructions,
      notificationDraft: params.notificationDraft || `Your order of ${po.chemicalName} has arrived at ${params.pickupLocation}.`,
      notificationSentAt: timestamp,
    };

    // 3. Update PO status
    const newStatus = params.isPartial ? 'Partially Received' : 'Received';
    setPurchaseOrders((prev) =>
      prev.map((p) =>
        p.poNumber === params.poNumber
          ? {
              ...p,
              status: newStatus,
              receiptData,
            }
          : p
      )
    );

    // 4. Create Notification Record
    const notifId = `NOTIF-${Date.now().toString().slice(-4)}`;
    const pickupPasscode = `PK-${po.requesterName.split(' ')[0].toUpperCase()}-${po.poNumber.slice(-3)}`;
    const newNotification: NotificationRecord = {
      id: notifId,
      poNumber: po.poNumber,
      recipientName: po.requesterName,
      recipientEmail: po.requesterEmail,
      chemicalName: po.chemicalName,
      quantity: `${params.quantityReceived} ${po.unit} (${params.containerCount} x ${po.packSize} ${po.unit})`,
      lotNumber: params.lotNumber,
      pickupLocation: params.pickupLocation,
      pickupCode: pickupPasscode,
      handlingInstructions: params.handlingInstructions,
      emailSubject: `${params.isPartial ? '[PARTIAL] ' : ''}Chemical Arrival Notice: ${po.chemicalName} (${po.poNumber})`,
      emailBody: `Dear ${po.requesterName},\n\nYour chemical order from SAP Ariba (${po.poNumber} / ${po.requisitionId}) has arrived at the Central Store and is staged for pickup.\n\nItem: ${po.chemicalName}\nQuantity: ${params.quantityReceived} ${po.unit}${params.isPartial ? ' (Partial shipment)' : ''}\nLot Number: ${params.lotNumber} (Exp: ${params.expiryDate})\nStaging Location: ${params.pickupLocation}\nPickup Passcode: ${pickupPasscode}\n\nHandling & Safety:\n${params.handlingInstructions}\n\nPlease present this passcode or your employee badge at the handover desk.\n\nBest regards,\nCentral Stores & Chemical Logistics`,
      teamsMessage: `📦 *Chemical Arrived*: Your *${po.chemicalName}* (${params.quantityReceived} ${po.unit}) from ${po.supplier} is ready at *${params.pickupLocation}*. Passcode: *${pickupPasscode}*. ${params.handlingInstructions.split('.')[0]}.`,
      sentAt: timestamp,
      status: 'Delivered',
    };

    setNotifications((prev) => [newNotification, ...prev]);
    setActiveNotificationPreview(newNotification);

    // 5. Audit Log
    addInventoryAuditLog({
      user: managerName,
      userRole: currentRole,
      action: 'GOODS_RECEIVED',
      entityId: po.poNumber,
      entityType: 'GoodsReceipt',
      details: `Goods receipt processed for ${po.poNumber}: Received ${params.quantityReceived} ${po.unit} (${params.containerCount} containers). Assigned location: ${params.pickupLocation}. Containers created: ${createdContainerIds.join(', ')}. Notification dispatched to ${po.requesterName}.`,
      beforeValue: po.status,
      afterValue: newStatus,
      sourceSystem: 'SAP Ariba',
      sourceRecordRef: po.poNumber,
    });

    addInventoryAuditLog({
      user: 'Automated Dispatch Gateway',
      userRole: 'Lab Coordinator',
      action: 'NOTIFICATION_SENT',
      entityId: notifId,
      entityType: 'Notification',
      details: `Dispatched arrival notification to ${po.requesterName} via Email & MS Teams for PO ${po.poNumber}. Pickup code: ${pickupPasscode}.`,
      sourceSystem: 'SAP Ariba',
      sourceRecordRef: po.poNumber,
    });

    showToast(`Goods received! Notification dispatched to ${po.requesterName}.`);
  };

  // Collect Handover
  const collectHandover = (params: {
    poNumber: string;
    collectedBy: string;
    collectedByRole: string;
    notes?: string;
  }) => {
    const po = purchaseOrders.find((p) => p.poNumber === params.poNumber);
    if (!po) return;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const managerName = currentRole === 'Inventory Manager' ? 'Carlos Mendez' : 'Priya Sharma';

    const handoverData: HandoverRecord = {
      id: `HND-${po.poNumber.slice(-5)}`,
      poNumber: po.poNumber,
      collectedAt: timestamp,
      collectedBy: params.collectedBy,
      collectedByRole: params.collectedByRole,
      handedOverBy: managerName,
      pickupLocation: po.receiptData?.pickupLocation || 'Central Store Counter',
      signatureHash: `SHA256:${Math.random().toString(36).substring(2, 7)}...${Math.random().toString(36).substring(2, 6)}`,
      confirmationCode: `CONF-${Math.floor(1000 + Math.random() * 9000)}`,
      notes: params.notes,
    };

    setPurchaseOrders((prev) =>
      prev.map((p) =>
        p.poNumber === params.poNumber
          ? {
              ...p,
              status: 'Collected',
              collectionData: handoverData,
            }
          : p
      )
    );

    // Update location of the created containers to the chemist's lab
    if (po.receiptData?.containerIdsCreated?.length) {
      setChemicals((prev) =>
        prev.map((c) =>
          po.receiptData!.containerIdsCreated.includes(c.containerId)
            ? {
                ...c,
                labName: po.requesterLab,
                location: `Bench Cabinet - Assigned to ${po.requesterName}`,
                lastSynced: 'Just now (Handover to Bench)',
              }
            : c
        )
      );
    }

    addInventoryAuditLog({
      user: managerName,
      userRole: currentRole,
      action: 'HANDOVER_COLLECTED',
      entityId: po.poNumber,
      entityType: 'Handover',
      details: `Handover completed for PO ${po.poNumber}: ${po.chemicalName} released to ${params.collectedBy} (${params.collectedByRole}). Digital signature verified. Stock transferred to ${po.requesterLab}.`,
      beforeValue: po.status,
      afterValue: 'Collected',
      sourceSystem: 'SAP Ariba',
      sourceRecordRef: po.poNumber,
    });

    showToast(`Handover recorded! ${po.chemicalName} marked Collected by ${params.collectedBy}.`);
  };

  // Send Overdue Reminder
  const sendPickupReminder = (poNumber: string) => {
    const po = purchaseOrders.find((p) => p.poNumber === poNumber);
    if (!po) return;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    const notifId = `NOTIF-REM-${Date.now().toString().slice(-4)}`;

    const reminder: NotificationRecord = {
      id: notifId,
      poNumber: po.poNumber,
      recipientName: po.requesterName,
      recipientEmail: po.requesterEmail,
      chemicalName: po.chemicalName,
      quantity: `${po.orderedQty} ${po.unit}`,
      lotNumber: po.receiptData?.lotNumber || 'N/A',
      pickupLocation: po.receiptData?.pickupLocation || 'Central Store',
      pickupCode: `PK-${po.requesterName.split(' ')[0].toUpperCase()}-${po.poNumber.slice(-3)}`,
      handlingInstructions: po.receiptData?.handlingInstructions || 'Please collect promptly.',
      emailSubject: `URGENT REMINDER: Please collect ${po.chemicalName} (${po.poNumber})`,
      emailBody: `Dear ${po.requesterName},\n\nYour chemical order ${po.poNumber} (${po.chemicalName}) arrived at Central Store on ${po.receiptData?.receivedDate || 'earlier'} and is still waiting for collection at ${po.receiptData?.pickupLocation || 'Counter A'}.\n\nPlease arrange pickup today.\n\nBest regards,\nCentral Stores`,
      teamsMessage: `⚠️ *Pickup Reminder*: Your *${po.chemicalName}* (${po.poNumber}) has been waiting at ${po.receiptData?.pickupLocation}. Please collect today!`,
      sentAt: timestamp,
      status: 'Overdue',
      isOverdueReminder: true,
      hoursUncollected: 28,
    };

    setNotifications((prev) => [reminder, ...prev]);
    setActiveNotificationPreview(reminder);

    addInventoryAuditLog({
      user: currentRole === 'Inventory Manager' ? 'Carlos Mendez' : 'Priya Sharma',
      userRole: currentRole,
      action: 'REMINDER_SENT',
      entityId: po.poNumber,
      entityType: 'Notification',
      details: `Dispatched overdue collection reminder to ${po.requesterName} for PO ${po.poNumber}.`,
      sourceSystem: 'SAP Ariba',
      sourceRecordRef: po.poNumber,
    });

    showToast(`Pickup reminder dispatched to ${po.requesterName}!`);
  };

  // Flag Discrepancy
  const flagDiscrepancy = (poNumber: string, condition: GoodsReceiptCondition, note: string) => {
    setPurchaseOrders((prev) =>
      prev.map((p) =>
        p.poNumber === poNumber
          ? {
              ...p,
              notes: `DISCREPANCY FLAGGED: ${condition} - ${note}. ${p.notes || ''}`,
            }
          : p
      )
    );

    addInventoryAuditLog({
      user: currentRole === 'Inventory Manager' ? 'Carlos Mendez' : 'Priya Sharma',
      userRole: currentRole,
      action: 'DISCREPANCY_FLAGGED',
      entityId: poNumber,
      entityType: 'PurchaseOrder',
      details: `Goods receipt discrepancy flagged for ${poNumber}: ${condition}. Manager observation: "${note}". Query routed to Purchasing / Vendor.`,
      sourceSystem: 'SAP Ariba',
      sourceRecordRef: poNumber,
    });

    showToast(`Discrepancy flagged: ${condition}`);
  };

  // Mark notification read
  const markNotificationRead = (notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notifId
          ? { ...n, status: 'Read', readAt: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC' }
          : n
      )
    );
  };

  // Trigger ERP Auto-Receive Demo
  const triggerAutoReceiveDemo = (poNumber: string) => {
    const po = purchaseOrders.find((p) => p.poNumber === poNumber);
    if (!po) return;

    receiveGoods({
      poNumber: po.poNumber,
      quantityReceived: po.orderedQty,
      containerCount: Math.ceil(po.orderedQty / po.packSize),
      lotNumber: `LOT-AUTO-${po.poNumber.slice(-4)}`,
      expiryDate: '2027-12-31',
      pickupLocation: po.isColdChain ? 'Central Store - Cold Room CR-1 (Shelf A1)' : 'Central Store - Staging Counter A',
      condition: 'Intact / Normal',
      isPartial: false,
      handlingInstructions: po.isColdChain
        ? 'COLD-CHAIN 2-8°C: Automatically posted via ERP Goods-Receipt webhook. Collect with insulated pouch.'
        : 'Automated receipt webhook from SAP Ariba ERP event.',
    });

    showToast(`[ERP Webhook Event] Automatically received PO ${po.poNumber} and notified chemist!`);
  };

  // Backward compatibility helper for QA decision
  const recordQaDecision = (decision: QaDecision) => {
    const key = `${decision.changeCode}_${decision.standardId}`;
    setQaDecisions((prev) => ({ ...prev, [key]: decision }));
    showToast(`Decision recorded for ${decision.standardId}`);
  };

  const addAuditLog = (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'verificationHash'>) => {
    // Adapter to inventory audit log
    addInventoryAuditLog({
      user: entry.user,
      userRole: entry.userRole,
      action: entry.action as any,
      entityId: entry.entityId,
      entityType: entry.entityType as any,
      details: entry.details,
      sourceSystem: entry.sourceSystem,
      sourceRecordRef: entry.sourceRecordRef,
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentModule,
        setCurrentModule,
        currentScreen,
        setCurrentScreen,
        currentRole,
        setCurrentRole,
        toastMessage,
        showToast,
        // Morphisum Trace
        traceBatches,
        traceSites,
        stabilityStudies,
        retainSamples,
        peopleDirectory,
        traceAuditLog,
        traceRole,
        setTraceRole,
        selectedTraceBatchId,
        setSelectedTraceBatchId,
        selectedTraceStageId,
        setSelectedTraceStageId,
        isTraceSearchOpen,
        setIsTraceSearchOpen,
        traceFilter,
        setTraceFilter,
        addTraceAuditEntry,
        escalateStuckBatch,
        updateBatchStatus,
        // Quality & Investigations
        oosInvestigations,
        capaRecords,
        auditWalks,
        fishboneAnalyses,
        selectedQualityTab,
        setSelectedQualityTab,
        selectedQualitySiteId,
        setSelectedQualitySiteId,
        selectedFishboneId,
        setSelectedFishboneId,
        openQualityHub,
        advanceCapaStatus,
        toggleFishboneRootCause,
        addFishboneCause,
        jumpToSopVariation,
        chemicals,
        elnEntries,
        cycleCounts,
        inventoryAuditLog,
        selectedChemicalId,
        setSelectedChemicalId,
        isSyncing,
        runElnSync,
        resetElnSync,
        approveException,
        correctAndApproveException,
        rejectException,
        askChemistException,
        applyCycleCountCorrection,
        lineageModalData,
        openLineageModal,
        closeLineageModal,
        standards,
        methods,
        sops,
        batches,
        auditLog: INITIAL_AUDIT_LOG,
        qaDecisions,
        recordQaDecision,
        selectedStandardId,
        setSelectedStandardId,
        activeSimulationSopId,
        setActiveSimulationSopId,
        addAuditLog,
        inventory: chemicals,
        deductInventory: () => true,
        elnParsedQueue: [],
        addElnParsedItem: () => {},
        approveElnItem: () => {},
        rejectElnItem: () => {},
        purchaseOrders,
        notifications,
        autoReceiveEnabled,
        setAutoReceiveEnabled,
        activeNotificationPreview,
        setActiveNotificationPreview,
        prefilledPoForReceipt,
        setPrefilledPoForReceipt,
        receiveGoods,
        collectHandover,
        sendPickupReminder,
        flagDiscrepancy,
        markNotificationRead,
        triggerAutoReceiveDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
