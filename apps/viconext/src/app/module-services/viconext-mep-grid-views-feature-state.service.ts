import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/mep-grid-views/feature';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class VicoNextMepGridViewsFeatureStateService extends StateService {
  userSettings$: Observable<any> = this.sharedUserSettingsFacade.userSettings$;

  constructor(private sharedUserSettingsFacade: SharedUserSettingsFacade) {
    super();
  }

  updateUserSettings(propertyPath: string, payload: any) {
    this.sharedUserSettingsFacade.updateUserSettings(propertyPath, payload);
  }
}
