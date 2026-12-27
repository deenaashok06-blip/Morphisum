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
          badgeColor: 'text-indigo-700 bg-indigo-50/80 border-indigo-200/80 hover:bg-indigo-100/80',
          textColor: 'text-indigo-600',
        };
      case 'LIMS':
        return {
          name: 'LabWare LIMS',
          short: 'LIMS',
          icon: Database,
          badgeColor: 'text-cyan-800 bg-cyan-50/80 border-cyan-200/80 hover:bg-cyan-100/80',
          textColor: 'text-cyan-600',
        };
      case 'QMS':
        return {
          name: 'Veeva Vault',
          short: 'QMS',
          icon: ShieldCheck,
          badgeColor: 'text-purple-800 bg-purple-50/80 border-purple-200/80 hover:bg-purple-100/80',
          textColor: 'text-purple-600',
        };
      case 'SAP Ariba':
      case 'ERP':
      case 'ERP/WMS':
        return {
          name: 'SAP S/4HANA & WMS',
          short: 'ERP/WMS',
          icon: ShoppingCart,
          badgeColor: 'text-amber-800 bg-amber-50/80 border-amber-200/80 hover:bg-amber-100/80',
          textColor: 'text-amber-600',
        };
      case 'MES':
        return {
          name: 'Emerson Syncade MES',
          short: 'MES',
          icon: Database,
          badgeColor: 'text-emerald-800 bg-emerald-50/80 border-emerald-200/80 hover:bg-emerald-100/80',
          textColor: 'text-emerald-600',
        };
      default:
        return {
          name: system,
          short: system,
          icon: Database,
          badgeColor: 'text-slate-700 bg-slate-100 border-slate-200',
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
        onClick={handleClick}
        title={`Source: ${sys.name} (${recordId}) · Synced ${lastSynced}. Click to inspect lineage.`}
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono font-medium rounded border transition-colors cursor-pointer ${sys.badgeColor}`}
      >
        <Icon className="w-3 h-3 shrink-0" />
        <span>{sys.short}:{recordId}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      title="Click to view 21 CFR Part 11 cross-system lineage & raw source record"
      className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs font-mono rounded border transition-colors cursor-pointer text-left ${sys.badgeColor}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span className="font-semibold">{sys.short}</span>
      <span className="text-slate-500 font-sans">/</span>
      <span className="font-medium text-slate-800">{recordId}</span>
      <span className="text-slate-400 font-sans text-[11px] ml-1">({lastSynced})</span>
    </button>
  );
};
