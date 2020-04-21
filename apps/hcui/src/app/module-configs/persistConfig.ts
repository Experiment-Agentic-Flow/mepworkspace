import { environment } from "../../environments/environment";
import { PersistConfig } from "@hcworkspace/data-models/estimate-models";


export const persistConfig: PersistConfig = {
    production : environment.production,
    estimateURI: environment.estimateURI,
    consumerURI: environment.consumerURI,
    picklistURI: environment.picklistURI,
    systemURI: environment.systemURI,
    toolsURI: environment.toolsURI,
    takeoffURI: environment.takeoffURI,
    takeoffV2_URI: environment.takeoffV2_URI,
    tpassUrl: environment.tpassUrl,
    redirectUrl: environment.redirectUrl,
    clientIdQ: environment.clientIdQ,
    consumerKey: environment.consumerKey,
    authenticationURI: environment.authenticationURI,
    productId: environment.productId,
    logoutUrl: environment.logoutUrl,
    licenseURI: environment.licenseURI,
    productSKU: environment.honeycombProductSKU,
    closeoutURI: environment.closeoutURI,
    drawingsURI: environment.drawingsURI,
    productSKUs: environment.productSKUs,
    trialproductSKUs: environment.trialproductSKUs,
    licenseURIv2: environment.licenseURIv2,
    authenticationURIv2: environment.authenticationURIv2,
    featureFlagURI: environment.featureFlagURI,
    useTakeoffV2: environment.useTakeoffV2,
    companySettingsURI: environment.companySettingsURI,
    applicationSettingsURI: environment.applicationSettingsURI,
    contractManagementURI: environment.contractManagementURI
  }
