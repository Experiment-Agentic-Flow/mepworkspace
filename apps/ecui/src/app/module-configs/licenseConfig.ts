import { environment } from "../../environments/environment";
import { LicenseConfig } from "@hcworkspace/ecui/meplicense";

export const licenseConfig: LicenseConfig =
{
  //productSKUs: environment.productSKUs,
 // trialproductSKUs: environment.trialproductSKUs,
  coreFeature: environment.coreFeature,
  licenseType: environment.licenseType,
  licenseURI: environment.licenseURI,
 // licenseURIv2: environment.licenseURIv2,
 // authenticationURIv2: environment.authenticationURIv2,
  estimateURI: environment.estimateURI
}
