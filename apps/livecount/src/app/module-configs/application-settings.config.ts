import { environment } from '../../environments/environment';
import { ApplicationSettingsConfig } from '@hcworkspace/shared/application-settings/data-access';

export const applicationSettingsConfig: ApplicationSettingsConfig = {
  applicationSettingsURI: environment.applicationSettingsURI,
  applicationHome: environment.applicationHome,
  regionKeys: ['UK', 'US', 'CA', 'BE', 'NL'],
};
