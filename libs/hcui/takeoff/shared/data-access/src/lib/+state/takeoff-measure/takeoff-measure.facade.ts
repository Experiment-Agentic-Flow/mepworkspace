import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import * as TakeoffMeasureActions from './takeoff-measure.actions';
import * as TakeoffQuery from '../shared-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class TakeoffMeasureFacade {
  activeTakeoff$: Observable<ActiveTakeoff>;

  constructor(private store: Store<any>) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getActiveTakeoff);
  }

  countUpdated(count: number) {
    this.store.dispatch(TakeoffMeasureActions.takeoffCountUpdated({ count }));
  }

  lengthUpdated(length: number) {
    this.store.dispatch(TakeoffMeasureActions.takeoffLengthUpdated({ length }));
  }

  measureTypeSelected(measureType: ItemMeasureType) {
    this.store.dispatch(TakeoffMeasureActions.measureTypeSelected({ measureType }));
  }

  takeoffCountCleared() {
    this.store.dispatch(TakeoffMeasureActions.takeoffCountCleared());
  }

  takeoffLengthCleared() {
    this.store.dispatch(TakeoffMeasureActions.takeoffLengthCleared());
  }
}
