import { TwinePersistConfig } from "@hcworkspace/twine-persist";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

export const persistConfig: TwinePersistConfig = {
    production : env.production,
    estimateURI: env.estimateURI,
    consumerURI: env.consumerURI,
    picklistURI: env.picklistURI,
    systemURI: env.systemURI,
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
    costLibraryURI: env.costLibraryURI,
    unitURI: env.unitURI,
    wbsURI: env.wbsURI,

    //devnote: intentionally not added; trying to loosen the coupling between twine and hcui environment files
    productSKUv2: '',
    trialproductSKU: '',
    licenseURIv2: '',
    authenticationURIv2: '',
    featureFlagURI: ''
  }
