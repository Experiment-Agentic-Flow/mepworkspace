import { LoggerConfig } from "@hcworkspace/logger";
import { environment } from "../../environments/environment";

export const loggerConfig: LoggerConfig = {
    production : environment.production,
    loggerURI: environment.loggerURI,
    showToasts: environment.showToasts

  }
