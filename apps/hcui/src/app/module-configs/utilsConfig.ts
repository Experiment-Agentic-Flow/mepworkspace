import { UtilsConfig } from "@hcworkspace/utils-common";
import * as version from '../../version.json';


const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const utilsConfig: UtilsConfig = {
    production : env.production,
    version: version,
    environment: env.environment
  }
