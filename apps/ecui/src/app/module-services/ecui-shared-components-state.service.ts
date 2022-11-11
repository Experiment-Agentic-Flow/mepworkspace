import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { StateService } from '@hcworkspace/ecui/shared/components';
import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';

@Injectable({
  providedIn: 'root',
})
export class EcuiSharedComponentsStateService extends StateService {
  userSettings$: Observable<any>;

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService
  ) {
    super();
    this.userSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$;
  }

  public saveUserSettings(settings) {
    this.sharedUserSettingsFacade.saveUserSettings(settings?.value as UserSettingsData);
  }

  updateUserSettings(propertyPath: string, data: any) {
    this.sharedUserSettingsFacade.updateUserSettings(propertyPath, data);
  }
}
