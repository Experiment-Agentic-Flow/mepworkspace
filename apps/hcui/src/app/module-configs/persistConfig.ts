import { environment } from "../../environments/environment";
import { PersistConfig } from "@hcworkspace/persist";

export const persistConfig: PersistConfig = {
    production : environment.production,
    estimateURI: environment.estimateURI,
    toolsURI: environment.toolsURI,
    takeoffURI: environment.takeoffURI,
    ticksheetURI: environment.ticksheetURI,
  }
