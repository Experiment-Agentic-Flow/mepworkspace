import { EstimatesConfig } from "@hcworkspace/estimates";
import { environment } from "../../environments/environment";

export const estimateConfig: EstimatesConfig = {
    production : environment.production, 
    estimateURI: environment.estimateURI,
 
  }