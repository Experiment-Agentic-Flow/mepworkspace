import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/mep-grid-views/feature';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable, combineLatest } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MEP_GRID_VIEWS_FEATURE_KEY } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class MepGridViewsFeatureStateService extends StateService {
  viewSettingsGroupKey$: Observable<string>;
  isGridEdited$: Observable<boolean>;

  constructor(
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade
  ) {
    super();

    this.viewSettingsGroupKey$ = combineLatest([
      this.customerFacade.selectedCustomerId$,
      this.mepAuthenticateFacade.userId$,
    ]).pipe(
      map(([customerId, userId]) => {
        if (customerId && userId) {
          return `${customerId}.${environment.applicationId}.${userId}.${MEP_GRID_VIEWS_FEATURE_KEY}`;
        }
      })
    );

    this.isGridEdited$ = this.quantityTakeoffManagerFacade.isGridEdited$;
  }

  setGridEdited(isGridEdited: boolean) {
    this.quantityTakeoffManagerFacade.setGridEdited(isGridEdited);
  }
}
