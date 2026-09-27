import React, { useState } from 'react';
import { NWPForecastPoint } from '../../types/nwp';
import { Clock, Filter, AlertCircle } from 'lucide-react';

interface HourlyForecastTableProps {
  points: NWPForecastPoint[];
  modelName: string;
}

export const HourlyForecastTable: React.FC<HourlyForecastTableProps> = ({
  points,
  modelName,
}) => {
  const [horizonFilter, setHorizonFilter] = useState<24 | 48 | 72 | 120>(24);

  const displayedPoints = points.slice(0, horizonFilter);

  const formatHour = (isoTime: string) => {
    try {
      const d = new Date(isoTime);
      if (isNaN(d.getTime())) return isoTime;
      const hours = String(d.getHours()).padStart(2, '0');
      const mins = String(d.getMinutes()).padStart(2, '0');
      return `${hours}:${mins}`;
    } catch {
      return isoTime;
    }
  };

  const formatDateLabel = (isoTime: string) => {
    try {
      const d = new Date(isoTime);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  if (points.length === 0) {
    return (
      <div className="p-8 rounded-2xl bg-[#09111C] border border-[#1E2E40] text-center flex flex-col items-center justify-center gap-2">
        <AlertCircle className="w-6 h-6 text-slate-500" />
        <p className="text-sm font-mono text-slate-300">
          No hourly forecast points available for {modelName}.
        </p>
        <span className="text-xs text-slate-500">
          This model feed is currently unavailable or unconfigured.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 bg-[#09111C] border border-[#1E2E40] rounded-2xl p-4 sm:p-5 shadow-xl">
      {/* Header & Horizon Segmented Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E2E40]/70">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
            Hourly Model Forecast — {modelName}
          </h3>
        </div>

        {/* Horizon selector: 24h, 48h, 72h, 120h */}
        <div className="flex items-center gap-1 bg-[#060B12] p-1 rounded-lg border border-[#1E2E40] text-xs font-mono self-start sm:self-auto">
          {([24, 48, 72, 120] as const).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHorizonFilter(h)}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                horizonFilter === h
                  ? 'bg-sky-500 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {h}h
            </button>
          ))}
        </div>
      </div>

      {/* Table Container: Horizontal scroll strictly constrained inside */}
      <div className="w-full overflow-x-auto rounded-xl border border-[#1E2E40]/80 bg-[#060B12] no-scrollbar">
        <table className="w-full text-left text-xs border-collapse font-mono">
          <thead className="bg-[#0A1322] text-[10px] uppercase tracking-wider text-slate-400 border-b border-[#1E2E40]">
            <tr>
              <th className="py-2.5 px-3 sticky left-0 bg-[#0A1322] z-10">Time</th>
              <th className="py-2.5 px-3">Temp</th>
              <th className="py-2.5 px-3">Feels</th>
              <th className="py-2.5 px-3">Rain</th>
              <th className="py-2.5 px-3">Rain %</th>
              <th className="py-2.5 px-3">Wind</th>
              <th className="py-2.5 px-3">Gust</th>
              <th className="py-2.5 px-3">Pressure</th>
              <th className="py-2.5 px-3">Humidity</th>
              <th className="py-2.5 px-3">Cloud</th>
              <th className="py-2.5 px-3 text-right">CAPE</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#1E2E40]/50 text-slate-200">
            {displayedPoints.map((pt, idx) => {
              const dateLabel = formatDateLabel(pt.validTime);
              const hourLabel = formatHour(pt.validTime);
              const isFirstHourOfDay = idx === 0 || formatHour(pt.validTime) === '00:00';

              return (
                <tr key={idx} className="hover:bg-[#101F33]/50 transition-colors">
                  {/* Time + date indicator */}
                  <td className="py-2 px-3 whitespace-nowrap sticky left-0 bg-[#060B12] z-10 font-bold text-white border-r border-[#1E2E40]/40">
                    <div className="flex items-center gap-1.5">
                      <span>{hourLabel}</span>
                      {isFirstHourOfDay && (
                        <span className="text-[9px] text-sky-400 bg-sky-500/10 px-1 rounded">
                          {dateLabel}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Temp */}
                  <td className="py-2 px-3 whitespace-nowrap font-semibold text-amber-200">
                    {pt.temperature2m !== undefined ? `${pt.temperature2m}°` : '—'}
                  </td>

                  {/* Feels */}
                  <td className="py-2 px-3 whitespace-nowrap text-slate-400">
                    {pt.apparentTemperature !== undefined ? `${pt.apparentTemperature}°` : '—'}
                  </td>

                  {/* Rain */}
                  <td className="py-2 px-3 whitespace-nowrap">
                    {pt.precipitation !== undefined ? (
                      <span className={pt.precipitation > 0 ? 'text-sky-300 font-bold' : 'text-slate-400'}>
                        {pt.precipitation} mm
                      </span>
                    ) : '—'}
                  </td>

                  {/* Rain % */}
                  <td className="py-2 px-3 whitespace-nowrap">
                    {pt.precipitationProbability !== undefined ? (
                      <span className={pt.precipitationProbability > 40 ? 'text-sky-300 font-bold' : 'text-slate-400'}>
                        {pt.precipitationProbability}%
                      </span>
                    ) : '—'}
                  </td>

                  {/* Wind */}
                  <td className="py-2 px-3 whitespace-nowrap text-teal-200">
                    {pt.windSpeed10m !== undefined ? `${pt.windSpeed10m} km/h` : '—'}
                  </td>

                  {/* Gust */}
                  <td className="py-2 px-3 whitespace-nowrap text-slate-400">
                    {pt.windGusts10m !== undefined ? `${pt.windGusts10m} km/h` : '—'}
                  </td>

                  {/* Pressure */}
                  <td className="py-2 px-3 whitespace-nowrap text-purple-200">
                    {pt.pressureMSL !== undefined ? `${pt.pressureMSL} hPa` : '—'}
                  </td>

                  {/* Humidity */}
                  <td className="py-2 px-3 whitespace-nowrap text-blue-200">
                    {pt.relativeHumidity !== undefined ? `${pt.relativeHumidity}%` : '—'}
                  </td>

                  {/* Cloud */}
                  <td className="py-2 px-3 whitespace-nowrap text-slate-400">
                    {pt.cloudCover !== undefined ? `${pt.cloudCover}%` : '—'}
                  </td>

                  {/* CAPE */}
                  <td className="py-2 px-3 whitespace-nowrap text-right font-medium text-yellow-300">
                    {pt.cape !== undefined ? `${pt.cape} J/kg` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
