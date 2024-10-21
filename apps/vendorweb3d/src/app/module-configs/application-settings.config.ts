import { ApplicationSettingsConfig } from '@hcworkspace/shared/application-settings/data-access';
import { environment } from '../../environments/environment';

export const applicationSettingsConfig: ApplicationSettingsConfig = {
  applicationHome: environment.applicationHome,
  regionKeys: ['UK', 'US', 'CA'],
};
