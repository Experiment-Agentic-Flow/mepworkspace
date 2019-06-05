import { SummaryConfig } from "@hcworkspace/summary";
import { estimatesQuery } from "@hcworkspace/persist";
import { AppState } from "../+state/app.reducer";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export function getSelectedEstimateId(appState: AppState) {
  const estimate = estimatesQuery.getSelectedEstimate(appState);
  return estimate ? estimate.id : undefined;
}



export const summaryConfig: SummaryConfig =
{
  summaryURI: env.summaryURI,
  production: env.production,
  getSelectedEstimateId
}