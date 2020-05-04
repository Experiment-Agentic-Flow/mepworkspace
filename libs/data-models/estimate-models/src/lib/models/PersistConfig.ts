import { Product } from './product.model';
export interface PersistConfig {
  production: boolean;
  estimateURI: string;
  consumerURI: string;
  picklistURI: string;
  systemURI: string;
  toolsURI: string;
  takeoffURI: string;
  takeoffV2_URI: string;
  tpassUrl: string;
  redirectUrl: string;
  clientIdQ: string;
  consumerKey: string;
  productId: string;
  logoutUrl: string;

  authenticationURI: string;
  licenseURI: string;
  productSKU: string;
  drawingsURI: string;
  closeoutURI: string;
  productSKUs: Product[];
  trialproductSKUs: Product[];
  licenseURIv2: string;
  authenticationURIv2: string;
  featureFlagURI: string;
  useTakeoffV2: boolean;
  companySettingsURI: string;
  applicationSettingsURI: string;
  contractManagementURI: string;
}
