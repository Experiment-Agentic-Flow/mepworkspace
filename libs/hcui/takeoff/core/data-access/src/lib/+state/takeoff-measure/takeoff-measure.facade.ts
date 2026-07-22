import { Injectable, Signal } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasure } from '@hcworkspace/hcui/takeoff/core/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TakeoffAction from '../core-takeoff.actions';
import * as TakeoffMeasureAction from './takeoff-measure.actions';
import * as TakeoffMeasureQuery from './takeoff-measure.selectors';
import * as TakeoffContextQuery from '../takeoff-context/takeoff-context.selectors';

/**
 * Ngrx facade for the TakeoffMeasureComponent
 * @remarks For use by the component only
 */
@Injectable()
export class TakeoffMeasureFacade {
  takeoffMeasure$: Observable<TakeoffMeasure>;
  isMeasureLinked$: Observable<boolean>;
  updateTakeoffCount$: Observable<{ quantity: number }>;
  updateTakeoffLength$: Observable<{ quantity: number }>;
  isLinkedMeasureCommitted$: Observable<boolean>;

  constructor(
    private store: Store<any>,
    actions$: Actions
  ) {
    this.takeoffMeasure$ = this.store.select(TakeoffMeasureQuery.getTakeoffMeasureDetails);
    this.isMeasureLinked$ = this.store.select(TakeoffMeasureQuery.getIsTakeoffMeasureLinked);

    this.updateTakeoffCount$ = actions$.pipe(ofType(TakeoffAction.updateTakeoffCount));
    this.updateTakeoffLength$ = actions$.pipe(ofType(TakeoffAction.updateTakeoffLength));
    this.isLinkedMeasureCommitted$ = this.store.select(TakeoffContextQuery.getIsLinkedMeasureCommitted);
  }

  countUpdated(count: number) {
    this.store.dispatch(TakeoffMeasureAction.countUpdated({ quantity: count }));
  }

  lengthUpdated(length: number) {
    this.store.dispatch(TakeoffMeasureAction.lengthUpdated({ quantity: length }));
  }

  measureTypeSelected(measureType: ItemMeasureType) {
    this.store.dispatch(TakeoffMeasureAction.measureTypeSelected({ measureType }));
  }

  countCleared() {
    this.store.dispatch(TakeoffMeasureAction.countCleared());
  }

  lengthCleared() {
    this.store.dispatch(TakeoffMeasureAction.lengthCleared());
  }
}
