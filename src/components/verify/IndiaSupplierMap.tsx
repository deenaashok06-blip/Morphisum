import React, { useState } from 'react';
import { VerifySupplier, VerifyCity } from '../../types/verify';
import {
  getExpiredApprovalsCount,
  getOpenMajorFindingsCount,
  getExpiringSoonCount,
} from '../../data/verifyData';
import { MapPin, ArrowRight } from 'lucide-react';

// Approximate geographic projection box for India (lng 67..98, lat 6..37)
function projectToIndiaSvg(lat: number, lng: number): { x: number; y: number } {
  const minLng = 67.0;
  const maxLng = 97.5;
  const minLat = 6.5;
  const maxLat = 37.0;
  const x = 35 + ((lng - minLng) / (maxLng - minLng)) * 410;
  const y = 25 + ((maxLat - lat) / (maxLat - minLat)) * 435;
  return { x, y };
}

// Simplified vector silhouette of India (illustrative geography for pharma cluster map)
const INDIA_OUTLINE_POINTS = [
  [35.8, 74.5], [34.2, 73.9], [32.3, 74.8], [30.7, 73.9], [28.9, 71.1],
  [26.9, 69.5], [24.2, 68.5], [23.0, 68.9], [22.4, 70.1], [21.3, 69.7],
  [20.8, 71.2], [21.5, 72.6], [19.8, 72.7], [17.7, 73.2], [15.4, 73.8],
  [12.8, 74.8], [10.0, 76.2], [8.1, 77.5], [9.2, 79.1], [11.9, 79.8],
  [13.4, 80.3], [15.8, 81.1], [17.7, 83.3], [19.8, 85.9], [21.5, 87.0],
  [22.2, 89.0], [23.4, 88.8], [24.6, 89.9], [25.2, 92.2], [23.7, 92.7],
  [22.3, 92.9], [24.4, 94.5], [25.8, 95.1], [27.2, 96.4], [28.1, 97.1],
  [28.6, 95.3], [27.9, 93.4], [27.4, 91.6], [26.7, 89.6], [27.5, 88.1],
  [26.5, 86.2], [27.4, 84.1], [28.5, 81.1], [30.2, 79.4], [31.5, 78.9],
  [33.1, 79.1], [34.9, 78.4], [35.6, 76.8],
];

const CITY_COORDS: Record<VerifyCity, { lat: number; lng: number; labelOffset: { dx: number; dy: number } }> = {
  Baddi: { lat: 30.96, lng: 76.79, labelOffset: { dx: 16, dy: 4 } },
  Ahmedabad: { lat: 23.02, lng: 72.57, labelOffset: { dx: -82, dy: -6 } },
  Vapi: { lat: 20.39, lng: 72.91, labelOffset: { dx: -48, dy: 14 } },
  Pune: { lat: 18.52, lng: 73.86, labelOffset: { dx: -48, dy: 12 } },
  Hyderabad: { lat: 17.39, lng: 78.49, labelOffset: { dx: 16, dy: 4 } },
  Bengaluru: { lat: 12.97, lng: 77.59, labelOffset: { dx: 16, dy: 4 } },
};

