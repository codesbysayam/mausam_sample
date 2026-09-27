import React, { useState } from 'react';
import { NWPModelDataset } from '../../types/nwp';
import { alignModelComparison } from '../../services/nwp/nwpNormalizer';
import { GitCompare, Clock, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

interface ModelComparisonProps {
  dataset?: NWPModelDataset;
}

export const ModelComparison: React.FC<ModelComparisonProps> = ({ dataset }) => {
  const [selectedLeadHour, setSelectedLeadHour] = useState<number>(0);

  const wrfRun = dataset?.models.WRF;
  const gefsRun = dataset?.models.GEFS;
  const ecmwfRun = dataset?.models.ECMWF;

  const comparisonRows = alignModelComparison(
    wrfRun?.points || [],
    gefsRun?.points || [],
    ecmwfRun?.points || []
  );

  // Available lead hours from points
  const availableHours = [0, 6, 12, 24, 48, 72];

  const currentRow = comparisonRows.find((r) => r.leadHours === selectedLeadHour) || comparisonRows[0];

  const getAgreementBadge = (level?: 'HIGH' | 'MODERATE' | 'LOW' | 'INSUFFICIENT_DATA') => {
    switch (level) {
      case 'HIGH':
        return (
          <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] font-semibold">
            HIGH AGREEMENT
          </span>
        );
      case 'MODERATE':
        return (
          <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono text-[11px] font-semibold">
            MODERATE SPREAD
          </span>
        );
      case 'LOW':
        return (
          <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300 font-mono text-[11px] font-semibold">
            HIGH DIVERGENCE
          </span>
        );
      case 'INSUFFICIENT_DATA':
      default:
        return (
          <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 font-mono text-[11px]">
            SINGLE MODEL ONLY
          </span>
        );
    }
  };

  const formatHour = (isoStr?: string) => {
    if (!isoStr) return '—';
    try {
      const d = new Date(isoStr);
      return `${String(d.getHours()).padStart(2, '0')}:00 UTC`;
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="flex flex-col gap-4 bg-[#09111C] border border-[#1E2E40] rounded-2xl p-4 sm:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E2E40]/70">
        <div className="flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-sky-400" />
          <div>
            <h3 className="text-base font-mono font-bold text-white uppercase tracking-wider">
              Cross-Model Comparison Matrix
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Simultaneous evaluation of WRF (Regional), GEFS (Ensemble), and ECMWF (Global)
            </p>
          </div>
        </div>

        {/* Lead Hour Filter */}
        <div className="flex items-center gap-1.5 bg-[#060B12] p-1.5 rounded-xl border border-[#1E2E40] text-xs font-mono self-start sm:self-auto">
          <span className="text-slate-400 px-1 text-[11px]">LEAD:</span>
          {availableHours.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setSelectedLeadHour(h)}
              className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                selectedLeadHour === h
                  ? 'bg-sky-500 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              +{h}h
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Grid Table */}
      <div className="w-full overflow-x-auto rounded-xl border border-[#1E2E40]/80 bg-[#060B12] no-scrollbar">
        <table className="w-full text-left text-xs border-collapse font-mono">
          <thead className="bg-[#0A1322] text-[11px] uppercase tracking-wider text-slate-400 border-b border-[#1E2E40]">
            <tr>
              <th className="py-3 px-4">Parameter</th>
              <th className="py-3 px-4">WRF (Regional)</th>
              <th className="py-3 px-4">GEFS (Ensemble)</th>
              <th className="py-3 px-4">ECMWF (Global)</th>
              <th className="py-3 px-4 text-right">Consensus</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#1E2E40]/50 text-slate-200">
            {/* Temperature */}
            <tr className="hover:bg-[#101F33]/40 transition-colors">
              <td className="py-3 px-4 font-semibold text-white">2m Temperature</td>
              <td className="py-3 px-4 font-bold text-amber-300">
                {currentRow?.wrf?.temperature2m !== undefined ? `${currentRow.wrf.temperature2m}°C` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 font-bold text-amber-300">
                {currentRow?.gefs?.temperature2m !== undefined ? `${currentRow.gefs.temperature2m}°C` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 font-bold text-amber-300">
                {currentRow?.ecmwf?.temperature2m !== undefined ? `${currentRow.ecmwf.temperature2m}°C` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 text-right">{getAgreementBadge(currentRow?.tempAgreement)}</td>
            </tr>

            {/* Precipitation */}
            <tr className="hover:bg-[#101F33]/40 transition-colors">
              <td className="py-3 px-4 font-semibold text-white">Precipitation (1h)</td>
              <td className="py-3 px-4 font-bold text-sky-300">
                {currentRow?.wrf?.precipitation !== undefined ? `${currentRow.wrf.precipitation} mm` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 font-bold text-sky-300">
                {currentRow?.gefs?.precipitation !== undefined ? `${currentRow.gefs.precipitation} mm` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 font-bold text-sky-300">
                {currentRow?.ecmwf?.precipitation !== undefined ? `${currentRow.ecmwf.precipitation} mm` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 text-right">{getAgreementBadge(currentRow?.precipAgreement)}</td>
            </tr>

            {/* Wind Velocity */}
            <tr className="hover:bg-[#101F33]/40 transition-colors">
              <td className="py-3 px-4 font-semibold text-white">10m Wind Speed</td>
              <td className="py-3 px-4 font-bold text-teal-300">
                {currentRow?.wrf?.windSpeed10m !== undefined ? `${currentRow.wrf.windSpeed10m} km/h` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 font-bold text-teal-300">
                {currentRow?.gefs?.windSpeed10m !== undefined ? `${currentRow.gefs.windSpeed10m} km/h` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 font-bold text-teal-300">
                {currentRow?.ecmwf?.windSpeed10m !== undefined ? `${currentRow.ecmwf.windSpeed10m} km/h` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 text-right">{getAgreementBadge(currentRow?.windAgreement)}</td>
            </tr>

            {/* Pressure MSL */}
            <tr className="hover:bg-[#101F33]/40 transition-colors">
              <td className="py-3 px-4 font-semibold text-white">Surface Pressure</td>
              <td className="py-3 px-4 font-bold text-purple-300">
                {currentRow?.wrf?.pressureMSL !== undefined ? `${currentRow.wrf.pressureMSL} hPa` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 font-bold text-purple-300">
                {currentRow?.gefs?.pressureMSL !== undefined ? `${currentRow.gefs.pressureMSL} hPa` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 font-bold text-purple-300">
                {currentRow?.ecmwf?.pressureMSL !== undefined ? `${currentRow.ecmwf.pressureMSL} hPa` : 'DATA UNAVAILABLE'}
              </td>
              <td className="py-3 px-4 text-right">{getAgreementBadge(currentRow?.pressureAgreement)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-slate-500 font-mono">
        * Agreement criteria: Temperature spread ≤ 1.5°C = High Agreement; Precip spread ≤ 2 mm = High Agreement; Wind spread ≤ 6 km/h = High Agreement. Missing models are strictly labeled 'DATA UNAVAILABLE' and never interpolated.
      </p>
    </div>
  );
};
