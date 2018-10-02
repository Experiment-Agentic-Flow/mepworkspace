import { environment } from "../../environments/environment";
import { TakeoffConfig } from "@hcworkspace/takeoff";

export const takeoffConfig: TakeoffConfig = {
    production : environment.production,
    takeoffURI: environment.takeoffURI,
    toolsURI: environment.toolsURI,
    settingsURI: environment.settingsURI
  }