export const IndiaSupplierMap: React.FC<{
  suppliers: VerifySupplier[];
  onSelectSupplier: (id: string) => void;
  selectedCity: VerifyCity | 'All';
  onSelectCity: (city: VerifyCity | 'All') => void;
}> = ({ suppliers, onSelectSupplier, selectedCity, onSelectCity }) => {
  const [hoveredCity, setHoveredCity] = useState<VerifyCity | null>(null);

  const outlinePath = INDIA_OUTLINE_POINTS.map(([lat, lng], i) => {
    const p = projectToIndiaSvg(lat, lng);
    return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ') + ' Z';

  const cityGroups = (Object.keys(CITY_COORDS) as VerifyCity[]).map((city) => {
    const list = suppliers.filter((s) => s.city === city);
    const hasExpiredOrMajor = list.some(
      (s) => getExpiredApprovalsCount(s) > 0 || getOpenMajorFindingsCount(s) > 0
    );
    const hasExpiring = list.some((s) => getExpiringSoonCount(s) > 0);
    return {
      city,
      list,
      coords: projectToIndiaSvg(CITY_COORDS[city].lat, CITY_COORDS[city].lng),
      labelOffset: CITY_COORDS[city].labelOffset,
      hasExpiredOrMajor,
      hasExpiring,
    };
  });

  const activeCity = hoveredCity || (selectedCity !== 'All' ? selectedCity : null);
  const sideList = activeCity
    ? suppliers.filter((s) => s.city === activeCity)
    : suppliers;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* SVG Map Panel */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0b2545]">
              India Manufacturing &amp; API Cluster Map
            </h3>
            <p className="text-xs text-slate-500">
              Click any hub marker to filter suppliers. No composite score is applied.
            </p>
          </div>
          {selectedCity !== 'All' && (
            <button
              onClick={() => onSelectCity('All')}
              className="text-xs font-bold text-[#0b7a72] hover:underline cursor-pointer"
            >
              Reset city filter
            </button>
          )}
        </div>

        <div className="bg-[#f6f9f9] border border-slate-200/80 rounded-xl p-3 flex justify-center overflow-x-auto">
          <svg
            viewBox="0 0 490 485"
            className="w-full max-w-[460px] h-auto block"
            role="img"
            aria-label="Illustrative map of Indian pharma supplier locations"
          >
            {/* Subtle latitude/longitude guides */}
            {[100, 200, 300, 400].map((y) => (
              <line key={`h-${y}`} x1="15" y1={y} x2="475" y2={y} stroke="#e2e8f0" strokeDasharray="3 4" />
            ))}
            {[110, 220, 330].map((x) => (
              <line key={`v-${x}`} x1={x} y1="15" x2={x} y2="470" stroke="#e2e8f0" strokeDasharray="3 4" />
            ))}

            {/* India outline */}
            <path
              d={outlinePath}
              fill="#e2e8f0"
              stroke="#64748b"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* City markers */}
            {cityGroups.map((g) => {
              if (g.list.length === 0) return null;
              const isSelected = selectedCity === g.city;
              const isHovered = hoveredCity === g.city;
              const fill = g.hasExpiredOrMajor
                ? '#e11d48'
                : g.hasExpiring
                ? '#d97706'
                : '#059669';
              const radius = 9 + Math.min(g.list.length, 4) * 2.5;

              return (
                <g
                  key={g.city}
                  onMouseEnter={() => setHoveredCity(g.city)}
                  onMouseLeave={() => setHoveredCity(null)}
                  onClick={() => onSelectCity(isSelected ? 'All' : g.city)}
                  className="cursor-pointer"
                >
                  {(isSelected || isHovered) && (
                    <circle
                      cx={g.coords.x}
                      cy={g.coords.y}
                      r={radius + 6}
                      fill={fill}
                      opacity="0.2"
                    />
                  )}
                  <circle
                    cx={g.coords.x}
                    cy={g.coords.y}
                    r={radius}
                    fill={fill}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <text
                    x={g.coords.x}
                    y={g.coords.y + 4}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {g.list.length}
                  </text>
                  <text
                    x={g.coords.x + g.labelOffset.dx}
                    y={g.coords.y + g.labelOffset.dy}
                    fill="#0f172a"
                    fontSize="12"
                    fontWeight={isSelected || isHovered ? '800' : '700'}
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {g.city}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 pt-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            All shown approvals valid, no open major findings
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
            Approval expiring within 90 days
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
            Expired approval or open major finding
          </span>
        </div>
      </div>

      {/* Right panel: Hub supplier list */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0b2545] flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#0b7a72] shrink-0" />
            <span>{activeCity ? `${activeCity} Suppliers` : 'All Filtered Suppliers'}</span>
          </h3>
          <span className="text-[11px] font-mono bg-[#f6f9f9] text-slate-700 px-2 py-0.5 rounded font-semibold">
            {sideList.length} sites
          </span>
        </div>

        <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
          {sideList.map((s) => {
            const expired = getExpiredApprovalsCount(s);
            const openMajor = getOpenMajorFindingsCount(s);
            const expiring = getExpiringSoonCount(s);
            return (
              <button
                key={s.id}
                onClick={() => onSelectSupplier(s.id)}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-[#bfe6e2] hover:bg-[#f0f8f7] transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-[#0b2545] truncate">{s.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {s.city}, {s.state} · {s.type}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                  {expired > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 font-semibold">
                      {expired} expired
                    </span>
                  )}
                  {openMajor > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 font-semibold">
                      {openMajor} major open
                    </span>
                  )}
                  {expiring > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                      {expiring} &le;90d
                    </span>
                  )}
                  {expired === 0 && openMajor === 0 && expiring === 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                      Valid profile
                    </span>
                  )}
                  <span className="ml-auto text-slate-500">Verified {s.profileLastVerified}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
