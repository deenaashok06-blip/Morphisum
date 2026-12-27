import React from 'react';
import { useApp } from '../../context/AppContext';
import { AppModule } from '../../context/AppContext';
import { TraceUserRole } from '../../types/trace';
import {
  Boxes,
  Zap,
  UserCheck,
  FileCode,
  Database,
  Search,
  Activity,
  Layers,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    currentModule,
    setCurrentModule,
    currentScreen,
    setCurrentScreen,
    currentRole,
    setCurrentRole,
    traceRole,
    setTraceRole,
    setIsTraceSearchOpen,
    runElnSync,
    isSyncing,
  } = useApp();

  const handleModuleSwitch = (mod: AppModule) => {
    setCurrentModule(mod);
    if (mod === 'trace') {
      setCurrentScreen('trace_control_tower');
    } else if (mod === 'inventory') {
      setCurrentScreen('inv_dashboard');
    } else if (mod === 'verify') {
      setCurrentScreen('verify_explorer');
    } else {
      setCurrentScreen('dashboard');
    }
  };

  return (
    <header className="flex items-center justify-between gap-2 lg:gap-4 px-3 sm:px-5 py-2.5 bg-white border-b border-slate-200 sticky top-0 z-40 select-none shadow-2xs min-w-0">
      {/* Zone 1: Brand title wordmark & Module Switcher */}
      <div className="flex items-center gap-2.5 lg:gap-3 min-w-0 shrink-0">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            if (currentModule === 'trace') setCurrentScreen('trace_control_tower');
            else if (currentModule === 'inventory') setCurrentScreen('inv_dashboard');
            else if (currentModule === 'verify') setCurrentScreen('verify_explorer');
            else setCurrentScreen('dashboard');
          }}
          className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
            LL
          </div>
          <div className="leading-tight hidden sm:block">
            <span className="font-extrabold text-slate-900 block text-sm whitespace-nowrap">
              {currentModule === 'trace'
                ? 'LabLink Trace'
                : currentModule === 'inventory'
                ? 'LabLink Inventory'
                : currentModule === 'verify'
                ? 'LabLink Verify'
                : 'LabLink SOP'}
            </span>
            <span className="text-[11px] text-slate-500 font-medium block whitespace-nowrap hidden xl:block">
              {currentModule === 'verify' ? 'Buyer Explorer' : 'Pharma Lifecycle Visibility'}
            </span>
          </div>
        </a>

        {/* 4-Module Segmented Selector */}
        <div className="hidden md:flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs shrink-0">
          <button
            onClick={() => handleModuleSwitch('trace')}
            className={`px-2.5 py-1.5 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              currentModule === 'trace'
                ? 'bg-white text-blue-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Trace</span>
            <span className="hidden 2xl:inline text-slate-500 font-medium">(API & DP)</span>
          </button>
          <button
            onClick={() => handleModuleSwitch('inventory')}
            className={`px-2.5 py-1.5 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              currentModule === 'inventory'
                ? 'bg-white text-blue-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Boxes className="w-3.5 h-3.5 shrink-0" />
            <span>Inventory</span>
            <span className="hidden 2xl:inline text-slate-500 font-medium">(Ariba)</span>
          </button>
          <button
            onClick={() => handleModuleSwitch('sop_impact')}
            className={`px-2.5 py-1.5 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              currentModule === 'sop_impact'
                ? 'bg-white text-blue-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5 shrink-0" />
            <span>SOP</span>
            <span className="hidden 2xl:inline text-slate-500 font-medium">Variations</span>
          </button>
          <button
            onClick={() => handleModuleSwitch('verify')}
            className={`px-2.5 py-1.5 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              currentModule === 'verify'
                ? 'bg-white text-blue-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Verify</span>
            <span className="hidden 2xl:inline text-slate-500 font-medium">(Buyer)</span>
          </button>
        </div>
      </div>

      {/* Zone 2: Where-Is-It Search & Live Source Ticker (hidden in buyer-facing Verify) */}
      {currentModule !== 'verify' && (
        <div className="hidden md:flex items-center gap-3 min-w-0">
          <button
            onClick={() => setIsTraceSearchOpen(true)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-800 rounded-lg text-xs font-medium flex items-center gap-2 border border-slate-200 hover:border-blue-300 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="font-semibold">Where-is-it search...</span>
            <kbd className="hidden lg:inline px-1.5 py-0.5 bg-white rounded font-mono text-[11px] text-slate-500 border border-slate-200 leading-none">
              Ctrl+K
            </kbd>
          </button>

          <div className="hidden 2xl:flex items-center gap-2.5 text-[11px] font-mono text-slate-500 border-l border-slate-200 pl-3 whitespace-nowrap shrink-0">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
              <span>ERP Live</span>
            </span>
            <span className="text-slate-300">/</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
              <span>QMS Live</span>
            </span>
            <span className="text-slate-300">/</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
              <span>MES Live</span>
            </span>
          </div>
        </div>
      )}

      {/* Zone 3: Role Switcher (or Buyer View pill on Verify) */}
      <div className="flex items-center gap-2 shrink-0 min-w-0">
        {currentModule === 'verify' ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Buyer Explorer · Read-only</span>
            <span className="sm:hidden">Buyer View</span>
          </span>
        ) : currentModule === 'trace' ? (
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200 min-w-0">
            <UserCheck className="w-3.5 h-3.5 text-blue-600 ml-1 shrink-0" />
            <span className="text-xs font-semibold text-slate-600 hidden xl:inline whitespace-nowrap">Role:</span>
            <select
              value={traceRole}
              onChange={(e) => setTraceRole(e.target.value as TraceUserRole)}
              className="text-xs font-semibold bg-white border border-slate-200 rounded py-1 px-2 text-slate-900 shadow-2xs focus:outline-none cursor-pointer max-w-[175px] sm:max-w-[220px] truncate"
            >
              <option value="CEO">CEO — Evelyn Reed</option>
              <option value="Project lead">Project Lead — Pipeline</option>
              <option value="QA">QA — Rachel Bennett</option>
              <option value="Warehouse manager">Warehouse — Vikram</option>
              <option value="EHS">EHS — Liam Gallagher</option>
            </select>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200 min-w-0">
            <UserCheck className="w-3.5 h-3.5 text-slate-500 ml-1 shrink-0" />
            <span className="text-xs font-medium text-slate-500 hidden xl:inline whitespace-nowrap">Role:</span>
            <select
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value as any)}
              className="text-xs font-semibold bg-white border border-slate-200 rounded py-1 px-2 text-slate-800 shadow-2xs focus:outline-none cursor-pointer max-w-[175px] sm:max-w-[210px] truncate"
            >
              <option value="Lab Coordinator">Lab Coord. (Priya)</option>
              <option value="Scientist">QC Chemist (Marcus)</option>
              <option value="QA">QA Specialist (Rachel)</option>
              <option value="Auditor">Lead Auditor (Arthur)</option>
            </select>
          </div>
        )}

        {/* Global Search Icon for Mobile */}
        {currentModule !== 'verify' && (
          <button
            onClick={() => setIsTraceSearchOpen(true)}
            aria-label="Open Where-is-it Search"
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};
