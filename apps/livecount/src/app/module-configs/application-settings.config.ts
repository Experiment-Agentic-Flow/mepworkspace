import { environment } from '../../environments/environment';
import { ApplicationSettingsConfig } from '@hcworkspace/application-settings';

export const applicationSettingsConfig: ApplicationSettingsConfig = {
  applicationSettingsURI: environment.applicationSettingsURI,
  symbolPointsURI: environment.symbolPointsURI,
  regionLocales: environment.regionLocales,
  productSkus: environment.productSKUs,
  trialProductSkus: environment.trialproductSKUs
};
