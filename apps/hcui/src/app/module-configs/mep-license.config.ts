import { environment } from "../../environments/environment";
import { MepLicenseConfig } from '@hcworkspace/shared/mep-license/data-access';

export const mepLicenseConfig: MepLicenseConfig = {
  productSKUs: environment.productSKUs,
  trialproductSKUs: environment.trialproductSKUs,
  licenseURI: environment.licenseURI,
  licenseURIv2: environment.licenseURIv2,
  authenticationURIv2: environment.authenticationURIv2,
  estimateURI: environment.estimateURI,
  trimbleEcom: environment.trimbleEcom
}
