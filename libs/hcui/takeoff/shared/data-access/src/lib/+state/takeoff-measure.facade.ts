import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import * as TakeoffActions from './shared-takeoff.actions';
import * as TakeoffQuery from './shared-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class TakeoffMeasureFacade {
  readonly activeTakeoff$: Observable<ActiveTakeoff>;

  constructor(private store: Store<any>) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getActiveTakeoff);
  }

  countUpdated(count: number) {
    this.store.dispatch(TakeoffActions.takeoffCountUpdated({ count }));
  }

  lengthUpdated(length: number) {
    this.store.dispatch(TakeoffActions.takeoffLengthUpdated({ length }));
  }

  measureTypeSelected(measureType: ItemMeasureType) {
    this.store.dispatch(TakeoffActions.measureTypeSelected({ measureType }));
  }

  takeoffCountCleared() {
    this.store.dispatch(TakeoffActions.takeoffCountCleared());
  }

  takeoffLengthCleared() {
    this.store.dispatch(TakeoffActions.takeoffLengthCleared());
  }
}
