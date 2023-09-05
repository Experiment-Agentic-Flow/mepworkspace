import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/mep-grid-views/feature';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class VicoNextMepGridViewsFeatureStateService extends StateService {
  userSettings$: Observable<any> = this.sharedUserSettingsFacade.userSettings$;

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {
    super();
  }

  updateUserSettings(propertyPath: string, payload: any) {
    this.sharedUserSettingsFacade.updateUserSettings(propertyPath, payload);
  }

  setSelectedViewId(viewId: string) {
    this.quantityTakeoffManagerFacade.setSelectedViewId(viewId);
  }

  setGridEdited(isGridEdited: boolean) {
    this.quantityTakeoffManagerFacade.setGridEdited(isGridEdited);
  }
}
