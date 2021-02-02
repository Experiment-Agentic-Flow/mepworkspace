import { Product } from "@hcworkspace/data-models/estimate-models";

export interface MepLicenseConfig {
  productSKUs: Product[];
  trialproductSKUs: Product[];
  licenseURI: string;
  licenseURIv2: string;
  authenticationURIv2: string;
  estimateURI: string;
  trimbleEcom: string;
}
