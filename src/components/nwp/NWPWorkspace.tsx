import React, { useState, useEffect, useRef } from 'react';
import { NWPModelId } from '../../data/nwpModels';
import { NWPModelDataset, NWPModelStatus } from '../../types/nwp';
import { fetchNWPDataset } from '../../services/nwp/nwpService';
import { evaluateNWPStatus } from '../../services/nwp/nwpFreshness';
import { LocationRecord } from '../../types';
import { ModelSelector } from './ModelSelector';
import { ModelOverview } from './ModelOverview';
import { ModelMetrics } from './ModelMetrics';
import { HourlyForecastTable } from './HourlyForecastTable';
import { TemperatureChart } from './TemperatureChart';
import { PrecipitationPanel } from './PrecipitationPanel';
import { WindPanel } from './WindPanel';
import { EnsemblePanel } from './EnsemblePanel';
import { ModelComparison } from './ModelComparison';
import { ModelExplanation } from './ModelExplanation';
import { ModelSourceFooter } from './ModelSourceFooter';

interface NWPWorkspaceProps {
  location: LocationRecord;
}

export const NWPWorkspace: React.FC<NWPWorkspaceProps> = ({ location }) => {
  // Default to ECMWF (globally verified with real data) or allow user selection
  const [selectedModel, setSelectedModel] = useState<NWPModelId>('ECMWF');
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const [dataset, setDataset] = useState<NWPModelDataset | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastFetchedAt, setLastFetchedAt] = useState<string>('');

  const abortControllerRef = useRef<AbortController | null>(null);

  const lat = typeof location.lat === 'number' ? location.lat : 20.2961;
  const lon = typeof location.lng === 'number' ? location.lng : 85.8245;
  const locationName = `${location.city}, ${location.state}`;

  // Fetch NWP dataset whenever lat/lon changes
  useEffect(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    let isMounted = true;
    setIsLoading(true);

    fetchNWPDataset(lat, lon, locationName, controller.signal)
      .then((data) => {
        if (isMounted) {
          setDataset(data);
          setLastFetchedAt(new Date().toLocaleTimeString());
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError' && isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [lat, lon, locationName]);

  const handleRefresh = () => {
    setIsLoading(true);
    fetchNWPDataset(lat, lon, locationName)
      .then((data) => {
        setDataset(data);
        setLastFetchedAt(new Date().toLocaleTimeString());
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  };

  // Compute status info for each model
  const modelStatuses: Record<NWPModelId, { status: NWPModelStatus; ageLabel: string }> = {
    WRF: { status: 'UNAVAILABLE', ageLabel: 'Unconfigured' },
    GEFS: { status: 'UNAVAILABLE', ageLabel: 'Checking' },
    ECMWF: { status: 'UNAVAILABLE', ageLabel: 'Checking' },
  };

  (['WRF', 'GEFS', 'ECMWF'] as const).forEach((m) => {
    const run = dataset?.models[m];
    const evalResult = evaluateNWPStatus(m, run?.runTime, run?.fetchedAt, run?.points?.length || 0);
    modelStatuses[m] = {
      status: run?.status || evalResult.status,
      ageLabel: evalResult.ageLabel,
    };
  });

  const currentRun = dataset?.models[selectedModel];
  const currentPoints = currentRun?.points || [];
  const firstPoint = currentPoints[0];
  const isUnavailable = !currentRun || currentRun.status === 'UNAVAILABLE';

  return (
    <div id="nwp-workspace-container" className="flex flex-col gap-5 w-full">
      {/* 1. Model Selector Header */}
      <ModelSelector
        selectedModel={selectedModel}
        onSelectModel={(m) => {
          setSelectedModel(m);
          setIsCompareMode(false);
        }}
        isCompareMode={isCompareMode}
        onToggleCompareMode={() => setIsCompareMode(!isCompareMode)}
        onOpenExplanation={() => setShowExplanation(true)}
        locationName={locationName}
        lat={lat}
        lon={lon}
        isLoading={isLoading}
        onRefresh={handleRefresh}
        modelStatuses={modelStatuses}
      />

      {/* 2. Main Workspace Body */}
      {isCompareMode ? (
        <ModelComparison dataset={dataset || undefined} />
      ) : (
        <div className="flex flex-col gap-5">
          {/* Model Summary & Metadata */}
          <ModelOverview
            modelId={selectedModel}
            runData={currentRun}
            ageLabel={modelStatuses[selectedModel].ageLabel}
          />

          {/* Key Metrics Cards */}
          <ModelMetrics
            currentPoint={firstPoint}
            isUnavailable={isUnavailable}
          />

          {/* If GEFS is selected: Render Ensemble Workspace */}
          {selectedModel === 'GEFS' && (
            <EnsemblePanel
              stats={currentRun?.ensembleStats}
              points={currentPoints}
            />
          )}

          {/* 24h Timeline Chart */}
          <TemperatureChart
            points={currentPoints}
            modelName={selectedModel}
          />

          {/* 2-column Outlook: Precipitation & Wind */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <PrecipitationPanel points={currentPoints} />
            <WindPanel points={currentPoints} />
          </div>

          {/* Hourly Forecast Table */}
          <HourlyForecastTable
            points={currentPoints}
            modelName={selectedModel}
          />
        </div>
      )}

      {/* 3. Data Sources & Transparency Footer */}
      <ModelSourceFooter lastFetchedAt={lastFetchedAt} />

      {/* 4. Model Explanation Modal */}
      <ModelExplanation
        isOpen={showExplanation}
        onClose={() => setShowExplanation(false)}
      />
    </div>
  );
};
