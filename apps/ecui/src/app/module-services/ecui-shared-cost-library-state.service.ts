import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ecui/shared/cost-library/feature';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EcuiSharedCostLibraryStateService extends StateService {
  userSettings$: Observable<any>;

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi
  ) {
    super();
    this.userSettings$ = this.sharedGraphicalTakeoffSettingsApi.graphicalTakeoffSettings$;
  }

  public saveUserSettings(settings) {
    this.sharedUserSettingsFacade.saveUserSettings(settings?.value as UserSettingsData);
  }
}
