import { DrawingsConfig } from "@hcworkspace/drawings";
import { estimatesQuery } from '@hcworkspace/persist';
import { AppState } from "../+state/app.reducer";

export function getSelectedEstimateId(appState: AppState) {
  const estimate = estimatesQuery.getSelectedEstimate(appState);
  return estimate ? estimate.id : undefined;
}

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const drawingsConfig: DrawingsConfig = {
    production : env.production,
    drawingsURI: env.drawingsURI,
    drawingsConvertURI: env.drawingsConvertURI,

    getSelectedEstimateId,
    drawingScalesURI: env.drawingScalesURI
  }
