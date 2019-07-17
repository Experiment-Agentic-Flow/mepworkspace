import { SummaryConfig } from "@hcworkspace/summary";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const summaryConfig: SummaryConfig =
{
  summaryURI: env.summaryURI,
  pricingUpdateURI: env.pricingUpdateURI,
  production: env.production
}