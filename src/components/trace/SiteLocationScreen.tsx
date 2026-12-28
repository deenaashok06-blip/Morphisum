import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  ShieldAlert,
  Boxes,
  Thermometer,
  Lock,
} from 'lucide-react';
import { TraceBatchRecord } from '../../types/trace';
import { MORPHISUM_COLORS } from '../landing/MorphisumAnimatedLogo';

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

  const siteBatches = traceBatches.filter((b) => b.currentLocation.siteId === currentSite.id);

  const getBatchContainmentIssue = (batch: TraceBatchRecord, roomMaxOeb?: number) => {
    if (!roomMaxOeb) return false;
    return batch.oebBand > roomMaxOeb;
  };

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

  const siteStabilityStudies = stabilityStudies.filter((s) =>
    currentSite.buildings.some((bld) =>
      bld.floors.some((fl) => fl.rooms.some((rm) => rm.id === s.chamberId))
    )
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Morphisum Trace</span>
            <span aria-hidden="true">·</span>
            <span>Facility &amp; containment grid</span>
            {traceRole === 'EHS' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-rose-700 font-semibold">EHS priority mode</span>
              </>
            )}
          </div>
          <h1
            className="text-xl sm:text-2xl font-bold tracking-[-0.02em]"
            style={{ color: MORPHISUM_COLORS.navy }}
          >
            Site &amp; facility location grid
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Physical room inventory, OEB engineering barrier ratings, warehouse stock, and stability chambers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFilterOebMismatchOnly(!filterOebMismatchOnly)}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap ${
            filterOebMismatchOnly
              ? 'bg-rose-700 text-white'
              : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Flag OEB containment mismatches</span>
        </button>
      </div>

      {/* Site Switcher Segmented Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {traceSites.map((site) => {
          const isSelected = site.id === currentSite.id;
          const count = traceBatches.filter((b) => b.currentLocation.siteId === site.id).length;
          const hasStuck = traceBatches.some(
            (b) => b.currentLocation.siteId === site.id && b.isStuck
          );

          return (
            <button
              type="button"
              key={site.id}
              onClick={() => setSelectedSiteId(site.id)}
              className={`px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2.5 ${
                isSelected
                  ? 'text-white border-[#0b2545]'
                  : 'bg-white text-slate-700 border-slate-200/80 hover:border-[#0b2545]/30'
              }`}
              style={isSelected ? { backgroundColor: MORPHISUM_COLORS.navy } : undefined}
            >
              <Building2 className={`w-4 h-4 ${isSelected ? 'text-[#bfe6e2]' : 'text-slate-400'}`} />
              <div className="text-left">
                <span className="block leading-tight">
                  {site.name.split(' ')[0]} {site.type}
                </span>
                <span
                  className={`text-[11px] font-mono tabular-nums font-normal block ${
                    isSelected ? 'text-[#d9e5f0]' : 'text-slate-500'
                  }`}
                >
                  {site.city} · {count} lots
                </span>
              </div>
              {hasStuck && (
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isSelected ? 'bg-amber-300' : 'bg-rose-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Site KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200/80 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs text-slate-500 block">Warehouses &amp; depots</span>
            <span
              className="text-2xl font-bold font-mono tabular-nums"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              {warehouseBatches.length}{' '}
              <span className="text-xs font-sans font-normal text-slate-500">stored</span>
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Raw materials, intermediates &amp; final goods
            </span>
          </div>
          <Boxes className="w-5 h-5 text-[#0b7a72] shrink-0" />
        </div>

        <div className="p-4 bg-white rounded-xl border border-amber-200 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs text-amber-800 font-medium block">Quarantine holding</span>
            <span className="text-2xl font-bold font-mono tabular-nums text-amber-900">
              {quarantineBatches.length}{' '}
              <span className="text-xs font-sans font-normal text-amber-700">held</span>
            </span>
            <span className="text-[11px] text-amber-800 block mt-0.5">
              Awaiting QC testing or QA release
            </span>
          </div>
          <Lock className="w-5 h-5 text-amber-600 shrink-0" />
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200/80 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs text-slate-500 block">Stability chambers</span>
            <span
              className="text-2xl font-bold font-mono tabular-nums"
              style={{ color: MORPHISUM_COLORS.navy }}
            >
              {siteStabilityStudies.length}{' '}
              <span className="text-xs font-sans font-normal text-slate-500">studies</span>
            </span>
            <span className="text-[11px] text-slate-600 block mt-0.5">
              {siteStabilityStudies.some((s) => s.hasExcursion)
                ? '1 chamber excursion active'
                : 'All chambers within environmental spec'}
            </span>
          </div>
          <Thermometer className="w-5 h-5 text-[#0b7a72] shrink-0" />
        </div>
      </div>

      {/* Building & Room Grid */}
      <div className="space-y-6">
        {currentSite.buildings.map((building) => (
          <div
            key={building.name}
            className="bg-white rounded-xl border border-slate-200/80 overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-[#f8fbfb] border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0b7a72]" />
                <h2
                  className="text-sm font-bold tracking-tight"
                  style={{ color: MORPHISUM_COLORS.navy }}
                >
                  {building.name}
                </h2>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {building.floors.length} floors
              </span>
            </div>

            <div className="p-5 space-y-6">
              {building.floors.map((floor) => (
                <div key={floor.floor} className="space-y-3">
                  <div className="border-b border-slate-100 pb-1.5 text-xs font-semibold text-slate-500">
                    {floor.floor}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {floor.rooms.map((room) => {
                      const roomBatches = siteBatches.filter(
                        (b) =>
                          b.currentLocation.room.includes(room.id) ||
                          b.currentLocation.room.includes(room.name)
                      );

                      const hasContainmentMismatch = roomBatches.some((b) =>
                        getBatchContainmentIssue(b, room.maxOebBand)
                      );

                      if (filterOebMismatchOnly && !hasContainmentMismatch) {
                        return null;
                      }

                      return (
                        <div
                          key={room.id}
                          className={`p-4 rounded-xl border transition-colors ${
                            hasContainmentMismatch
                              ? 'bg-rose-50/60 border-rose-300'
                              : room.isExcursion
                              ? 'bg-amber-50/50 border-amber-200'
                              : 'bg-[#f8fbfb] border-slate-200/80'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-2 min-w-0">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono tabular-nums">
                                <span
                                  className="font-bold"
                                  style={{ color: MORPHISUM_COLORS.navy }}
                                >
                                  {room.id}
                                </span>
                                <span className="text-slate-400">·</span>
                                <span className="text-slate-600 text-[11px]">
                                  Max OEB {room.maxOebBand}
                                </span>
                              </div>
                              <h3 className="text-xs font-semibold text-slate-900 break-words mt-0.5">
                                {room.name}
                              </h3>
                            </div>

                            <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0 whitespace-nowrap">
                              {roomBatches.length} {roomBatches.length === 1 ? 'lot' : 'lots'}
                            </span>
                          </div>

                          <div className="text-[11px] font-mono text-slate-500 mb-2.5 flex items-center gap-1.5 min-w-0">
                            <Thermometer className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{room.tempCondition}</span>
                          </div>

                          {room.isExcursion && (
                            <div className="p-2.5 mb-2.5 bg-amber-100/80 text-amber-950 rounded-lg text-[11px] border border-amber-200 break-words">
                              <strong>Excursion:</strong> {room.excursionNote}
                            </div>
                          )}

                          {hasContainmentMismatch && (
                            <div className="p-2.5 mb-2.5 bg-rose-700 text-white rounded-lg text-xs flex items-start gap-2">
                              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <span className="font-semibold">EHS containment violation</span>
                                <span className="block text-[11px] text-rose-100 leading-snug mt-0.5">
                                  Batch OEB exceeds room rating (Max OEB {room.maxOebBand}). Transfer to barrier isolator required.
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="divide-y divide-slate-200/60 border-t border-slate-200/60">
                            {roomBatches.length === 0 ? (
                              <span className="text-[11px] text-slate-400 font-mono block py-2.5 text-center">
                                Vacant
                              </span>
                            ) : (
                              roomBatches.map((b) => {
                                const isMismatch = getBatchContainmentIssue(b, room.maxOebBand);

                                return (
                                  <button
                                    type="button"
                                    key={b.id}
                                    onClick={() => setSelectedTraceBatchId(b.id)}
                                    className="w-full text-left py-2.5 hover:bg-white/80 transition-colors cursor-pointer flex items-center justify-between gap-2 min-w-0"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <span
                                        className={`font-mono font-semibold block text-[11px] truncate ${
                                          isMismatch ? 'text-rose-800' : 'text-[#0b7a72]'
                                        }`}
                                      >
                                        {b.id}
                                      </span>
                                      <span className="text-[11px] text-slate-600 truncate block">
                                        {b.materialName}
                                      </span>
                                    </div>

                                    <div className="text-right shrink-0 font-mono tabular-nums">
                                      <span
                                        className={`text-[11px] font-semibold block whitespace-nowrap ${
                                          b.oebBand >= 4 ? 'text-rose-700' : 'text-slate-700'
                                        }`}
                                      >
                                        OEB {b.oebBand}
                                      </span>
                                      <span className="text-[11px] text-slate-500 block whitespace-nowrap">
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
