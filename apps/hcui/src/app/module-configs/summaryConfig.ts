import { SummaryConfig } from "@hcworkspace/summary";
import { environment } from "../../environments/environment";


export const summaryConfig: SummaryConfig =
{
  summaryURI: environment.summaryURI,
  summaryV2_URI: environment.summaryV2_URI,
  pricingUpdateURI: environment.pricingUpdateURI,
  production: environment.production,
  
  useTakeoffV2: environment.useTakeoffV2
}