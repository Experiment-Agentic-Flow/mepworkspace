import { LoggerConfig } from "@hcworkspace/logger";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const loggerConfig: LoggerConfig = {
    production : env.production,
    loggerURI: env.loggerURI,
    showToasts: env.showToasts

  }
