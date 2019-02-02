import { DrawingsConfig } from "@hcworkspace/drawings";
import { environment } from "../../environments/environment";
import { estimatesQuery } from '@hcworkspace/persist';
import { AppState } from "../+state/app.reducer";

export function getSelectedEstimateId(appState: AppState) {
  const estimate = estimatesQuery.getSelectedEstimate(appState);
  return estimate ? estimate.id : undefined;
}

export const drawingsConfig: DrawingsConfig = {
    production : environment.production,
    drawingsURI: environment.drawingsURI,
    drawingsConvertURI: environment.drawingsConvertURI,
    drawingsConvertURI1: environment.drawingsConvertURI1,
    getSelectedEstimateId,
    drawingScalesURI: environment.drawingScalesURI
  }
