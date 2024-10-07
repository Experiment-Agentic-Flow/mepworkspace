import { Injectable } from '@angular/core';
import { Objects3DIdentifier } from '../models/objects-3D-Identifier';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as quantityTakeoffManagerQuery from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.selectors';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import * as quantityTakeoffManagerAction from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.actions';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffApiService implements QuantityTakeoffApi {
  objects3DToHighlight$: Observable<Objects3DIdentifier>;
  constructor(private store: Store) {
    this.objects3DToHighlight$ = store.select(quantityTakeoffManagerQuery.getObjects3DToHighlight);
  }
  loadColumnOptions(estimateId: string) {
    this.store.dispatch(quantityTakeoffManagerAction.loadColumnOptions({ estimateId }));
  }
}
