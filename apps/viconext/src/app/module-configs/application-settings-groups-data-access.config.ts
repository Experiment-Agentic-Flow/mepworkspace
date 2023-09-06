import { ApplicationSettingsGroupsConfig } from '@hcworkspace/shared/platform/application-settings-groups/data-access';
import { environment } from '../../environments/environment';

export const applicationSettingsGroupsConfig: ApplicationSettingsGroupsConfig = {
    applicationSettingsURI: environment.applicationSettingsURI,
};
