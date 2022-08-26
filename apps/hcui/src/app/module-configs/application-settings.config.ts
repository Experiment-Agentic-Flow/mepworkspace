import { environment } from '../../environments/environment';
import { ApplicationSettingsConfig } from '@hcworkspace/shared/application-settings/data-access';

export const applicationSettingsConfig: ApplicationSettingsConfig = {
  applicationSettingsURI: environment.applicationSettingsURI,
  symbolPointsURI: environment.symbolPointsURI,
  regionLocales: environment.regionLocales,
  productSkus: environment.productSKUs,
  trialProductSkus: environment.trialproductSKUs,
  applicationHome: '', //!MW! : Add to env files
};
