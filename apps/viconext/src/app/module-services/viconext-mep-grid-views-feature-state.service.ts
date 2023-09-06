import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/mep-grid-views/feature';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { Observable } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map, withLatestFrom } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MEP_GRID_VIEWS_FEATURE_KEY } from '@hcworkspace/livecount/mep-grid-views/data-access';

@Injectable({ providedIn: 'root' })
export class VicoNextMepGridViewsFeatureStateService extends StateService {
  userSettings$: Observable<any> = this.sharedUserSettingsFacade.userSettings$;
  settingsGroupKey$: Observable<string>;

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade
  ) {
    super();

    this.settingsGroupKey$ = this.customerFacade.selectedCustomerId$.pipe(
      withLatestFrom(this.mepAuthenticateFacade.userId$),
      map(([customerId, userId]) => {
        if (customerId && userId) {
          return `${customerId}.${environment.applicationId}.${userId}.${MEP_GRID_VIEWS_FEATURE_KEY}`;
        }
      })
    );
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
