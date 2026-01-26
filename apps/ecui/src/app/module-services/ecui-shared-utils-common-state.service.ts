import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ecui/utils-common';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EcuiUtilsCommonStateService extends StateService {
  userSettings$: Observable<any>;
  isUserSettingsLoaded$: Observable<boolean>;

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private sharedUserCompanySettingsApi: SharedUserCompanySettingsApi
  ) {
    super();
    this.userSettings$ = this.sharedUserCompanySettingsApi.userCompanySettings$;
    this.isUserSettingsLoaded$ = this.sharedUserSettingsFacade.IsUserSettingsLoaded$;
  }

  public saveUserSettings(settings) {
    this.sharedUserSettingsFacade.saveUserSettings(settings?.value as UserSettingsData);
  }
}
