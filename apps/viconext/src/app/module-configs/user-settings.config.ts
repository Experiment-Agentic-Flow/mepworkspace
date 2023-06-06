import { environment } from '../../environments/environment';
import { UserSettingsConfig } from '@hcworkspace/shared/platform/user-settings-data-access';

export const userSettingsConfig: UserSettingsConfig = {
  applicationSettingsURI: '',
  applicationId: environment.applicationId,
  hideSucessToast: true,
  hideFailureToast: false,
};
