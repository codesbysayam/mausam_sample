// ====================================================================
// MAUSAM Atmospheric Intelligence Platform
// Master NWP Orchestrator Service
// Coordinates model providers (WRF, GEFS, ECMWF) using Promise.allSettled()
// Enforces non-blocking failures: an outage in one model does not disrupt others.
// ====================================================================

import { NWPModelId } from '../../data/nwpModels';
import { NWPModelDataset, NWPModelRun } from '../../types/nwp';
import { wrfProvider } from './wrfProvider';
import { gefsProvider } from './gefsProvider';
import { ecmwfProvider } from './ecmwfProvider';
import { nwpCache } from './nwpCache';

export class NWPService {
  private static instance: NWPService;

  public static getInstance(): NWPService {
    if (!NWPService.instance) {
      NWPService.instance = new NWPService();
    }
    return NWPService.instance;
  }

  public async getModelRun(
    model: NWPModelId,
    latitude: number,
    longitude: number,
    signal?: AbortSignal
  ): Promise<NWPModelRun> {
    const cached = nwpCache.get(model, latitude, longitude);
    if (cached) return cached;

    let run: NWPModelRun;
    switch (model) {
      case 'WRF':
        run = await wrfProvider.getLatestRun(latitude, longitude, signal);
        break;
      case 'GEFS':
        run = await gefsProvider.getLatestRun(latitude, longitude, signal);
        break;
      case 'ECMWF':
        run = await ecmwfProvider.getLatestRun(latitude, longitude, signal);
        break;
    }

    if (run.status !== 'UNAVAILABLE') {
      nwpCache.set(model, latitude, longitude, run);
    }
    return run;
  }

  public async getFullDataset(
    latitude: number,
    longitude: number,
    locationName = 'Selected Station',
    models: NWPModelId[] = ['WRF', 'GEFS', 'ECMWF'],
    signal?: AbortSignal
  ): Promise<NWPModelDataset> {
    const results = await Promise.allSettled(
      models.map((m) => this.getModelRun(m, latitude, longitude, signal))
    );

    const modelRecord: Partial<Record<NWPModelId, NWPModelRun>> = {};
    let successCount = 0;

    results.forEach((res, index) => {
      const modelId = models[index];
      if (res.status === 'fulfilled') {
        modelRecord[modelId] = res.value;
        if (res.value.status !== 'UNAVAILABLE') {
          successCount++;
        }
      } else {
        modelRecord[modelId] = {
          model: modelId,
          provider: modelId,
          runTime: '',
          validFrom: '',
          validUntil: '',
          status: 'UNAVAILABLE',
          source: `${modelId} Adapter`,
          fetchedAt: new Date().toISOString(),
          points: [],
          unavailableReason: `${modelId} fetch failed: ${res.reason?.message || 'Upstream timeout'}`,
        };
      }
    });

    const overallStatus =
      successCount === models.length
        ? 'COMPLETE'
        : successCount > 0
        ? 'PARTIAL'
        : 'UNAVAILABLE';

    return {
      location: {
        latitude,
        longitude,
        name: locationName,
      },
      models: modelRecord,
      fetchedAt: new Date().toISOString(),
      overallStatus,
    };
  }
}

export const nwpService = NWPService.getInstance();

/**
 * Universal client fetcher for NWP data
 * Can query the local /api/nwp backend route or directly call nwpService
 */
export async function fetchNWPDataset(
  lat: number,
  lon: number,
  locationName = 'Selected Station',
  signal?: AbortSignal
): Promise<NWPModelDataset> {
  try {
    const res = await fetch(`/api/nwp?lat=${lat}&lon=${lon}&name=${encodeURIComponent(locationName)}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal,
    });

    if (res.ok) {
      return (await res.json()) as NWPModelDataset;
    }
  } catch (err: any) {
    if (err.name === 'AbortError') throw err;
    // Fallback to client-side direct invocation if backend route is unavailable
  }

  return nwpService.getFullDataset(lat, lon, locationName, ['WRF', 'GEFS', 'ECMWF'], signal);
}
