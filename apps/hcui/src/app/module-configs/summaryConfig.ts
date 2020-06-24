import { SummaryConfig } from "@hcworkspace/summary";
import { environment } from "../../environments/environment";


export const summaryConfig: SummaryConfig =
{
  summaryV2_URI: environment.summaryV2_URI,
  pricingUpdateURI: environment.pricingUpdateURI,
  production: environment.production,

}