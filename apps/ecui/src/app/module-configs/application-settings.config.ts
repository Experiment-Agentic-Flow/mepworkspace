import { ApplicationSettingsConfig } from '@hcworkspace/shared/application-settings/data-access';
import { environment } from '../../environments/environment';

export const applicationSettingsConfig: ApplicationSettingsConfig = {
  regionLocales: environment.regionLocales,
  applicationHome: environment.applicationHome,
};
