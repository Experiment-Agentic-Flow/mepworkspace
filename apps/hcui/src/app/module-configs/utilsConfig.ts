import { UtilsConfig } from "@hcworkspace/utils-common";


const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const utilsConfig: UtilsConfig = {
    production : env.production,
    version: env.version,
    environment: env.environment
  }
