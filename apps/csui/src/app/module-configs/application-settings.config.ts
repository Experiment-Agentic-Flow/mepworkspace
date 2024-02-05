import { ApplicationSettingsConfig } from '@hcworkspace/shared/application-settings/data-access';
import { environment } from '../../environments/environment';

export const applicationSettingsConfig: ApplicationSettingsConfig = {
  applicationSettingsURI: environment.applicationSettingsURI,
  applicationHome: environment.applicationHome,
  regionKeys: environment.regionKeys,
};
