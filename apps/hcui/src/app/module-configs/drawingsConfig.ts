import { DrawingsConfig } from "@hcworkspace/drawings";
import { environment } from "../../environments/environment";
import { estimatesQuery } from '@hcworkspace/persist';
import { AppState } from "../+state/app.reducer";

export const drawingsConfig: DrawingsConfig = {
    production : environment.production,
    drawingsURI: environment.drawingsURI,
    getSelectedEstimateId: (appState: AppState) => estimatesQuery.getSelectedEstimates(appState).id,
    drawingScalesURI: environment.drawingScalesURI
  }
