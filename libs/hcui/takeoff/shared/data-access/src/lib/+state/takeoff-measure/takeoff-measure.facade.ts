import { Injectable } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/shared/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffAction from '../shared-takeoff.actions';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import * as TakeoffMeasureQuery from './takeoff-measure.selectors';

/**
 * Ngrx facade for the TakeoffMeasureComponent 
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class TakeoffMeasureFacade {
  takeoffMeasure$: Observable<TakeoffMeasure>;
  isTakeoffMeasureTypeReadOnly$: Observable<boolean>;
  updateTakeoffCount$: Observable<{ quantity: number }>;
  updateTakeoffLength$: Observable<{ quantity: number }>;

  constructor(private store: Store<any>, actions$: Actions) {
    this.takeoffMeasure$ = this.store.select(TakeoffMeasureQuery.getTakeoffMeasureDetails);
    this.isTakeoffMeasureTypeReadOnly$ = this.store.select(TakeoffMeasureQuery.getIsTakeoffMeasureTypeReadOnly);
    this.updateTakeoffCount$ = actions$.pipe(ofType(TakeoffAction.updateTakeoffCount));
    this.updateTakeoffLength$ = actions$.pipe(ofType(TakeoffAction.updateTakeoffLength));
  }

  countUpdated(count: number) {
    this.store.dispatch(TakeoffMeasureAction.takeoffCountUpdated({ count }));
  }

  lengthUpdated(length: number) {
    this.store.dispatch(TakeoffMeasureAction.takeoffLengthUpdated({ length }));
  }

  measureTypeSelected(measureType: ItemMeasureType) {
    this.store.dispatch(TakeoffMeasureAction.measureTypeSelected({ measureType }));
  }

  takeoffCountCleared() {
    this.store.dispatch(TakeoffMeasureAction.takeoffCountCleared());
  }

  takeoffLengthCleared() {
    this.store.dispatch(TakeoffMeasureAction.takeoffLengthCleared());
  }
}
