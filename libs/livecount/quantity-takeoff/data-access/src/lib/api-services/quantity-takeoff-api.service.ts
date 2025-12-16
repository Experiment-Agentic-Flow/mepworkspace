import { Injectable } from '@angular/core';
import { Objects3DIdentifier } from '../models/objects-3D-Identifier';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as quantityTakeoffManagerQuery from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.selectors';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffApiService implements QuantityTakeoffApi {
  objects3DToHighlight$: Observable<Objects3DIdentifier>;
  isGridViewUpdated$: Observable<boolean>;
  selectedView$: Observable<View>;
  constructor(private store: Store, private mepGridViewsFacade: MepGridViewsFacade,) {
    this.objects3DToHighlight$ = store.select(quantityTakeoffManagerQuery.getObjects3DToHighlight);
    this.isGridViewUpdated$ = this.mepGridViewsFacade.isGridViewUpdated$;
    this.selectedView$ = this.mepGridViewsFacade.selectedView$;
  }

  setIsGridUpdated(isUpdated: boolean): void {
    this.mepGridViewsFacade.setIsGridUpdated(isUpdated);
  }

  loadSelectedViewGridConfig = (): Promise<any> => this.mepGridViewsFacade.loadSelectedViewGridConfig();
}
