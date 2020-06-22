import { environment } from '../../environments/environment';
import { ApplicationSettingsConfig } from '@hcworkspace/application-settings';

export const applicationSettingsConfig: ApplicationSettingsConfig = {
  companySettingsURI: environment.companySettingsURI,
  applicationSettingsURI: environment.applicationSettingsURI,
  regionLocales: environment.regionLocales

};
