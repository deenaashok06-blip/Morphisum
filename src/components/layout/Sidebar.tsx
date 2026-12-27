import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Boxes,
  AlertTriangle,
  QrCode,
  Search,
  History,
  FlaskConical,
  Zap,
  Layers,
  ArrowRightLeft,
  Sparkles,
  ShoppingCart,
  Package,
  Store,
  UserCheck,
  Building2,
  Activity,
  ShieldCheck,
  GitBranch,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    currentModule,
    setCurrentModule,
    currentScreen,
    setCurrentScreen,
    elnEntries,
    chemicals,
    standards,
    auditLog,
    inventoryAuditLog,
    purchaseOrders,
    traceBatches,
    traceAuditLog,
    oosInvestigations,
    capaRecords,
  } = useApp();

  const pendingExceptionsCount = elnEntries.filter(
    (e) => e.status === 'In Exception Queue' || (e.status === 'Pending' && e.exceptionType)
  ).length;

  const lowStockCount = chemicals.filter(
    (c) => c.status === 'Low Stock' || c.status === 'Expiring Soon'
  ).length;

  const awaitingReceiptCount = purchaseOrders.filter((p) => p.status === 'Shipped').length;
  const readyPickupCount = purchaseOrders.filter(
    (p) => p.status === 'Received' || p.status === 'Partially Received'
  ).length;

  const stuckBatchesCount = traceBatches.filter((b) => b.isStuck).length;
  const openQualityCount =
    oosInvestigations.filter((o) => o.status !== 'Closed').length +
    capaRecords.filter((c) => c.status !== 'Closed').length;

  // MORPHISUM TRACE NAVIGATION
  const traceNavSections = [
    {
      section: 'Lifecycle Visibility',
      items: [
        {
          id: 'trace_control_tower',
          label: 'Executive Control Tower',
          icon: LayoutDashboard,
          badge: `${traceBatches.length} Lots`,
          badgeColor: 'bg-blue-100 text-blue-800 font-bold',
        },
        {
          id: 'trace_pipeline_board',
          label: 'Project Pipeline Board',
          icon: Boxes,
          badge: '3 Projects',
          badgeColor: 'bg-slate-100 text-slate-700 font-semibold',
        },
      ],
    },
    {
      section: 'Bottlenecks & Facilities',
      items: [
        {
          id: 'trace_stuck_bottlenecks',
          label: 'Stuck & Bottlenecks',
          icon: AlertTriangle,
          badge: `${stuckBatchesCount} stuck`,
          badgeColor: 'bg-rose-100 text-rose-800 font-bold',
        },
        {
          id: 'trace_site_locations',
          label: 'Site & Locations Grid',
          icon: Building2,
          badge: '4 Sites + 3PL',
          badgeColor: 'bg-indigo-100 text-indigo-800 font-semibold',
        },
      ],
    },
    {
      section: 'Stages & Compliance',
      items: [
        {
          id: 'trace_quality_hub',
          label: 'Quality & Investigations',
          icon: GitBranch,
          badge: `${openQualityCount} open`,
          badgeColor: openQualityCount > 0 ? 'bg-amber-100 text-amber-800 font-bold' : 'bg-slate-100 text-slate-600',
        },
        {
          id: 'trace_stage_view',
          label: 'Lifecycle Stage Pages',
          icon: Layers,
          badge: '9 Stages',
          badgeColor: 'bg-slate-100 text-slate-700 font-mono',
        },
        {
          id: 'trace_audit',
          label: 'Traceability Audit Trail',
          icon: History,
          badge: `${traceAuditLog.length}`,
          badgeColor: 'bg-slate-100 text-slate-600',
        },
      ],
    },
  ];

  // MORPHISUM INVENTORY NAVIGATION
  const inventoryNavItems = [
    {
      section: 'Chemical Inventory & ELN',
      items: [
        {
          id: 'inv_dashboard',
          label: 'Inventory Dashboard',
          icon: LayoutDashboard,
          badge: `${lowStockCount} alerts`,
          badgeColor: lowStockCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600',
        },
        {
          id: 'inv_registry',
          label: 'Chemical Containers',
          icon: FlaskConical,
          badge: '40 Items',
          badgeColor: 'bg-slate-100 text-slate-700',
        },
        {
          id: 'inv_simulator',
          label: 'ELN Sync Simulator',
          icon: Boxes,
          badge: 'Hero Demo',
          badgeColor: 'bg-blue-100 text-blue-800 font-semibold',
        },
        {
          id: 'inv_exceptions',
          label: 'Exceptions Queue',
          icon: AlertTriangle,
          badge: `${pendingExceptionsCount}`,
          badgeColor: pendingExceptionsCount > 0 ? 'bg-rose-100 text-rose-800 font-bold' : 'bg-slate-100 text-slate-600',
        },
        {
          id: 'inv_cycle_count',
          label: 'Cycle Count & Drift',
          icon: QrCode,
          badge: 'Physical',
          badgeColor: 'bg-slate-100 text-slate-700',
        },
        {
          id: 'inv_scientist',
          label: 'Scientist View',
          icon: Search,
          badge: 'Zero Entry',
          badgeColor: 'bg-emerald-100 text-emerald-800',
        },
      ],
    },
    {
      section: 'Order-to-Receipt (SAP Ariba)',
      items: [
        {
          id: 'inv_orders',
          label: 'My Orders (Ariba)',
          icon: ShoppingCart,
          badge: `${purchaseOrders.length}`,
          badgeColor: 'bg-blue-100 text-blue-800 font-semibold',
        },
        {
          id: 'inv_receipt',
          label: 'Goods Receipt Desk',
          icon: Package,
          badge: `${awaitingReceiptCount} in`,
          badgeColor: awaitingReceiptCount > 0 ? 'bg-amber-100 text-amber-800 font-bold' : 'bg-slate-100 text-slate-600',
        },
        {
          id: 'inv_store_overview',
          label: 'Store Overview',
          icon: Store,
          badge: `${readyPickupCount} staged`,
          badgeColor: readyPickupCount > 0 ? 'bg-cyan-100 text-cyan-800 font-bold' : 'bg-slate-100 text-slate-600',
        },
        {
          id: 'inv_handover',
          label: 'Collection Handover',
          icon: UserCheck,
          badge: `${readyPickupCount} ready`,
          badgeColor: readyPickupCount > 0 ? 'bg-emerald-100 text-emerald-800 font-bold' : 'bg-slate-100 text-slate-600',
        },
      ],
    },
    {
      section: 'GMP Compliance',
      items: [
        {
          id: 'inv_audit',
          label: 'Inventory Audit Trail',
          icon: History,
          badge: `${inventoryAuditLog.length}`,
          badgeColor: 'bg-slate-100 text-slate-600',
        },
      ],
    },
  ];

  // MORPHISUM SOP VARIATIONS NAVIGATION
  const sopNavSections = [
    {
      section: 'SOP Change Impact Layer',
      items: [
        {
          id: 'dashboard',
          label: 'SOP Dashboard',
          icon: LayoutDashboard,
          badge: null,
          badgeColor: '',
        },
        {
          id: 'standards',
          label: 'Standards Register',
          icon: FlaskConical,
          badge: `${standards.length}`,
          badgeColor: 'bg-slate-100 text-slate-700',
        },
        {
          id: 'simulator',
          label: 'Change Impact',
          icon: Zap,
          badge: 'SOP-QC-014',
          badgeColor: 'bg-blue-100 text-blue-800 font-semibold',
        },
        {
          id: 'audit',
          label: 'QA Audit Trail',
          icon: History,
          badge: `${auditLog.length}`,
          badgeColor: 'bg-slate-100 text-slate-700',
        },
      ],
    },
  ];

  const activeSections =
    currentModule === 'trace'
      ? traceNavSections
      : currentModule === 'inventory'
      ? inventoryNavItems
      : sopNavSections;

  return (
    <aside className="w-56 xl:w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 min-h-[calc(100vh-53px)] select-none">
      {/* Navigation Links */}
      <div className="p-3 space-y-4 overflow-y-auto flex-1">
        <div className="px-2 py-1 flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase truncate">
            {currentModule === 'trace'
              ? 'Morphisum Trace'
              : currentModule === 'inventory'
              ? 'Morphisum Inventory'
              : 'Morphisum SOP Variations'}
          </span>
          <span className="text-[11px] font-mono font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
            {currentModule === 'trace' ? 'v3.0' : currentModule === 'inventory' ? 'v2.4' : 'v1.0'}
          </span>
        </div>

        {activeSections.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-1">
            {group.section && (
              <div className="px-2 pt-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 truncate">
                {group.section}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentScreen === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentScreen(item.id as any)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer text-left min-w-0 ${
                      isActive
                        ? 'bg-blue-50 text-blue-800 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[11px] px-1.5 py-0.5 rounded font-mono shrink-0 whitespace-nowrap leading-none ${
                          item.badgeColor || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Switch Module Footer Callout */}
      <div className="p-3.5 border-t border-slate-200 bg-slate-50/70 space-y-2.5">
        <div className="p-2.5 bg-white border border-slate-200 rounded-lg text-xs space-y-1 shadow-2xs">
          <div className="flex items-center gap-1.5 text-slate-800 font-semibold text-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate">Read-Only Layer</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
            Referencing ELN, LIMS, QMS, ERP & MES records without data duplication.
          </p>
        </div>

        <button
          onClick={() => {
            const nextMod =
              currentModule === 'trace'
                ? 'inventory'
                : currentModule === 'inventory'
                ? 'sop_impact'
                : 'trace';
            setCurrentModule(nextMod);
            setCurrentScreen(
              nextMod === 'trace'
                ? 'trace_control_tower'
                : nextMod === 'inventory'
                ? 'inv_dashboard'
                : 'dashboard'
            );
          }}
          className="w-full px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-blue-600" />
          <span>
            Switch to{' '}
            {currentModule === 'trace'
              ? 'Morphisum Inventory'
              : currentModule === 'inventory'
              ? 'Morphisum SOP Variations'
              : 'Morphisum Trace'}
          </span>
        </button>
      </div>
    </aside>
  );
};
