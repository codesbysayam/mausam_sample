import React from 'react';
import { NWPModelId, NWP_MODEL_DEFINITIONS } from '../../data/nwpModels';
import { NWPModelStatus } from '../../types/nwp';
import {
  Layers,
  Cpu,
  RefreshCw,
  GitCompare,
  HelpCircle,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface ModelSelectorProps {
  selectedModel: NWPModelId;
  onSelectModel: (model: NWPModelId) => void;
  isCompareMode: boolean;
  onToggleCompareMode: () => void;
  onOpenExplanation: () => void;
  locationName: string;
  lat: number;
  lon: number;
  isLoading: boolean;
  onRefresh: () => void;
  modelStatuses: Record<NWPModelId, { status: NWPModelStatus; ageLabel: string }>;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  onSelectModel,
  isCompareMode,
  onToggleCompareMode,
  onOpenExplanation,
  locationName,
  lat,
  lon,
  isLoading,
  onRefresh,
  modelStatuses,
}) => {
  const models: NWPModelId[] = ['WRF', 'GEFS', 'ECMWF'];

  const getStatusColor = (status: NWPModelStatus) => {
    switch (status) {
      case 'LIVE':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'RECENT':
        return 'text-sky-400 bg-sky-500/10 border-sky-500/30';
      case 'STALE':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'UNAVAILABLE':
      default:
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    }
  };

  return (
    <div className="flex flex-col gap-4 bg-[#0A1322] border border-[#1E2E40] rounded-2xl p-4 sm:p-5 shadow-xl">
      {/* Header bar: Title, location, and control buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#1E2E40]/70">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[10px] font-mono font-bold uppercase tracking-wider">
              <Cpu className="w-3 h-3 text-sky-400" />
              NWP Control Room
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Numerical Weather Prediction Multi-Model Workspace
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-1 flex items-center gap-2">
            <span>Atmospheric Model Forecast</span>
            <span className="text-slate-400 font-normal text-sm sm:text-base">— {locationName}</span>
          </h2>

          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono mt-0.5">
            <MapPin className="w-3 h-3 text-sky-400" />
            <span>{lat.toFixed(4)}°N, {lon.toFixed(4)}°E</span>
            <span>•</span>
            <span className="text-slate-400">Station Coordinates</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={onToggleCompareMode}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              isCompareMode
                ? 'bg-sky-500 border-sky-400 text-white shadow-sm'
                : 'bg-[#101F33] border-[#1E2E40] text-slate-300 hover:text-white hover:border-[#2A4365]'
            }`}
            title="Compare WRF, GEFS and ECMWF side-by-side"
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>Compare Models</span>
          </button>

          <button
            type="button"
            onClick={onOpenExplanation}
            className="px-3 py-1.5 rounded-lg border border-[#1E2E40] bg-[#101F33] text-slate-300 hover:text-white hover:border-[#2A4365] text-xs font-mono font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Read meteorological guide on numerical models"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
            <span>How to Read Models</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 rounded-lg border border-[#1E2E40] bg-[#101F33] text-slate-300 hover:text-white hover:border-[#2A4365] transition-colors cursor-pointer disabled:opacity-50"
            title="Synchronize model runs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Model Selection Tabs (Model Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {models.map((m) => {
          const isSelected = selectedModel === m && !isCompareMode;
          const def = NWP_MODEL_DEFINITIONS[m];
          const statusInfo = modelStatuses[m] || { status: 'UNAVAILABLE', ageLabel: 'Checking' };

          // Classification tag & Title according to specification:
          // WRF: REGIONAL / HIGH RESOLUTION | IMD WRF | STATUS: SOURCE UNAVAILABLE
          // GEFS: GLOBAL ENSEMBLE | NOAA/NCEP | STATUS: LIVE/RECENT
          // ECMWF: GLOBAL MEDIUM RANGE | ECMWF IFS HRES | STATUS: LIVE/RECENT
          let classification = 'REGIONAL / HIGH RESOLUTION';
          let title = 'IMD WRF';
          let displayStatus = 'SOURCE UNAVAILABLE';
          let statusBadgeClass = 'text-rose-400 bg-rose-500/10 border-rose-500/30';
          let activeBorder = 'border-sky-500 bg-[#10243C] ring-1 ring-sky-500/40';
          let badgeAccent = 'text-sky-300 bg-sky-500/20';

          if (m === 'WRF') {
            classification = 'REGIONAL / HIGH RESOLUTION';
            title = 'IMD WRF';
            displayStatus = statusInfo.status === 'UNAVAILABLE' ? 'SOURCE UNAVAILABLE' : statusInfo.status;
            statusBadgeClass = 'text-rose-400 bg-rose-500/10 border-rose-500/30';
            activeBorder = 'border-sky-500 bg-[#10243C] ring-1 ring-sky-500/40';
            badgeAccent = 'text-sky-300 bg-sky-500/20';
          } else if (m === 'GEFS') {
            classification = 'GLOBAL ENSEMBLE';
            title = 'NOAA/NCEP';
            displayStatus = statusInfo.status === 'LIVE' ? 'STATUS: LIVE' : statusInfo.status === 'RECENT' ? 'STATUS: RECENT' : statusInfo.status;
            statusBadgeClass = statusInfo.status === 'LIVE' || statusInfo.status === 'RECENT'
              ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
              : 'text-rose-400 bg-rose-500/10 border-rose-500/30';
            activeBorder = 'border-amber-500 bg-[#281D0E] ring-1 ring-amber-500/40';
            badgeAccent = 'text-amber-300 bg-amber-500/20';
          } else if (m === 'ECMWF') {
            classification = 'GLOBAL MEDIUM RANGE';
            title = 'ECMWF IFS HRES';
            displayStatus = statusInfo.status === 'LIVE' ? 'STATUS: LIVE' : statusInfo.status === 'RECENT' ? 'STATUS: RECENT' : statusInfo.status;
            statusBadgeClass = statusInfo.status === 'LIVE' || statusInfo.status === 'RECENT'
              ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
              : 'text-rose-400 bg-rose-500/10 border-rose-500/30';
            activeBorder = 'border-indigo-500 bg-[#1A1838] ring-1 ring-indigo-500/40';
            badgeAccent = 'text-indigo-300 bg-indigo-500/20';
          }

          return (
            <button
              key={m}
              type="button"
              onClick={() => onSelectModel(m)}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 shadow-md ${
                isSelected
                  ? activeBorder
                  : 'bg-[#0E1726] border-[#1E2E40] hover:border-[#2A4365] hover:bg-[#121E31]'
              }`}
            >
              {/* Classification Tag & Status */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 truncate">
                  {classification}
                </span>
                <span className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold tracking-tight shrink-0 ${statusBadgeClass}`}>
                  {displayStatus}
                </span>
              </div>

              {/* Title & Badge */}
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold tracking-wider ${badgeAccent}`}>
                  {m}
                </span>
                <span className="text-white text-sm font-bold truncate">
                  {title}
                </span>
              </div>

              <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                {def.purpose}
              </p>

              {/* Detailed Specs Grid: Provider, Resolution, Run, Forecast Range, Latency */}
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] font-mono pt-2 border-t border-slate-700/40 text-slate-400">
                <div className="truncate">
                  <span className="text-slate-500">Res: </span>
                  <span className="text-slate-300">{def.spatialResolution}</span>
                </div>
                <div className="truncate text-right">
                  <span className="text-slate-500">Range: </span>
                  <span className="text-slate-300">{def.forecastRange}</span>
                </div>
                <div className="truncate col-span-2 flex items-center justify-between">
                  <span>
                    <span className="text-slate-500">Provider: </span>
                    <span className="text-slate-300">{def.provider.split('/')[0]}</span>
                  </span>
                  <span className="text-slate-400">
                    <span className="text-slate-500">Latency: </span>
                    <span className="text-slate-300">{statusInfo.ageLabel}</span>
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
