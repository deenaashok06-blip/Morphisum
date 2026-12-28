import React from 'react';
import { useApp } from '../../context/AppContext';
import { AppModule } from '../../context/AppContext';
import { TraceUserRole } from '../../types/trace';
import {
  Boxes,
  Zap,
  UserCheck,
  Search,
  Activity,
  ShieldCheck,
  Menu,
  ArrowLeft,
} from 'lucide-react';
import { MorphisumMark, MORPHISUM_COLORS } from '../landing/MorphisumAnimatedLogo';

interface HeaderProps {
  onReturnHome?: () => void;
  onGoBack?: () => void;
  canGoBack?: boolean;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onReturnHome,
  onGoBack,
  canGoBack = false,
  onToggleMobileMenu,
}) => {
  const {
    currentModule,
    setCurrentModule,
    setCurrentScreen,
    currentRole,
    setCurrentRole,
    traceRole,
    setTraceRole,
    setIsTraceSearchOpen,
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
    <header className="flex items-center justify-between gap-3 lg:gap-6 px-3 sm:px-5 h-[61px] bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 select-none min-w-0">
      {/* Zone 1: Mobile Menu + Brand Wordmark + 4-Module Switcher */}
      <div className="flex items-center gap-2.5 lg:gap-4 min-w-0 shrink-0">
        {currentModule !== 'verify' && onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-[#0b2545] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            if (onReturnHome) {
              onReturnHome();
              return;
            }
            if (currentModule === 'trace') setCurrentScreen('trace_control_tower');
            else if (currentModule === 'inventory') setCurrentScreen('inv_dashboard');
            else if (currentModule === 'verify') setCurrentScreen('verify_explorer');
            else setCurrentScreen('dashboard');
          }}
          title={onReturnHome ? 'Back to Morphisum landing page' : undefined}
          className="whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72] rounded"
        >
          <MorphisumMark className="h-5 w-auto shrink-0" />
          <span className="text-[17px] font-extrabold tracking-[-0.03em] leading-none">
            <span style={{ color: MORPHISUM_COLORS.navy }}>Morph</span>
            <span style={{ color: MORPHISUM_COLORS.tealDeep }}>isum</span>
          </span>
        </a>

        {onGoBack && (
          <button
            type="button"
            onClick={onGoBack}
            aria-label={canGoBack ? 'Go back to previous view' : 'Back to home'}
            title={canGoBack ? 'Go back to previous view' : 'Back to landing page'}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#0b2545] hover:bg-[#eaf4f3] border border-slate-200/80 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b7a72]"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Back</span>
          </button>
        )}

        {/* 4-Module Segmented Control */}
        <div className="hidden md:flex items-center p-0.5 bg-[#f2f6f6] rounded-lg border border-slate-200/80 text-xs shrink-0">
          <button
            type="button"
            onClick={() => handleModuleSwitch('trace')}
            className={`px-2.5 py-1.5 rounded-md font-semibold transition-all duration-150 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              currentModule === 'trace'
                ? 'bg-white text-[#0b2545] shadow-2xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Activity
              className={`w-3.5 h-3.5 shrink-0 ${
                currentModule === 'trace' ? 'text-[#0b7a72]' : 'text-slate-400'
              }`}
            />
            <span>Trace</span>
          </button>
          <button
            type="button"
            onClick={() => handleModuleSwitch('inventory')}
            className={`px-2.5 py-1.5 rounded-md font-semibold transition-all duration-150 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              currentModule === 'inventory'
                ? 'bg-white text-[#0b2545] shadow-2xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Boxes
              className={`w-3.5 h-3.5 shrink-0 ${
                currentModule === 'inventory' ? 'text-[#0b7a72]' : 'text-slate-400'
              }`}
            />
            <span>Inventory</span>
          </button>
          <button
            type="button"
            onClick={() => handleModuleSwitch('sop_impact')}
            className={`px-2.5 py-1.5 rounded-md font-semibold transition-all duration-150 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              currentModule === 'sop_impact'
                ? 'bg-white text-[#0b2545] shadow-2xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Zap
              className={`w-3.5 h-3.5 shrink-0 ${
                currentModule === 'sop_impact' ? 'text-[#0b7a72]' : 'text-slate-400'
              }`}
            />
            <span>SOP</span>
            <span className="hidden xl:inline">Variations</span>
          </button>
          <button
            type="button"
            onClick={() => handleModuleSwitch('verify')}
            className={`px-2.5 py-1.5 rounded-md font-semibold transition-all duration-150 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              currentModule === 'verify'
                ? 'bg-white text-[#0b7a72] shadow-2xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <ShieldCheck
              className={`w-3.5 h-3.5 shrink-0 ${
                currentModule === 'verify' ? 'text-[#0b7a72]' : 'text-slate-400'
              }`}
            />
            <span>Verify</span>
          </button>
        </div>
      </div>

      {/* Zone 2: Where-Is-It Search (hidden in buyer-facing Verify) */}
      {currentModule !== 'verify' && (
        <div className="hidden md:flex items-center min-w-0">
          <button
            type="button"
            onClick={() => setIsTraceSearchOpen(true)}
            className="px-3 py-1.5 bg-[#f6f9f9] hover:bg-[#eaf4f3] text-slate-600 hover:text-[#0b2545] rounded-lg text-xs font-medium flex items-center gap-2 border border-slate-200/80 hover:border-[#0e8f86]/50 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="w-3.5 h-3.5 text-[#0b7a72] shrink-0" />
            <span>Where-is-it search...</span>
            <kbd className="hidden lg:inline px-1.5 py-0.5 bg-white rounded font-mono text-[11px] text-slate-500 border border-slate-200 leading-none">
              Ctrl+K
            </kbd>
          </button>
        </div>
      )}

      {/* Zone 3: Role Switcher (or Buyer View label on Verify) */}
      <div className="flex items-center gap-2 shrink-0 min-w-0">
        {currentModule === 'verify' ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#eaf4f3] text-[#0b7a72] text-xs font-semibold whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Buyer Explorer · Read-only</span>
            <span className="sm:hidden">Buyer View</span>
          </span>
        ) : currentModule === 'trace' ? (
          <div className="flex items-center gap-1.5 bg-[#f6f9f9] p-1 rounded-lg border border-slate-200/80 min-w-0">
            <UserCheck className="w-3.5 h-3.5 text-[#0b7a72] ml-1 shrink-0" />
            <span className="text-xs font-medium text-slate-500 hidden xl:inline whitespace-nowrap">
              Role:
            </span>
            <select
              value={traceRole}
              onChange={(e) => setTraceRole(e.target.value as TraceUserRole)}
              className="text-xs font-semibold bg-white border border-slate-200/80 rounded py-1 px-2 text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72] cursor-pointer max-w-[175px] sm:max-w-[215px] truncate"
            >
              <option value="CEO">CEO — Evelyn Reed</option>
              <option value="Project lead">Project Lead — Pipeline</option>
              <option value="QA">QA — Rachel Bennett</option>
              <option value="Warehouse manager">Warehouse — Vikram</option>
              <option value="EHS">EHS — Liam Gallagher</option>
            </select>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 bg-[#f6f9f9] p-1 rounded-lg border border-slate-200/80 min-w-0">
            <UserCheck className="w-3.5 h-3.5 text-slate-500 ml-1 shrink-0" />
            <span className="text-xs font-medium text-slate-500 hidden xl:inline whitespace-nowrap">
              Role:
            </span>
            <select
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value as any)}
              className="text-xs font-semibold bg-white border border-slate-200/80 rounded py-1 px-2 text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b7a72] cursor-pointer max-w-[175px] sm:max-w-[210px] truncate"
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
            type="button"
            onClick={() => setIsTraceSearchOpen(true)}
            aria-label="Open Where-is-it Search"
            className="md:hidden p-2 text-slate-600 hover:text-[#0b2545] hover:bg-slate-100 rounded-lg cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};
