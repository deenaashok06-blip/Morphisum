import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  ShieldAlert,
  AlertTriangle,
  Snowflake,
  Flame,
  CheckCircle2,
  MapPin,
  Boxes,
  Layers,
  Thermometer,
  Lock,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { TraceBatchRecord } from '../../types/trace';

export const SiteLocationScreen: React.FC = () => {
  const {
    traceSites,
    traceBatches,
    stabilityStudies,
    setSelectedTraceBatchId,
    traceRole,
  } = useApp();

  const [selectedSiteId, setSelectedSiteId] = useState<string>('site-rd');
  const [filterOebMismatchOnly, setFilterOebMismatchOnly] = useState<boolean>(traceRole === 'EHS');

  const currentSite = traceSites.find((s) => s.id === selectedSiteId) || traceSites[0];

  // Compute all batches at this site
  const siteBatches = traceBatches.filter((b) => b.currentLocation.siteId === currentSite.id);

  // OEB containment checks: Flag any batch where b.oebBand > room.maxOebBand
  const getBatchContainmentIssue = (batch: TraceBatchRecord, roomMaxOeb?: number) => {
    if (!roomMaxOeb) return false;
    return batch.oebBand > roomMaxOeb;
  };

  // Site-wide summary
  const warehouseBatches = siteBatches.filter(
    (b) =>
      b.currentLocation.locationType === 'api_warehouse' ||
      b.currentLocation.locationType === 'raw_starting_warehouse' ||
      b.currentLocation.locationType === 'finished_goods_warehouse' ||
      b.currentLocation.locationType === 'distribution_depot'
  );

  const quarantineBatches = siteBatches.filter(
    (b) =>
      b.status === 'Quarantine' ||
      b.currentLocation.locationType === 'quarantine_zone' ||
      b.currentLocation.locationType === 'rejected_cage'
  );

  const siteStabilityStudies = stabilityStudies.filter((s) => {
    return currentSite.buildings.some((bld) =>
      bld.floors.some((fl) => fl.rooms.some((rm) => rm.id === s.chamberId))
    );
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-150">
      {/* Header and Site Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              Facility & Containment Architecture
            </span>
            {traceRole === 'EHS' && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 bg-rose-100 px-2 py-0.5 rounded border border-rose-300">
                EHS Containment Priority Mode
              </span>
            )}
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Site & Facility Location Grid</span>
          </h1>
          <p className="text-xs text-slate-500">
            Physical room inventory, OEB engineering barrier ratings, warehouse stock, and stability chambers.
          </p>
        </div>

        {/* EHS Mismatch Toggle */}
        <button
          onClick={() => setFilterOebMismatchOnly(!filterOebMismatchOnly)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer self-start sm:self-auto ${
            filterOebMismatchOnly
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Flag OEB Containment Mismatches</span>
        </button>
      </div>

      {/* Site Switcher Horizontal Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {traceSites.map((site) => {
          const isSelected = site.id === currentSite.id;
          const count = traceBatches.filter((b) => b.currentLocation.siteId === site.id).length;
          const hasStuck = traceBatches.some(
            (b) => b.currentLocation.siteId === site.id && b.isStuck
          );

          return (
            <button
              key={site.id}
              onClick={() => setSelectedSiteId(site.id)}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2.5 ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <Building2 className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
              <div className="text-left">
                <span className="block leading-tight">{site.name.split(' ')[0]} {site.type}</span>
                <span className={`text-[11px] font-mono font-normal block ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                  {site.city} · {count} lots
                </span>
              </div>
              {hasStuck && (
                <span className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-amber-300' : 'bg-rose-500'}`}></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Site KPI Cards: Warehouse, Quarantine, Stability */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Warehouse Card */}
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium block">Warehouses & Depots</span>
            <span className="text-2xl font-bold font-mono text-slate-900">
              {warehouseBatches.length} <span className="text-xs font-normal text-slate-400">stored</span>
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Raw materials, intermediates & final goods
            </span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-700 rounded-xl">
            <Boxes className="w-5 h-5" />
          </div>
        </div>

        {/* Quarantine Card */}
        <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-amber-800 font-bold block">Quarantine Holding</span>
            <span className="text-2xl font-bold font-mono text-amber-900">
              {quarantineBatches.length} <span className="text-xs font-normal text-amber-700">held</span>
            </span>
            <span className="text-[11px] text-amber-800 block mt-0.5 font-medium">
              Awaiting QC testing or QA release
            </span>
          </div>
          <div className="p-3 bg-amber-100 text-amber-800 rounded-xl">
            <Lock className="w-5 h-5" />
          </div>
        </div>

        {/* Stability Chambers Card */}
        <div className="p-4 bg-purple-50/60 rounded-xl border border-purple-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-purple-900 font-bold block">Stability Chambers</span>
            <span className="text-2xl font-bold font-mono text-purple-950">
              {siteStabilityStudies.length} <span className="text-xs font-normal text-purple-800">studies</span>
            </span>
            <span className="text-[11px] text-purple-800 block mt-0.5">
              {siteStabilityStudies.some((s) => s.hasExcursion)
                ? '⚡ 1 Chamber Excursion Active'
                : 'All chambers in environmental spec'}
            </span>
          </div>
          <div className="p-3 bg-purple-100 text-purple-800 rounded-xl">
            <Thermometer className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Building & Room Visual Grid */}
      <div className="space-y-6">
        {currentSite.buildings.map((building) => (
          <div key={building.name} className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  {building.name}
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {building.floors.length} Floors
              </span>
            </div>

            <div className="p-5 space-y-6">
              {building.floors.map((floor) => (
                <div key={floor.floor} className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-1 text-xs font-bold text-slate-600 uppercase tracking-wide">
                    <span>{floor.floor}</span>
                  </div>

                  {/* Rooms Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {floor.rooms.map((room) => {
                      // Find batches in this room
                      const roomBatches = siteBatches.filter((b) =>
                        b.currentLocation.room.includes(room.id) ||
                        b.currentLocation.room.includes(room.name)
                      );

                      // Check for containment mismatch
                      const hasContainmentMismatch = roomBatches.some((b) =>
                        getBatchContainmentIssue(b, room.maxOebBand)
                      );

                      if (filterOebMismatchOnly && !hasContainmentMismatch) {
                        return null;
                      }

                      return (
                        <div
                          key={room.id}
                          className={`p-3.5 rounded-xl border transition-all ${
                            hasContainmentMismatch
                              ? 'bg-rose-50/90 border-rose-400 ring-2 ring-rose-500/30'
                              : room.isExcursion
                              ? 'bg-amber-50/80 border-amber-300'
                              : 'bg-slate-50/70 border-slate-200'
                          }`}
                        >
                          {/* Room Header */}
                          <div className="flex items-start justify-between gap-2 mb-2 min-w-0">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-mono font-bold text-xs text-slate-900">
                                  {room.id}
                                </span>
                                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 leading-none whitespace-nowrap">
                                  Max OEB {room.maxOebBand}
                                </span>
                              </div>
                              <h4 className="text-xs font-bold text-slate-800 break-words mt-0.5">
                                {room.name}
                              </h4>
                            </div>

                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200 shrink-0 whitespace-nowrap">
                              {roomBatches.length} {roomBatches.length === 1 ? 'lot' : 'lots'}
                            </span>
                          </div>

                          {/* Environmental Condition */}
                          <div className="text-[11px] font-mono text-slate-500 mb-2 flex items-center gap-1.5 min-w-0">
                            <Thermometer className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{room.tempCondition}</span>
                          </div>

                          {/* Excursion Warning */}
                          {room.isExcursion && (
                            <div className="p-2 mb-2 bg-amber-100 text-amber-900 rounded-lg text-[11px] font-mono border border-amber-300 break-words">
                              <strong>⚡ Excursion:</strong> {room.excursionNote}
                            </div>
                          )}

                          {/* Containment Violation Callout */}
                          {hasContainmentMismatch && (
                            <div className="p-2.5 mb-2 bg-rose-600 text-white rounded-lg text-xs font-bold flex items-start gap-1.5 shadow-xs">
                              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <span>EHS CONTAINMENT VIOLATION</span>
                                <span className="block font-normal text-[11px] text-rose-100 leading-snug mt-0.5">
                                  Batch OEB exceeds room rating (Max OEB {room.maxOebBand}). Transfer to barrier isolator required.
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Batches Chips in Room */}
                          <div className="space-y-1.5 pt-1.5 border-t border-slate-200/60">
                            {roomBatches.length === 0 ? (
                              <span className="text-[11px] text-slate-400 font-mono block py-1 text-center">
                                Vacant / No active lots
                              </span>
                            ) : (
                              roomBatches.map((b) => {
                                const isMismatch = getBatchContainmentIssue(b, room.maxOebBand);

                                return (
                                  <button
                                    key={b.id}
                                    onClick={() => setSelectedTraceBatchId(b.id)}
                                    className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 min-w-0 ${
                                      isMismatch
                                        ? 'bg-rose-100 text-rose-950 border-rose-300 font-bold'
                                        : b.isStuck
                                        ? 'bg-rose-50 text-rose-900 border-rose-200'
                                        : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400'
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <span className="font-mono font-bold block text-[11px] truncate">
                                        {b.id}
                                      </span>
                                      <span className="text-[11px] text-slate-600 truncate block">
                                        {b.materialName}
                                      </span>
                                    </div>

                                    <div className="text-right shrink-0">
                                      <span
                                        className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded inline-block leading-none whitespace-nowrap ${
                                          b.oebBand >= 4 ? 'bg-rose-200 text-rose-900' : 'bg-slate-100 text-slate-700'
                                        }`}
                                      >
                                        OEB {b.oebBand}
                                      </span>
                                      <span className="text-[11px] text-slate-500 font-mono block mt-0.5 whitespace-nowrap">
                                        {b.quantity} {b.unit}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
