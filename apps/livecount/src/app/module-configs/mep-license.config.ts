import { environment } from "../../environments/environment";
import { MepLicenseConfig } from '@hcworkspace/shared/mep-license/data-access';

export const mepLicenseConfig: MepLicenseConfig = {
  productSKUs: environment.productSKUs,
  trialproductSKUs: environment.trialproductSKUs,
  licenseURI: 'placeholder_licenseURI',
  licenseURIv2: environment.licenseURIv2,
  estimateURI: 'placeholder_estimateURI',
  trimbleEcom: 'placeholder_trimbleEcom',
}
