import { MepLicenseConfig } from "@hcworkspace/meplicense";
import { environment } from "../../environments/environment";

export const mepLicenseConfig: MepLicenseConfig = {
  tpassUrl: environment.tpassUrl,
  redirectUrl: environment.redirectUrl,
  clientIdQ: environment.clientIdQ,
  consumerKey: environment.consumerKey,
  authenticationURI: environment.authenticationURI,
  productId: environment.productId,
  logoutUrl: environment.logoutUrl,
  production: environment.production,
  estimateURI: environment.estimateURI,
  toolsURI: environment.toolsURI,
  takeoffURI: environment.takeoffURI,
  licenseURI: environment.licenseURI,
  productSKU: environment.productSKU,
  drawingsURI: environment.drawingsURI,
  closeoutURI: environment.closeoutURI,
  productSKUv2: environment.productSKU,
  trialproductSKU: environment.trialproductSKU,
  licenseURIv2: environment.licenseURIv2,
  authenticationURIv2: environment.authenticationURIv2,
  featureFlagURI: environment.featureFlagURI
}