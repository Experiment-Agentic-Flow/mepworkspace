import { MepLicenseConfig } from "@hcworkspace/meplicense";
import { environment } from "../../environments/environment";

export const mepLicenseConfig: MepLicenseConfig = {
  productSKU: environment.productSKU,
  trialproductSKU: environment.trialproductSKU,
  licenseURI: environment.licenseURI,
  licenseURIv2: environment.licenseURIv2,
  authenticationURIv2: environment.authenticationURIv2,
  estimateURI: environment.estimateURI,
  trimMetProductSKU: environment.trimMetProductSKU,
  trimMetTrialProductSKU: environment.trimMetTrialProductSKU
}
