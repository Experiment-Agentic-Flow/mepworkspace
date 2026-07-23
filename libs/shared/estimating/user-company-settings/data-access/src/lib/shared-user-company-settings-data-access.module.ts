import { NgModule } from '@angular/core';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { SharedUserCompanySettingsFacade } from './+state/shared-user-company-settings.facade';
import { SharedUserCompanySettingsApiService } from './api-services/user-company-api-service';

@NgModule({
  providers: [
    SharedUserCompanySettingsFacade,
    { provide: SharedUserCompanySettingsApi, useExisting: SharedUserCompanySettingsApiService },
  ],
})
export class SharedUserCompanySettingsDataAccessModule {}
