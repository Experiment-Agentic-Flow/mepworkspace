import { Product } from '@hcworkspace/data-models/estimate-models';

export interface HcuiLicenseConfig {
  productSKUs: Product[];
  trialproductSKUs: Product[];
  licenseURI: string;
  licenseURIv2: string;
  estimateURI: string;
  trimbleEcom: string;
}
