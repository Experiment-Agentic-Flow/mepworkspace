import { SummaryDataAccessConfig } from "@hcworkspace/hcui/summary/data-access";
import { environment } from "../../environments/environment";


export const summaryConfig: SummaryDataAccessConfig =
{
  summaryV2_URI: environment.summaryV2_URI,
  pricingUpdateURI: environment.pricingUpdateURI,
  production: environment.production,
  summaryV3_URI: environment.summaryV3_URI
}