import { HcuiLicenseConfig } from '@hcworkspace/hcui/hcui-license/data-access';
import { environment } from '../../environments/environment';

export const mepLicenseConfig: HcuiLicenseConfig = {
  productSKUs: environment.productSKUs,
  trialproductSKUs: environment.trialproductSKUs,
  licenseURI: environment.licenseURI,
  licenseURIv2: environment.licenseURIv2,
  estimateURI: environment.estimateURI,
  trimbleEcom: environment.trimbleEcom,
};
