import { EstimateLoadData } from './estimate-load-data.test-utils';
import { exportEstimateLoadData, exportEstimateOutput } from './estimate-data-importer-exporter.test-utils';
import { EstimateComponent } from '../estimate.component';

/** 
 * This method is intended for ad-hoc use during development to export the data received from the backend services
 * when an estimate is loaded.
 * This method can be used in the production (browser) environment.
 * It serializes the data to a json file and triggers a download in the browser.
 * The exported data is sanitized to remove metadata fields and other fields.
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
 * This method is intended for ad-hoc use during development to export the current state of the estimate
 * after changes were applied on it.
 * This method can be used in the production (browser) environment.
 */
export function exportEstimateOutputToFile(estimateComponent: EstimateComponent) : void {  
  const json = exportEstimateOutput(estimateComponent);

  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'estimate-output.json';
  anchor.click();
  URL.revokeObjectURL(url);
}