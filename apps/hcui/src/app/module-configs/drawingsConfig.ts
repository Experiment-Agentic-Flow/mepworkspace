import { DrawingsConfig } from "@hcworkspace/drawings";
import { environment } from "../../environments/environment";
import { estimatesQuery } from '@hcworkspace/persist';
import { AppState } from "../+state/app.reducer";

export function getSelectedEstimateId(appState: AppState) {
  const estimate = estimatesQuery.getSelectedEstimate(appState);
  return estimate ? estimate.id : undefined;
}

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const drawingsConfig: DrawingsConfig = {
    production : environment.production,
    drawingsURI: env.drawingsURI,
    getSelectedEstimateId,
    drawingScalesURI: env.drawingScalesURI
  }
