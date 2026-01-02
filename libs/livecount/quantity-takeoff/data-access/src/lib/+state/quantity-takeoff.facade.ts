import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import * as QuantityTakeoffQuery from './quantity-takeoff.selectors';
import { QuantityTakeoffItem, PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

/**
 * Ngrx facade provides access to takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFacade {
  quantityTakeoffItem$: Observable<QuantityTakeoffItem>;
  constructor(
    private store: Store<any>,
    private actions$: Actions
  ) {
    this.quantityTakeoffItem$ = this.store.select(QuantityTakeoffQuery.getQuantityTakeoff);
  }

  cancelQuantityTakeoff() {
    this.store.dispatch(QuantityTakeoffAction.cancelQuantityTakeoff());
  }

  commitQuantityTakeoff() {
    this.store.dispatch(QuantityTakeoffAction.commitQuantityTakeoff());
  }

  commitSuccess(value: QuantityTakeoffItem) {
    this.store.dispatch(QuantityTakeoffAction.quantityTakeoffCommitSuccess({ payload: value }));
  }

  quantityResolved(quantityName: string) {
    this.store.dispatch(QuantityTakeoffAction.quantityResolved({ quantityName }));
  }
}
