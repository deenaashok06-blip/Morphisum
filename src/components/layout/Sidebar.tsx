import React, { useEffect, useState } from 'react';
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
  ShoppingCart,
  Package,
  Store,
  UserCheck,
  Building2,
  GitBranch,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { MORPHISUM_COLORS } from '../landing/MorphisumAnimatedLogo';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const COLLAPSE_STORAGE_KEY = 'morphisum_sidebar_collapsed';

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen = false,
  onCloseMobile,
}) => {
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

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, String(isCollapsed));
    } catch {
      // Ignore storage restrictions
    }
  }, [isCollapsed]);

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

  type NavItem = {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    meta: string | null;
    alertCount?: number;
    alertTone?: 'danger' | 'warn';
  };

  type NavGroup = {
    section: string;
    items: NavItem[];
  };

  // MORPHISUM TRACE NAVIGATION
  const traceNavSections: NavGroup[] = [
    {
      section: 'Lifecycle Visibility',
      items: [
        {
          id: 'trace_control_tower',
          label: 'Executive Control Tower',
          icon: LayoutDashboard,
          meta: `${traceBatches.length}`,
        },
        {
          id: 'trace_pipeline_board',
          label: 'Project Pipeline Board',
          icon: Boxes,
          meta: '3 proj',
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
          meta: `${stuckBatchesCount}`,
          alertCount: stuckBatchesCount,
          alertTone: 'danger',
        },
        {
          id: 'trace_site_locations',
          label: 'Site & Locations Grid',
          icon: Building2,
          meta: '5 sites',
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
          meta: `${openQualityCount}`,
          alertCount: openQualityCount,
          alertTone: 'warn',
        },
        {
          id: 'trace_stage_view',
          label: 'Lifecycle Stage Pages',
          icon: Layers,
          meta: '9',
        },
        {
          id: 'trace_audit',
          label: 'Traceability Audit Trail',
          icon: History,
          meta: `${traceAuditLog.length}`,
        },
      ],
    },
  ];

  // MORPHISUM INVENTORY NAVIGATION
  const inventoryNavItems: NavGroup[] = [
    {
      section: 'Chemical Inventory & ELN',
      items: [
        {
          id: 'inv_dashboard',
          label: 'Inventory Dashboard',
          icon: LayoutDashboard,
          meta: `${lowStockCount}`,
          alertCount: lowStockCount,
          alertTone: 'warn',
        },
        {
          id: 'inv_registry',
          label: 'Chemical Containers',
          icon: FlaskConical,
          meta: '40',
        },
        {
          id: 'inv_simulator',
          label: 'ELN Sync Simulator',
          icon: Boxes,
          meta: 'Demo',
        },
        {
          id: 'inv_exceptions',
          label: 'Exceptions Queue',
          icon: AlertTriangle,
          meta: `${pendingExceptionsCount}`,
          alertCount: pendingExceptionsCount,
          alertTone: 'danger',
        },
        {
          id: 'inv_cycle_count',
          label: 'Cycle Count & Drift',
          icon: QrCode,
          meta: null,
        },
        {
          id: 'inv_scientist',
          label: 'Scientist View',
          icon: Search,
          meta: null,
        },
      ],
    },
    {
      section: 'Order-to-Receipt (Ariba)',
      items: [
        {
          id: 'inv_orders',
          label: 'My Orders (Ariba)',
          icon: ShoppingCart,
          meta: `${purchaseOrders.length}`,
        },
        {
          id: 'inv_receipt',
          label: 'Goods Receipt Desk',
          icon: Package,
          meta: `${awaitingReceiptCount}`,
          alertCount: awaitingReceiptCount,
          alertTone: 'warn',
        },
        {
          id: 'inv_store_overview',
          label: 'Store Overview',
          icon: Store,
          meta: `${readyPickupCount}`,
        },
        {
          id: 'inv_handover',
          label: 'Collection Handover',
          icon: UserCheck,
          meta: `${readyPickupCount}`,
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
          meta: `${inventoryAuditLog.length}`,
        },
      ],
    },
  ];

  // MORPHISUM SOP VARIATIONS NAVIGATION
  const sopNavSections: NavGroup[] = [
    {
      section: 'SOP Change Impact Layer',
      items: [
        {
          id: 'dashboard',
          label: 'SOP Dashboard',
          icon: LayoutDashboard,
          meta: null,
        },
        {
          id: 'standards',
          label: 'Standards Register',
          icon: FlaskConical,
          meta: `${standards.length}`,
        },
        {
          id: 'simulator',
          label: 'Change Impact',
          icon: Zap,
          meta: 'QC-014',
        },
        {
          id: 'audit',
          label: 'QA Audit Trail',
          icon: History,
          meta: `${auditLog.length}`,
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

  const activeModuleTitle =
    currentModule === 'trace'
      ? 'Morphisum Trace'
      : currentModule === 'inventory'
      ? 'Morphisum Inventory'
      : 'Morphisum SOP Variations';

  const nextMod =
    currentModule === 'trace'
      ? 'inventory'
      : currentModule === 'inventory'
      ? 'sop_impact'
      : 'trace';

  const nextModLabel =
    currentModule === 'trace'
      ? 'Morphisum Inventory'
      : currentModule === 'inventory'
      ? 'Morphisum SOP Variations'
      : 'Morphisum Trace';

  const handleNavClick = (id: string) => {
    setCurrentScreen(id as any);
    if (onCloseMobile) onCloseMobile();
  };

  const handleSwitchModule = () => {
    setCurrentModule(nextMod);
    setCurrentScreen(
      nextMod === 'trace'
        ? 'trace_control_tower'
        : nextMod === 'inventory'
        ? 'inv_dashboard'
        : 'dashboard'
    );
    if (onCloseMobile) onCloseMobile();
  };

  const renderSidebarInner = (collapsed: boolean, isMobileDrawer: boolean) => (
    <div className="flex flex-col justify-between h-full">
      {/* Top Bar + Nav Links */}
      <div className={`p-2.5 ${collapsed ? 'space-y-3' : 'space-y-4'} overflow-y-auto flex-1`}>
        {/* Module Header + Sideways Collapse Control */}
        <div
          className={`flex items-center border-b border-slate-100 pb-2.5 ${
            collapsed ? 'justify-center px-0' : 'justify-between px-2 gap-2'
          }`}
        >
          {!collapsed && (
            <div className="min-w-0">
              <span
                className="text-xs font-bold tracking-tight block truncate"
                style={{ color: MORPHISUM_COLORS.navy }}
              >
                {activeModuleTitle}
              </span>
              <span className="text-[11px] text-slate-400 block truncate">
                Read-only layer
              </span>
            </div>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b2545] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand side panel' : 'Collapse side panel'}
              aria-expanded={!collapsed}
              title={collapsed ? 'Expand side panel' : 'Collapse side panel'}
              className="p-1.5 rounded-lg text-slate-500 hover:text-[#0b2545] hover:bg-[#f2f7f7] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72]"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {activeSections.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-1">
            {!collapsed ? (
              <div className="px-2 pt-1 pb-1 text-[11px] font-semibold text-slate-400 truncate">
                {group.section}
              </div>
            ) : (
              groupIdx > 0 && <div className="mx-2 my-2 border-t border-slate-100" />
            )}

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentScreen === item.id;
                const hasAlert = typeof item.alertCount === 'number' && item.alertCount > 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    title={collapsed ? `${item.label}${item.meta ? ` (${item.meta})` : ''}` : undefined}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative w-full flex items-center rounded-lg text-[13px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72] ${
                      collapsed
                        ? 'justify-center p-2.5'
                        : 'justify-between gap-2 px-2.5 py-2 text-left min-w-0'
                    } ${
                      isActive
                        ? 'bg-[#eaf4f3] text-[#0b2545] font-semibold'
                        : 'text-slate-600 font-medium hover:text-[#0b2545] hover:bg-slate-50'
                    }`}
                  >
                    <div className={`flex items-center ${collapsed ? '' : 'gap-2.5 min-w-0 flex-1'}`}>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#0b7a72]' : 'text-slate-400'
                        }`}
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </div>

                    {!collapsed && item.meta && (
                      <span
                        className={`text-[11px] font-mono tabular-nums shrink-0 whitespace-nowrap leading-none ${
                          hasAlert
                            ? item.alertTone === 'danger'
                              ? 'text-rose-700 font-semibold'
                              : 'text-amber-700 font-semibold'
                            : isActive
                            ? 'text-[#0b7a72] font-semibold'
                            : 'text-slate-400'
                        }`}
                      >
                        {item.meta}
                      </span>
                    )}

                    {collapsed && hasAlert && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                          item.alertTone === 'danger' ? 'bg-rose-600' : 'bg-amber-500'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Switch Control */}
      <div className="p-2.5 border-t border-slate-200/80 bg-[#f8fbfb] space-y-2">
        {!collapsed && (
          <p className="px-2 text-[11px] text-slate-500 leading-relaxed">
            Connected read-only to ELN, LIMS, QMS, ERP &amp; MES records.
          </p>
        )}

        <button
          type="button"
          onClick={handleSwitchModule}
          title={collapsed ? `Switch to ${nextModLabel}` : undefined}
          aria-label={`Switch to ${nextModLabel}`}
          className={`w-full text-xs font-semibold text-[#0b2545] bg-white border border-slate-200/90 hover:border-[#0e8f86]/60 hover:text-[#0b7a72] rounded-lg transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72] ${
            collapsed ? 'p-2.5' : 'px-3 py-2 gap-2'
          }`}
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-[#0b7a72] shrink-0" />
          {!collapsed && <span className="truncate">Switch to {nextModLabel}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sideways-Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-slate-200/80 shrink-0 sticky top-[61px] h-[calc(100vh-61px)] select-none overflow-hidden transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCollapsed ? 'w-[68px]' : 'w-60 xl:w-64'
        }`}
      >
        {renderSidebarInner(isCollapsed, false)}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0b2545]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-white h-full border-r border-slate-200 shadow-lg flex flex-col select-none">
            {renderSidebarInner(false, true)}
          </aside>
        </div>
      )}
    </>
  );
};
