import { MepLicenseConfig } from '@hcworkspace/hcui/mep-license/data-access';
import { environment } from '../../environments/environment';

export const mepLicenseConfig: MepLicenseConfig = {
  productSKUs: environment.productSKUs,
  trialproductSKUs: environment.trialproductSKUs,
  licenseURI: environment.licenseURI,
  licenseURIv2: environment.licenseURIv2,
  estimateURI: environment.estimateURI,
  trimbleEcom: environment.trimbleEcom,
};
