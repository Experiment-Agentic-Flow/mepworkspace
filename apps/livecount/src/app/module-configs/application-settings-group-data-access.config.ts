import { ApplicationSettingsGroupConfig } from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { environment } from '../../environments/environment';

export const applicationSettingsGroupConfig: ApplicationSettingsGroupConfig = {
    applicationSettingsURI: environment.applicationSettingsURI,
};
