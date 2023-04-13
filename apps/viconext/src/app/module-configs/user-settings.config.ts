import { environment } from '../../environments/environment';
import { UserSettingsConfig } from '@hcworkspace/shared/platform/user-settings-data-access';

export const userSettingsConfig: UserSettingsConfig = {
  applicationSettingsURI: environment.applicationSettingsURI,
  applicationId: environment.applicationId,
  hideFailureToast: false,
  hideSucessToast: false,
};
