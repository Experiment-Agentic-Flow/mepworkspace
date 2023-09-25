import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/mep-grid-views/feature';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { filter, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MEP_GRID_VIEWS_FEATURE_KEY } from '@hcworkspace/livecount/mep-grid-views/data-access';

@Injectable({ providedIn: 'root' })
export class MepGridViewsFeatureStateService extends StateService {
  viewSettingsGroupKey$: Observable<string>;
  isGridEdited$: Observable<boolean>;

  constructor(
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();

    this.viewSettingsGroupKey$ = this.mepAuthenticateFacade.userId$.pipe(
      filter((userId) => !!userId),
      map((userId) => {
        return `${environment.applicationId}.${userId}.${MEP_GRID_VIEWS_FEATURE_KEY}`;
      })
    );
    this.isGridEdited$ = this.quantityTakeoffManagerFacade.isGridEdited$;
  }

  setGridEdited(isGridEdited: boolean) {
    this.quantityTakeoffManagerFacade.setGridEdited(isGridEdited);
  }
}
