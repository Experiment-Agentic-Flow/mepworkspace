import { PersistConfig } from "@hcworkspace/persist";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const persistConfig: PersistConfig = {
    production : env.production,
    estimateURI: env.estimateURI,
    toolsURI: env.toolsURI,
    takeoffURI: env.takeoffURI,
    tpassUrl: env.tpassUrl,
    redirectUrl: env.redirectUrl,
    clientIdQ: env.clientIdQ,
    consumerKey: env.consumerKey,
    authenticationURI: env.authenticationURI,
    productId: env.productId,
    logoutUrl: env.logoutUrl,
    licenseURI: env.licenseURI,
    productSKU: env.honeycombProductSKU,
    closeoutURI: env.closeoutURI,
    drawingsURI: env.drawingsURI,
    productSKUv2: env.productSKU,
    trialproductSKU: env.trialproductSKU,
    licenseURIv2: env.licenseURIv2,
    authenticationURIv2: env.authenticationURIv2,
    featureFlagURI: env.featureFlagURI,
    luckinsURI: env.luckinsURI
  }
