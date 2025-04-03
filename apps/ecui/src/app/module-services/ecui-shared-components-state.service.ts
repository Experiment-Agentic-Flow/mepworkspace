import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ecui/shared/components';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EcuiSharedComponentsStateService extends StateService {
  userSettings$: Observable<any>;

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade,
  ) {
    super();
    this.userSettings$ = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$;
  }

  public saveUserSettings(settings) {
    this.sharedUserSettingsFacade.saveUserSettings(settings?.value as UserSettingsData);
  }

  updateUserSettings(propertyPath: string, data: any) {
    this.sharedUserSettingsFacade.updateUserSettings(propertyPath, data);
  }
}
