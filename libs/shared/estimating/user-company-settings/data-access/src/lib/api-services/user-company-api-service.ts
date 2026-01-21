import { Injectable } from '@angular/core';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings-api';
import { SharedUserCompanySettingsFacade } from '../+state/shared-user-company-settings.facade';

@Injectable({
  providedIn: 'root',
})
export class SharedUserCompanySettingsApiService implements SharedUserCompanySettingsApi {
  constructor(private sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade) {}

  userCompanySettings$ = this.sharedUserCompanySettingsFacade.userCompanySettings$;
  userCompanySettings = this.sharedUserCompanySettingsFacade.userCompanySettings;

  canvasSettings$ = this.sharedUserCompanySettingsFacade.canvasSettings$;
  canvasSettings = this.sharedUserCompanySettingsFacade.canvasSettings;
}
