import { environment } from "../../environments/environment";
import { PersistConfig } from "@hcworkspace/persist";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const persistConfig: PersistConfig = {
    production : environment.production,
    estimateURI: env.estimateURI,
    toolsURI: env.toolsURI,
    takeoffURI: env.takeoffURI,
    tpassUrl: env.tpassUrl,
    redirectUrl: env.redirectUrl,
    clientIdQ: env.clientIdQ,
    consumerKey: env.consumerKey,
    authenicationURI: env.authenicationURI,
    productId: env.productId,
    logoutUrl: env.logoutUrl,
    licenseURI: env.licenseURI,
    productSKU: env.honeycombProductSKU,
    closeoutUrl: env.closeoutURI
  }
