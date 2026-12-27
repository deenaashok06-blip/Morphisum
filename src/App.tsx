import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';

// Morphisum Trace Screens
import { TraceControlTower } from './components/trace/TraceControlTower';
import { ProjectPipelineBoard } from './components/trace/ProjectPipelineBoard';
import { BottlenecksScreen } from './components/trace/BottlenecksScreen';
import { SiteLocationScreen } from './components/trace/SiteLocationScreen';
import { StageViewScreen } from './components/trace/StageViewScreen';
import { TraceAuditTrailScreen } from './components/trace/TraceAuditTrailScreen';
import { QualityInvestigationsScreen } from './components/trace/QualityInvestigationsScreen';
import { WhereIsItSearchModal } from './components/trace/WhereIsItSearchModal';
import { BatchDetailModal } from './components/trace/BatchDetailModal';

// Morphisum Inventory Module Screens
import { InventoryDashboard } from './components/inventory/InventoryDashboard';
import { ElnSyncSimulator } from './components/inventory/ElnSyncSimulator';
import { ExceptionsQueueScreen } from './components/inventory/ExceptionsQueueScreen';
import { CycleCountScreen } from './components/inventory/CycleCountScreen';
import { ScientistView } from './components/inventory/ScientistView';
import { InventoryAuditTrail } from './components/inventory/InventoryAuditTrail';
import { ChemicalContainersScreen } from './components/inventory/ChemicalContainersScreen';
import { ChemicalDetailModal } from './components/inventory/ChemicalDetailModal';

// Morphisum Order-to-Receipt Module Screens
import { MyOrdersScreen } from './components/orders/MyOrdersScreen';
import { GoodsReceiptScreen } from './components/orders/GoodsReceiptScreen';
import { StoreOverviewScreen } from './components/orders/StoreOverviewScreen';
import { HandoverPickupScreen } from './components/orders/HandoverPickupScreen';
import { NotificationPreviewModal } from './components/orders/NotificationPreviewModal';

// Morphisum SOP Variations Module Screens
import { DashboardScreen } from './components/dashboard/DashboardScreen';
import { StandardsRegisterScreen } from './components/standards/StandardsRegisterScreen';
import { ChangeImpactSimulator } from './components/simulator/ChangeImpactSimulator';
import { AuditTrailScreen } from './components/audit/AuditTrailScreen';

// Morphisum Verify Module (Buyer Explorer)
import { VerifyModule } from './components/verify/VerifyModule';

// Common Global Modals
import { LineageModal } from './components/common/LineageModal';
import { CheckCircle2 } from 'lucide-react';

const AppContent: React.FC = () => {
  const { currentModule, currentScreen, toastMessage } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        {currentModule !== 'verify' && <Sidebar />}

        <main className="flex-1 overflow-y-auto">
          {/* Morphisum Trace Module Screens */}
          {currentModule === 'trace' && (
            <>
              {currentScreen === 'trace_control_tower' && <TraceControlTower />}
              {currentScreen === 'trace_pipeline_board' && <ProjectPipelineBoard />}
              {currentScreen === 'trace_stuck_bottlenecks' && <BottlenecksScreen />}
              {currentScreen === 'trace_site_locations' && <SiteLocationScreen />}
              {currentScreen === 'trace_stage_view' && <StageViewScreen />}
              {currentScreen === 'trace_quality_hub' && <QualityInvestigationsScreen />}
              {currentScreen === 'trace_audit' && <TraceAuditTrailScreen />}
            </>
          )}

          {/* Morphisum Inventory Module Screens */}
          {currentModule === 'inventory' && (
            <>
              {(currentScreen === 'inv_dashboard' || currentScreen === 'inv_chemical_detail') && <InventoryDashboard />}
              {currentScreen === 'inv_orders' && <MyOrdersScreen />}
              {currentScreen === 'inv_receipt' && <GoodsReceiptScreen />}
              {currentScreen === 'inv_store_overview' && <StoreOverviewScreen />}
              {currentScreen === 'inv_handover' && <HandoverPickupScreen />}
              {currentScreen === 'inv_simulator' && <ElnSyncSimulator />}
              {currentScreen === 'inv_exceptions' && <ExceptionsQueueScreen />}
              {currentScreen === 'inv_registry' && <ChemicalContainersScreen />}
              {currentScreen === 'inv_cycle_count' && <CycleCountScreen />}
              {currentScreen === 'inv_scientist' && <ScientistView />}
              {currentScreen === 'inv_audit' && <InventoryAuditTrail />}
            </>
          )}

          {/* Morphisum SOP Variations Module Screens */}
          {currentModule === 'sop_impact' && (
            <>
              {currentScreen === 'dashboard' && <DashboardScreen />}
              {currentScreen === 'standards' && <StandardsRegisterScreen />}
              {currentScreen === 'simulator' && <ChangeImpactSimulator />}
              {currentScreen === 'audit' && <AuditTrailScreen />}
            </>
          )}

          {/* Morphisum Verify Module (Buyer Explorer) */}
          {currentModule === 'verify' && <VerifyModule />}
        </main>
      </div>

      {/* Global Trace Modals */}
      <BatchDetailModal />
      <WhereIsItSearchModal />

      {/* Global Inventory Modals */}
      <ChemicalDetailModal />
      <LineageModal />
      <NotificationPreviewModal />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 bg-slate-900 text-white text-xs rounded-xl shadow-lg border border-slate-800 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
