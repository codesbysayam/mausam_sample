import React, { useState } from 'react';
import { NWPModelId, NWP_MODEL_DEFINITIONS } from '../../data/nwpModels';
import { NWPModelRun } from '../../types/nwp';
import {
  Info,
  Clock,
  Database,
  Layers,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  ShieldAlert,
  Settings,
  X,
  Key,
  Globe,
  Save,
} from 'lucide-react';

interface ModelOverviewProps {
  modelId: NWPModelId;
  runData?: NWPModelRun;
  ageLabel: string;
}

export const ModelOverview: React.FC<ModelOverviewProps> = ({
  modelId,
  runData,
  ageLabel,
}) => {
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [imdUrl, setImdUrl] = useState(() => {
    return typeof window !== 'undefined' ? localStorage.getItem('mausam_imd_wrf_url') || '' : '';
  });
  const [imdToken, setImdToken] = useState(() => {
    return typeof window !== 'undefined' ? localStorage.getItem('mausam_imd_wrf_token') || '' : '';
  });
  const [saveSuccess, setSaveSuccess] = useState(false);

  const def = NWP_MODEL_DEFINITIONS[modelId];
  const isUnavailable = !runData || runData.status === 'UNAVAILABLE';

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      if (imdUrl.trim()) {
        localStorage.setItem('mausam_imd_wrf_url', imdUrl.trim());
      } else {
        localStorage.removeItem('mausam_imd_wrf_url');
      }
      if (imdToken.trim()) {
        localStorage.setItem('mausam_imd_wrf_token', imdToken.trim());
      } else {
        localStorage.removeItem('mausam_imd_wrf_token');
      }
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setShowConfigModal(false);
        window.location.reload();
      }, 1000);
    }
  };

  // Format run initialization string
  const formatRunDate = (isoStr?: string) => {
    if (!isoStr) return '—';
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return '—';
      const day = d.getUTCDate();
      const month = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
      const hours = String(d.getUTCHours()).padStart(2, '0');
      return `${day} ${month} ${hours}Z UTC Run`;
    } catch {
      return '—';
    }
  };

  const getStatusBadge = () => {
    if (modelId === 'WRF' && isUnavailable) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-mono font-bold">
          <XCircle className="w-3.5 h-3.5 text-rose-400" />
          SOURCE NOT CONFIGURED
        </span>
      );
    }

    if (isUnavailable) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-mono font-bold">
          <XCircle className="w-3.5 h-3.5 text-rose-400" />
          DATA UNAVAILABLE
        </span>
      );
    }

    if (runData?.status === 'LIVE') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          OPERATIONAL LIVE
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold">
        <Clock className="w-3.5 h-3.5 text-amber-400" />
        {runData?.status || 'RECENT'}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Model Summary Header Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {/* Model & Family */}
        <div className="p-3 rounded-xl bg-[#09111C] border border-[#1E2E40] flex flex-col justify-between">
          <span className="text-[10px] uppercase font-mono text-slate-400">Model System</span>
          <span className="text-white font-bold text-sm tracking-tight truncate mt-1">
            {modelId === 'ECMWF' ? 'ECMWF IFS HRES' : modelId === 'GEFS' ? 'NOAA GEFS v12' : 'WRF-ARW Regional'}
          </span>
          <span className="text-[10px] text-slate-400 font-mono truncate">{def.modelFamily}</span>
        </div>

        {/* Provider */}
        <div className="p-3 rounded-xl bg-[#09111C] border border-[#1E2E40] flex flex-col justify-between">
          <span className="text-[10px] uppercase font-mono text-slate-400">Provider</span>
          <span className="text-white font-bold text-sm tracking-tight truncate mt-1">
            {runData?.provider || def.provider.split('/')[0]}
          </span>
          <span className="text-[10px] text-slate-400 font-mono truncate">{def.domain}</span>
        </div>

        {/* Initialized Run */}
        <div className="p-3 rounded-xl bg-[#09111C] border border-[#1E2E40] flex flex-col justify-between">
          <span className="text-[10px] uppercase font-mono text-slate-400">Model Run (UTC)</span>
          <span className="text-white font-bold text-sm font-mono tracking-tight truncate mt-1">
            {isUnavailable ? '—' : formatRunDate(runData?.runTime)}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            {isUnavailable ? 'No run data' : runData?.forecastHours ? `${runData.forecastHours}h Horizon` : def.forecastRange}
          </span>
        </div>

        {/* Spatial Resolution */}
        <div className="p-3 rounded-xl bg-[#09111C] border border-[#1E2E40] flex flex-col justify-between">
          <span className="text-[10px] uppercase font-mono text-slate-400">Spatial Resolution</span>
          <span className="text-white font-bold text-sm font-mono tracking-tight mt-1">
            {runData?.resolution || def.spatialResolution || '—'}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            {def.ensembleMembers && def.ensembleMembers > 1 ? `${def.ensembleMembers} Members` : 'Deterministic Grid'}
          </span>
        </div>

        {/* Freshness / Status */}
        <div className="p-3 rounded-xl bg-[#09111C] border border-[#1E2E40] flex flex-col justify-between">
          <span className="text-[10px] uppercase font-mono text-slate-400">Data Status</span>
          <div className="mt-1">{getStatusBadge()}</div>
          <span className="text-[10px] text-slate-400 font-mono truncate">
            {isUnavailable ? (modelId === 'WRF' ? 'Source Not Configured' : 'Offline') : ageLabel}
          </span>
        </div>

        {/* Source Layer */}
        <div className="p-3 rounded-xl bg-[#09111C] border border-[#1E2E40] flex flex-col justify-between">
          <span className="text-[10px] uppercase font-mono text-slate-400">Source Delivery</span>
          <span className="text-white font-medium text-xs truncate mt-1">
            {runData?.source || 'Direct Delivery'}
          </span>
          <a
            href={def.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-sky-400 hover:underline flex items-center gap-1 font-mono truncate"
          >
            <span>Official Specs</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>

      {/* If Model Data is Unavailable: Prominent Scientifically Honest Warning Banner */}
      {isUnavailable && (
        <div className="p-4 sm:p-5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-rose-500/20 text-rose-300 mt-0.5 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
                  {modelId} — {modelId === 'WRF' ? 'SOURCE NOT CONFIGURED' : 'MODEL DATA UNAVAILABLE'}
                </h3>
                {modelId === 'WRF' && (
                  <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-mono">
                    Regional High-Resolution Model
                  </span>
                )}
              </div>
              <p className="text-xs text-rose-200 mt-1.5 leading-relaxed max-w-3xl">
                {modelId === 'WRF'
                  ? 'Live IMD WRF operational output requires an authorized IMD data-access configuration. MAUSAM does not fabricate WRF values when the source is unavailable.'
                  : runData?.unavailableReason ||
                    (modelId === 'GEFS'
                      ? 'NO VERIFIED GEFS RUN AVAILABLE from upstream NOAA/NCEP servers for this cycle.'
                      : 'ECMWF IFS endpoint did not return verified forecast points.')}
              </p>
              <p className="text-[11px] text-slate-400 font-mono mt-1">
                Policy Notice: MAUSAM never replaces unconfigured or offline models with fabricated mock values.
              </p>

              {modelId === 'WRF' && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setShowConfigModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-200 text-xs font-mono font-medium transition-colors cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-sky-400" />
                    <span>Configure IMD Source</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* IMD WRF Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-[#0A1322] border border-[#1E2E40] rounded-2xl p-5 shadow-2xl flex flex-col gap-4 text-xs font-mono">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E2E40]">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-sky-400" />
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                  Configure IMD WRF Operational Source
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="p-1 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-300 leading-relaxed font-sans text-xs">
              Live IMD WRF (ARW 3 km / 9 km) operational forecast feeds require authenticated access to the institutional IMD HPC gateway. When credentials are unconfigured, MAUSAM adheres strictly to scientific honesty and will not output simulated or surrogate values.
            </p>

            <form onSubmit={handleSaveConfig} className="flex flex-col gap-3">
              <div>
                <label className="text-[11px] text-slate-400 font-semibold block mb-1">
                  IMD WRF API Gateway URL:
                </label>
                <div className="flex items-center bg-[#060B12] border border-[#1E2E40] rounded-lg px-3 py-2 text-white">
                  <Globe className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
                  <input
                    type="url"
                    value={imdUrl}
                    onChange={(e) => setImdUrl(e.target.value)}
                    placeholder="https://nwp.imd.gov.in/api/v1/wrf"
                    className="w-full bg-transparent border-none outline-hidden text-xs text-white placeholder-slate-600"
                  />
                </div>
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Environment fallback: IMD_WRF_API_URL
                </span>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 font-semibold block mb-1">
                  IMD API Token / Bearer Key:
                </label>
                <div className="flex items-center bg-[#060B12] border border-[#1E2E40] rounded-lg px-3 py-2 text-white">
                  <Key className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
                  <input
                    type="password"
                    value={imdToken}
                    onChange={(e) => setImdToken(e.target.value)}
                    placeholder="Enter institutional IMD authorization key"
                    className="w-full bg-transparent border-none outline-hidden text-xs text-white placeholder-slate-600"
                  />
                </div>
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Environment fallback: IMD_API_TOKEN
                </span>
              </div>

              {saveSuccess && (
                <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Configuration saved successfully. Refreshing workspace...</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#1E2E40]">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#1E2E40] bg-[#101F33] text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save & Apply</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* "WHAT THIS MODEL DOES" & "BEST USED FOR" Panels */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#09111C] border border-[#1E2E40] flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
            What This Model Does
          </h3>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          {modelId === 'WRF'
            ? 'Regional numerical weather prediction designed to resolve atmospheric processes at regional and local scales. Unlike global hydrostatic models, WRF can explicitly resolve localized convective updrafts, squalls, sea-breeze circulations, and complex mountain terrain interactions.'
            : modelId === 'GEFS'
            ? 'An ensemble forecasting system that generates multiple possible future atmospheric states (31 members) to quantify forecast uncertainty. Rather than providing a single rigid answer, GEFS reveals alternative meteorological scenarios, probability envelopes, and risk confidence.'
            : 'Global numerical weather prediction guidance for medium-range atmospheric evolution, planetary waves, and synoptic pressure systems. ECMWF IFS ingests millions of global satellite radiances through continuous 4D-Var data assimilation, making it the global gold standard for medium-range forecasts.'}
        </p>

        {/* BEST USED FOR Chips */}
        <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-800">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
            Best Used For:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {def.strengths.map((str, idx) => (
              <span
                key={idx}
                className="px-2 py-1 rounded bg-[#101F33] border border-[#1E3A5F] text-sky-200 text-[11px] font-mono tracking-tight"
              >
                {str}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
