import React from 'react';
import { NWPForecastPoint } from '../../types/nwp';
import { CloudRain, Droplets, Info } from 'lucide-react';

interface PrecipitationPanelProps {
  points: NWPForecastPoint[];
}

export const PrecipitationPanel: React.FC<PrecipitationPanelProps> = ({ points }) => {
  // Compute accumulated rainfall for specific horizons
  const getAccumulation = (hours: number) => {
    const subset = points.slice(0, hours);
    if (subset.length === 0) return 0;
    const total = subset.reduce((acc, p) => acc + (p.precipitation || 0), 0);
    return Math.round(total * 10) / 10;
  };

  const getMaxHourly = (hours: number) => {
    const subset = points.slice(0, hours);
    if (subset.length === 0) return 0;
    const max = Math.max(...subset.map((p) => p.precipitation || 0));
    return Math.round(max * 10) / 10;
  };

  const getMaxProbability = (hours: number) => {
    const subset = points.slice(0, hours);
    if (subset.length === 0) return 0;
    const probs = subset.map((p) => p.precipitationProbability || 0);
    return Math.max(...probs, 0);
  };

  const horizons = [
    { label: 'Next 6h', hours: 6 },
    { label: 'Next 12h', hours: 12 },
    { label: 'Next 24h', hours: 24 },
    { label: 'Next 48h', hours: 48 },
    { label: 'Next 72h', hours: 72 },
  ];

  return (
    <div className="flex flex-col gap-3 bg-[#09111C] border border-[#1E2E40] rounded-2xl p-4 sm:p-5 shadow-xl">
      <div className="flex items-center justify-between pb-2 border-b border-[#1E2E40]/70">
        <div className="flex items-center gap-2">
          <CloudRain className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
            Precipitation Outlook — Model Derived
          </h3>
        </div>
        <span className="text-[10px] font-mono text-slate-400 bg-[#101F33] px-2 py-0.5 rounded border border-[#1E3A5F]">
          MODEL-DERIVED FORECAST
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {horizons.map((h) => {
          const totalMm = getAccumulation(h.hours);
          const maxRate = getMaxHourly(h.hours);
          const maxProb = getMaxProbability(h.hours);

          return (
            <div
              key={h.hours}
              className="p-3 rounded-xl bg-[#060B12] border border-[#1E2E40] flex flex-col justify-between gap-1.5"
            >
              <span className="text-[11px] font-mono font-bold text-slate-300">
                {h.label}
              </span>
              <div>
                <span className="text-xl font-bold font-mono text-sky-300">
                  {totalMm} mm
                </span>
                <span className="text-[10px] text-slate-400 block font-mono">
                  Accumulated
                </span>
              </div>
              <div className="pt-1.5 border-t border-slate-800 text-[10px] font-mono text-slate-400 flex flex-col gap-0.5">
                <span>Peak: {maxRate} mm/h</span>
                {maxProb > 0 && <span>Risk: {maxProb}% probability</span>}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-500 font-mono mt-1">
        * Notice: Numerical precipitation totals represent grid-cell volume predictions from numerical physics and do not replace official localized flash flood warnings.
      </p>
    </div>
  );
};
