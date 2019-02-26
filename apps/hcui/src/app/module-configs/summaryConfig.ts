import { SummaryConfig } from "@hcworkspace/summary";
import { environment } from "../../environments/environment";

export const summaryConfig: SummaryConfig =
{
  
  summaryURI: environment.summaryURI,
  production: environment.production

}