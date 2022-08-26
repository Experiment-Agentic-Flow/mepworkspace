import { ApplicationSettingsConfig } from '@hcworkspace/shared/application-settings/data-access';
import { environment } from '../../environments/environment';


export const applicationSettingsConfig: ApplicationSettingsConfig = {
  applicationSettingsURI: environment.applicationSettingsURI,
  regionLocales: environment.regionLocales,
  applicationHome: environment.applicationHome,

  //!MW! : Add to env files...
  symbolPointsURI: '',
  productSkus: [],
  trialProductSkus: [],
};
