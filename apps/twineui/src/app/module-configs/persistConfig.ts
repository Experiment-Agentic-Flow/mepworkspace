import { TwinePersistConfig } from "@hcworkspace/twine-persist";
import { environment } from "../../environments/environment";

export const persistConfig: TwinePersistConfig = {
  env: environment.env,
  production: environment.production,
  estimateURI: environment.estimateURI,
  consumerURI: environment.consumerURI,
  picklistURI: environment.picklistURI,
  systemURI: environment.systemURI,
  toolsURI: environment.toolsURI,
  takeoffURI: environment.takeoffURI,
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
  costLibraryURI: environment.costLibraryURI,
  unitURI: environment.unitURI,
  wbsURI: environment.wbsURI,
  logRocketProjectId: environment.logRocketProjectId,
  companySettingsURI: environment.companySettingsURI,
  applicationSettingsURI: environment.applicationSettingsURI,
  contractManagementURI: environment.contractManagementURI,

  //devnote: intentionally not added; trying to loosen the coupling between twine and hcui environment files
  productSKUs: [],
  trialproductSKUs: [],
  licenseURIv2: environment.licenseURIv2,
  authenticationURIv2: environment.authenticationURIv2,
  featureFlagURI: environment.featureFlagURI,
  takeoffV2_URI: '',
  useTakeoffV2: false,
  showAptrinsic: environment.showAptrinsic
}
