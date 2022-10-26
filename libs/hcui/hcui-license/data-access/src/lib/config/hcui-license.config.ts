import { Product } from '@hcworkspace/hcui/hcui-license/data-access';

export interface HcuiLicenseConfig {
  productSKUs: Product[];
  trialproductSKUs: Product[];
  licenseURI: string;
  licenseURIv2: string;
  estimateURI: string;
  trimbleEcom: string;
}
