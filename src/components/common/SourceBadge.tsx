import React from 'react';
import { SourceSystem } from '../../types';
import { useApp } from '../../context/AppContext';
import { Database, FileCode, ShieldCheck, ShoppingCart } from 'lucide-react';

interface SourceBadgeProps {
  system: SourceSystem;
  recordId: string;
  lastSynced?: string;
  type?: string;
  title?: string;
  compact?: boolean;
}

export const SourceBadge: React.FC<SourceBadgeProps> = ({
  system,
  recordId,
  lastSynced = 'Just now',
  type = 'Reference Record',
  title = '',
  compact = false,
}) => {
  const { openLineageModal } = useApp();

  const getSystemDetails = () => {
    switch (system) {
      case 'ELN':
        return {
          name: 'Biovia ELN',
          short: 'ELN',
          icon: FileCode,
          badgeColor: 'text-[#0b2545] bg-[#f4f8f8] border-slate-200/90 hover:border-[#0b7a72]/50 hover:bg-[#eaf4f3]',
          textColor: 'text-[#0b7a72]',
        };
      case 'LIMS':
        return {
          name: 'LabWare LIMS',
          short: 'LIMS',
          icon: Database,
          badgeColor: 'text-[#0b7a72] bg-[#f0f9f8] border-[#bfe6e2] hover:border-[#0e8f86] hover:bg-[#e5f4f2]',
          textColor: 'text-[#0b7a72]',
        };
      case 'QMS':
        return {
          name: 'Veeva Vault',
          short: 'QMS',
          icon: ShieldCheck,
          badgeColor: 'text-[#0b2545] bg-slate-50 border-slate-200 hover:border-[#0b2545]/40 hover:bg-slate-100',
          textColor: 'text-[#0b2545]',
        };
      case 'SAP Ariba':
      case 'ERP':
      case 'ERP/WMS':
        return {
          name: 'SAP S/4HANA & WMS',
          short: 'ERP/WMS',
          icon: ShoppingCart,
          badgeColor: 'text-slate-700 bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-slate-100',
          textColor: 'text-slate-600',
        };
      case 'MES':
        return {
          name: 'Emerson Syncade MES',
          short: 'MES',
          icon: Database,
          badgeColor: 'text-[#0b7a72] bg-[#f4f9f8] border-[#bfe6e2] hover:border-[#0e8f86] hover:bg-[#e8f5f3]',
          textColor: 'text-[#0b7a72]',
        };
      default:
        return {
          name: system,
          short: system,
          icon: Database,
          badgeColor: 'text-slate-700 bg-slate-50 border-slate-200 hover:bg-slate-100',
          textColor: 'text-slate-600',
        };
    }
  };

  const sys = getSystemDetails();
  const Icon = sys.icon;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    openLineageModal({
      system,
      recordId,
      type,
      title: title || recordId,
      lastSynced,
    });
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleClick}
        title={`Source: ${sys.name} (${recordId}) · Synced ${lastSynced}. Click to inspect lineage.`}
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono tabular-nums font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${sys.badgeColor}`}
      >
        <Icon className="w-3 h-3 shrink-0 opacity-80" />
        <span>{sys.short}:{recordId}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Click to view 21 CFR Part 11 cross-system lineage & raw source record"
      className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer text-left whitespace-nowrap shrink-0 ${sys.badgeColor}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
      <span className="font-semibold">{sys.short}</span>
      <span className="text-slate-400 font-sans">/</span>
      <span className="font-medium text-[#0b2545]">{recordId}</span>
      <span className="text-slate-500 font-sans text-[11px] ml-0.5">({lastSynced})</span>
    </button>
  );
};
