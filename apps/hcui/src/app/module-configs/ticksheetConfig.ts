import { environment } from "../../environments/environment";
import { TicksheetConfig } from "@hcworkspace/ticksheet";

export const ticksheetConfig: TicksheetConfig = {
    production : environment.production,
    estimatesURI: environment.estimateURI
  }
