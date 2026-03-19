import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/grid-views/feature';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MepGridViewsFeatureStateService extends StateService {
  isGridEdited$: Observable<boolean>;

  constructor(
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
  ) {
    super();
    this.isGridEdited$ = this.quantityTakeoffManagerFacade.isGridEdited$;
  }

  setGridEdited(isGridEdited: boolean) {
    this.quantityTakeoffManagerFacade.setGridEdited(isGridEdited);
  }
}
