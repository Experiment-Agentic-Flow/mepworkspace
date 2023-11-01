import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import * as QuantityTakeoffPanelAction from './quantity-takeoff-panel/quantity-takeoff-panel.actions';
import * as QuantityTakeoffQuery from './quantity-takeoff.selectors';
import { QuantityTakeoffItem, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { switchMap, take } from 'rxjs/operators';

/**
 * Ngrx facade provides access to takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFacade {
  quantityTakeoffStarted$: Observable<QuantityTakeoffItem>;
  quantityTakeoffCancelled$: Observable<void>;
  quantityTakeoffCommitted$: Observable<void>;
  quantityTakeoffItem$: Observable<QuantityTakeoffItem>;
  quantityTakeoffPanelOpened$:Observable<boolean>;
  constructor(private store: Store<any>, private actions$: Actions) {
    this.quantityTakeoffItem$ = this.store.select(QuantityTakeoffQuery.getQuantityTakeoff);
    this.quantityTakeoffPanelOpened$ = this.store.select(QuantityTakeoffQuery.getPanelState);

    this.quantityTakeoffStarted$ = this.actions$.pipe(
      ofType(QuantityTakeoffAction.activateQuantityTakeoffPanel),
      switchMap(() => this.store.select(QuantityTakeoffQuery.getQuantityTakeoff).pipe(take(1))),
    );

    this.quantityTakeoffCancelled$ = this.actions$.pipe(
      ofType(QuantityTakeoffPanelAction.quantityTakeoffPanelCancelled, QuantityTakeoffPanelAction.quantityTakeoffPanelClosed)
    );

    this.quantityTakeoffCommitted$ = this.actions$.pipe(
      ofType(QuantityTakeoffAction.quantityTakeoffCommitSuccess)
    );
  }

  cancelQuantityTakeoff() {
    this.store.dispatch(QuantityTakeoffAction.cancelQuantityTakeoff());
  }

  commitQuantityTakeoff() {
    this.store.dispatch(QuantityTakeoffAction.commitQuantityTakeoff());
  }

  onAddQuantityTakeoffButtonClick(){
    this.store.dispatch(QuantityTakeoffAction.activateQuantityTakeoffPanel());
  }

  commitSuccess(value: QuantityTakeoffItem){
    this.store.dispatch(QuantityTakeoffAction.quantityTakeoffCommitSuccess({ payload: value }));
  }

  quantityResolved(quantityName: string) {
    this.store.dispatch(QuantityTakeoffAction.quantityResolved({ quantityName }));
  }

  updateTakeoffQuantitiesInfo(quantityName: string, quantity: QuantityValue){
    this.store.dispatch(QuantityTakeoffAction.updateTakeoffQuantitiesInfo({ quantityName, quantity }));
  }

  // updateQuantityTakeoffCount(quantity: QuantityValue) {
  //   this.store.dispatch(QuantityTakeoffAction.updateQuantityTakeoffCount({ quantity }));
  // }

  // updateQuantityTakeoffWidth(quantity: QuantityValue) {
  //   this.store.dispatch(QuantityTakeoffAction.updateQuantityTakeoffWidth({ quantity }));
  // }

  // updateQuantityTakeoffHeight(quantity: QuantityValue) {
  //   this.store.dispatch(QuantityTakeoffAction.updateQuantityTakeoffHeight({ quantity }));
  // }

  // updateQuantityTakeoffPerimeter(quantity: QuantityValue) {
  //   this.store.dispatch(QuantityTakeoffAction.updateQuantityTakeoffPerimeter({ quantity }));
  // }

  // updateQuantityTakeoffElementSurfaceArea(quantity: QuantityValue) {
  //   this.store.dispatch(QuantityTakeoffAction.updateQuantityTakeoffElementSurfaceArea({ quantity }));
  // }
}
