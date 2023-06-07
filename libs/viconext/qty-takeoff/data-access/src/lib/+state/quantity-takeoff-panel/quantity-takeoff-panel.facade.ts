import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as QuantityTakeoffAction from '../quantity-takeoff.actions';
import * as QuantityTakeoffPanelAction from './quantity-takeoff-panel.actions';
import * as QuantityTakeoffPanelQuery from './quantity-takeoff-panel.selectors';


/**
 * Ngrx facade for the TakeoffPanelComponent 
 * @remarks For use by the component only
 */
@Injectable({ providedIn: 'any' })
export class QuantityTakeoffPanelFacade {

  isQuantityTakeoffPanelOpen$: Observable<boolean>;
  commitQuantityTakeoff$: Observable<void>;
  cancelQuantityTakeoff$: Observable<void>;

  constructor(private store: Store<any>, private actions$: Actions) {
    this.isQuantityTakeoffPanelOpen$ = this.store.select(QuantityTakeoffPanelQuery.getIsQuantityTakeoffPanelOpen);

    this.commitQuantityTakeoff$ = this.actions$.pipe(ofType(QuantityTakeoffAction.commitQuantityTakeoff));
    this.cancelQuantityTakeoff$ = this.actions$.pipe(ofType(QuantityTakeoffAction.cancelQuantityTakeoff));
  }

  quantityTakeoffPanelopened() {
    this.store.dispatch(QuantityTakeoffPanelAction.quantityTakeoffPanelOpened());
  }

  quantityTakeoffPanelCommitted() {
    this.store.dispatch(QuantityTakeoffPanelAction.quantityTakeoffPanelCommitted());
  }

  quantityTakeoffPanelCancelled() {
    this.store.dispatch(QuantityTakeoffPanelAction.quantityTakeoffPanelCancelled());
  }

  quantityTakeoffPanelClosed() {
    this.store.dispatch(QuantityTakeoffPanelAction.quantityTakeoffPanelClosed());
  }

  quantityTakeoffPanelDestroyed() {
    this.store.dispatch(QuantityTakeoffPanelAction.quantityTakeoffPanelDestroyed());
  }
}
