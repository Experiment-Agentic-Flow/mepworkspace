import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import * as QuantityTakeoffPanelAction from './quantity-takeoff-panel/quantity-takeoff-panel.actions';
import { QuantityTakeoffState } from './quantity-takeoff.reducer';
import * as QuantityTakeoffQuery from './quantity-takeoff.selectors';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';

/**
 * Ngrx facade provides access to takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFacade {
  quantityTakeoffStarted$: Observable<void>;
  quantityTakeoffFinished$: Observable<void>;
  quantityTakeoffItem$: Observable<QuantityTakeoffItem>;

  constructor(private store: Store<any>, private actions$: Actions) {
    this.quantityTakeoffItem$ = this.store.select(QuantityTakeoffQuery.getQuantityTakeoff);

    this.quantityTakeoffFinished$ = this.actions$.pipe(
      ofType(QuantityTakeoffPanelAction.quantityTakeoffPanelCancelled, QuantityTakeoffPanelAction.quantityTakeoffPanelClosed, QuantityTakeoffAction.quantityTakeoffCommitSuccess)
    );
  }

  cancelQuantityTakeoff() {
    this.store.dispatch(QuantityTakeoffAction.cancelQuantityTakeoff());
  }

  commitQuantityTakeoff() {
    this.store.dispatch(QuantityTakeoffAction.commitQuantityTakeoff());
  }

  onAddQuantityTakeoffButtonClick(){
    this.store.dispatch(QuantityTakeoffPanelAction.quantityTakeoffPanelOpened());
  }

  commitSuccess(){
    this.store.dispatch(QuantityTakeoffAction.quantityTakeoffCommitSuccess());
  }
}
