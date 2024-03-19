import { environment } from '../../environments/environment';
import { ApplicationSettingsConfig } from '@hcworkspace/shared/application-settings/data-access';

export const applicationSettingsConfig: ApplicationSettingsConfig = {
  applicationHome: environment.applicationHome,
  regionKeys: ['UK', 'US', 'CA', 'BE', 'NL'],
};
