import { Injectable } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import * as SharedTakeoffAction from './core-takeoff.actions';
import * as TakeoffQuery from './core-takeoff.selectors';
import * as TakeoffMeasureAction from './takeoff-measure/takeoff-measure.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import * as TakeoffMeasureQuery from './takeoff-measure/takeoff-measure.selectors';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';

/**
 * Ngrx facade provides access to core takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class CoreTakeoffFacade {
  activeTakeoff$: Observable<ActiveTakeoff>;
  measureTypeChanged$: Observable<{ measureType: ItemMeasureType }>;
  measureReadOnly$: Observable<boolean>;
  takeoffQuantityCleared$: Observable<void>;
  takeoffStarted$: Observable<ActiveTakeoff>;
  takeoffFinished$: Observable<void>;
  takeoffSuccess$: Observable<void>;
  takeoffError$: Observable<void>;

  constructor(private store: Store<any>, private actions$: Actions) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getTakeoff);

    this.takeoffStarted$ = this.actions$.pipe(
      ofType(SharedTakeoffAction.takeoffDetailsLoaded),
      switchMap(() => this.store.select(TakeoffQuery.getTakeoff).pipe(take(1)))
    );
    this.measureTypeChanged$ = this.actions$.pipe(
      ofType(TakeoffMeasureAction.measureTypeSelected, SharedTakeoffAction.measureTypeChanged)
    );

    this.takeoffQuantityCleared$ = this.actions$.pipe(
      ofType(TakeoffMeasureAction.takeoffCountCleared, TakeoffMeasureAction.takeoffLengthCleared)
    );

    this.takeoffFinished$ = this.actions$.pipe(
      ofType(
        TakeoffPanelAction.takeoffPanelCancelled,
        TakeoffPanelAction.takeoffPanelClosed,
        SharedTakeoffAction.takeoffCommitSuccess
      )
    );

    this.takeoffSuccess$ = this.actions$.pipe(ofType(SharedTakeoffAction.takeoffCommitSuccess));

    this.measureReadOnly$ = this.store.select(TakeoffMeasureQuery.getIsTakeoffMeasureTypeReadOnly);

    this.takeoffError$ = this.actions$.pipe(ofType(SharedTakeoffAction.takeoffCommitFailure));
  }

  updateTakeoffCount(quantity: number) {
    this.store.dispatch(SharedTakeoffAction.updateTakeoffCount({ quantity }));
  }

  updateTakeoffLength(quantity: number) {
    this.store.dispatch(SharedTakeoffAction.updateTakeoffLength({ quantity }));
  }

  cancelTakeoff() {
    this.store.dispatch(SharedTakeoffAction.cancelTakeoff());
  }

  commitTakeoff() {
    this.store.dispatch(SharedTakeoffAction.commitTakeoff());
  }

  updateTakeoffDescription(description: string) {
    this.store.dispatch(SharedTakeoffAction.updateTakeoffDescription({ description }));
  }

  updateTakeoffCatalogNumber(catalogNumber: string) {
    this.store.dispatch(SharedTakeoffAction.updateTakeoffCatalogNumber({ catalogNumber }));
  }

  updateTakeoffItemType(itemType: string) {
    this.store.dispatch(SharedTakeoffAction.updateTakeoffItemType({ itemType }));
  }

  updateTakeoffManufacturer(manufacturer: string) {
    this.store.dispatch(SharedTakeoffAction.updateTakeoffManufacturer({ manufacturer }));
  }

  measureTypeChanged(measureType: ItemMeasureType) {
    this.store.dispatch(SharedTakeoffAction.measureTypeChanged({ measureType }));
  }
}
