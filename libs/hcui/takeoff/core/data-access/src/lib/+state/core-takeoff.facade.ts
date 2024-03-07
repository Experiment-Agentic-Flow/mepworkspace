import { Injectable } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import * as CoreTakeoffAction from './core-takeoff.actions';
import * as TakeoffQuery from './core-takeoff.selectors';
import * as TakeoffMeasureAction from './takeoff-measure/takeoff-measure.actions';
import * as TakeoffMeasureQuery from './takeoff-measure/takeoff-measure.selectors';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';

/**
 * Ngrx facade provides access to core takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class CoreTakeoffFacade {
  activeTakeoff$: Observable<ActiveTakeoff>;
  measureTypeChanged$: Observable<{ measureType: ItemMeasureType }>;
  measureReadOnly$: Observable<boolean>;
  isInEditMode$: Observable<boolean>;
  takeoffQuantityCleared$: Observable<void>;
  takeoffStarted$: Observable<ActiveTakeoff>;
  takeoffFinished$: Observable<void>;
  takeoffSuccess$: Observable<void>;
  takeoffError$: Observable<void>;
  isInLinkingMode$: Observable<boolean>;

  constructor(private store: Store<any>, private actions$: Actions) {
    this.activeTakeoff$ = this.store.select(TakeoffQuery.getTakeoff);

    this.takeoffStarted$ = this.actions$.pipe(
      ofType(CoreTakeoffAction.detailsLoaded),
      switchMap(() => this.store.select(TakeoffQuery.getTakeoff).pipe(take(1)))
    );
    this.measureTypeChanged$ = this.actions$.pipe(
      ofType(TakeoffMeasureAction.measureTypeSelected, CoreTakeoffAction.measureTypeChanged)
    );

    this.takeoffQuantityCleared$ = this.actions$.pipe(
      ofType(TakeoffMeasureAction.countCleared, TakeoffMeasureAction.lengthCleared)
    );

    this.takeoffFinished$ = this.actions$.pipe(
      ofType(TakeoffPanelAction.panelCancelled, TakeoffPanelAction.panelClosed, CoreTakeoffAction.takeoffCommitSuccess, CoreTakeoffAction.takeoffEditSuccess)
    );

    this.takeoffSuccess$ = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitSuccess));

    this.measureReadOnly$ = this.store.select(TakeoffMeasureQuery.getIsTakeoffMeasureReadOnly);

    this.isInEditMode$ = this.store.select(TakeoffMeasureQuery.getIsInEditMode);

    this.isInLinkingMode$ = this.store.select(TakeoffMeasureQuery.getIsInLinkingMode);

    this.takeoffError$ = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitFailure));
  }

  cancelTakeoff() {
    this.store.dispatch(CoreTakeoffAction.cancelTakeoff());
  }

  commitTakeoff() {
    this.store.dispatch(CoreTakeoffAction.commitTakeoff());
  }

  updateTakeoffCount(quantity: number) {
    this.store.dispatch(CoreTakeoffAction.updateTakeoffCount({ quantity }));
  }

  updateTakeoffLength(quantity: number) {
    this.store.dispatch(CoreTakeoffAction.updateTakeoffLength({ quantity }));
  }

  descriptionUpdated(description: string) {
    this.store.dispatch(CoreTakeoffAction.descriptionUpdated({ description }));
  }

  catalogNumberUpdated(catalogNumber: string) {
    this.store.dispatch(CoreTakeoffAction.catalogNumberUpdated({ catalogNumber }));
  }

  itemTypeUpdated(itemType: string) {
    this.store.dispatch(CoreTakeoffAction.itemTypeUpdated({ itemType }));
  }

  manufacturerUpdated(manufacturer: string) {
    this.store.dispatch(CoreTakeoffAction.manufacturerUpdated({ manufacturer }));
  }

  measureTypeChanged(measureType: ItemMeasureType) {
    this.store.dispatch(CoreTakeoffAction.measureTypeChanged({ measureType }));
  }

  generateNewItemId() {
    this.store.dispatch(CoreTakeoffAction.generateNewItemId());
  }
}
