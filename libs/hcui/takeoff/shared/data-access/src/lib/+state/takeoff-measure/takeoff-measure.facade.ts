import { Injectable } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffActions from '../shared-takeoff.actions';
import * as TakeoffQuery from '../shared-takeoff.selectors';
import * as TakeoffMeasureActions from './takeoff-measure.actions';

@Injectable({ providedIn: 'any' })
export class TakeoffMeasureFacade {
  activeTakeoff$: Observable<ActiveTakeoff>;
  isTakeoffMeasureTypeReadOnly$: Observable<boolean>;
  updateTakeoffCount$: Observable<{ quantity: number }>;
  updateTakeoffLength$: Observable<{ quantity: number }>;

  constructor(private store: Store<any>, actions$: Actions) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getActiveTakeoff);
    this.isTakeoffMeasureTypeReadOnly$ = this.store.select(TakeoffQuery.getIsTakeoffMeasureTypeReadOnly);
    this.updateTakeoffCount$ = actions$.pipe(ofType(TakeoffActions.updateTakeoffCount));
    this.updateTakeoffLength$ = actions$.pipe(ofType(TakeoffActions.updateTakeoffLength));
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
