import { DrawingsConfig } from "@hcworkspace/drawings";
import { environment } from "../../environments/environment";
import { estimatesQuery } from '@hcworkspace/persist';
import { AppState } from "../reducers/app.reducer";

export function getSelectedEstimateId(appState: AppState) {
  return estimatesQuery.getSelectedEstimates(appState).id;
}

export const drawingsConfig: DrawingsConfig = {
    production : environment.production,
    drawingsURI: environment.drawingsURI,
    drawingsConvertURI: environment.drawingsConvertURI,
    getSelectedEstimateId,
    drawingScalesURI: environment.drawingScalesURI
  }
