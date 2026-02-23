import { EstimateLoadData } from './estimate-load-data';
import { exportEstimateLoadData, exportEstimateOutput } from './estimate-data-importer-exporter';
import { Estimate } from '../../../data/Estimate';

/**
 * Serialises an `EstimateLoadData` snapshot to a JSON file and triggers a
 * browser download named `estimate-load-data.json`.
 * 
 * This method is intended for ad-hoc use during development to export the current state
 */
export function exportEstimateLoadDataToFile(data: EstimateLoadData) : void {  
  const json = exportEstimateLoadData(data);

  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'estimate-load-data.json';
  anchor.click();
  URL.revokeObjectURL(url);
}

/**
 * Serialises an `EstimateLoadData` snapshot to a JSON file and triggers a
 * browser download named `estimate-load-data.json`.
 * 
 * This method is intended for ad-hoc use during development to export the current state
 */
export function exportEstimateOutputToFile(estimate: Estimate) : void {  
  const json = exportEstimateOutput(estimate);

  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'estimate-output.json';
  anchor.click();
  URL.revokeObjectURL(url);
}