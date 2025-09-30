import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import * as QuantityTakeoffPanelAction from './quantity-takeoff-panel/quantity-takeoff-panel.actions';
import * as QuantityTakeoffQuery from './quantity-takeoff.selectors';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager/quantity-takeoff-manager.actions';
import { QuantityTakeoffItem, PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { map, shareReplay, withLatestFrom } from 'rxjs/operators';

/**
 * Ngrx facade provides access to takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFacade {
  quantityTakeoffStarted$: Observable<QuantityTakeoffItem>;
  quantityTakeoffCancelled$: Observable<void>;
  quantityTakeoffCommitted$: Observable<{ payload: QuantityTakeoffItem; type: string }>;
  quantityTakeoffItem$: Observable<QuantityTakeoffItem>;
  quantityTakeoffPanelOpened$: Observable<boolean>;
  constructor(
    private store: Store<any>,
    private actions$: Actions
  ) {
    this.quantityTakeoffItem$ = this.store.select(QuantityTakeoffQuery.getQuantityTakeoff);
    this.quantityTakeoffPanelOpened$ = this.store.select(QuantityTakeoffQuery.getPanelState);

    this.quantityTakeoffStarted$ = this.actions$.pipe(
      ofType(quantityTakeoffManagerAction.set3DView),
      withLatestFrom(this.store.select(QuantityTakeoffQuery.getQuantityTakeoff)),
      map(([_, takeoff]) => takeoff),
      // keep last emission for late subscribers; unsubscribes when no subscribers
      shareReplay({ bufferSize: 1, refCount: true })
    );

    this.quantityTakeoffCancelled$ = this.actions$.pipe(
      ofType(
        QuantityTakeoffPanelAction.quantityTakeoffPanelCancelled,
        QuantityTakeoffPanelAction.quantityTakeoffPanelClosed
      )
    );

    this.quantityTakeoffCommitted$ = this.actions$.pipe(ofType(quantityTakeoffManagerAction.addTakeoffEntrySuccess));
  }

  cancelQuantityTakeoff() {
    this.store.dispatch(QuantityTakeoffAction.cancelQuantityTakeoff());
  }

  commitQuantityTakeoff() {
    this.store.dispatch(QuantityTakeoffAction.commitQuantityTakeoff());
  }

  onAddQuantityTakeoffButtonClick() {
    this.store.dispatch(QuantityTakeoffAction.activateQuantityTakeoffPanel());
  }

  commitSuccess(value: QuantityTakeoffItem) {
    this.store.dispatch(QuantityTakeoffAction.quantityTakeoffCommitSuccess({ payload: value }));
  }

  quantityResolved(quantityName: string) {
    this.store.dispatch(QuantityTakeoffAction.quantityResolved({ quantityName }));
  }

  updateTakeoffQuantity(quantityName: string, quantity: PropertyDetail) {
    this.store.dispatch(QuantityTakeoffAction.updateTakeoffQuantity({ quantityName, quantity }));
  }
}
