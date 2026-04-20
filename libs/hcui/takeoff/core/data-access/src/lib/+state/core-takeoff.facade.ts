import { Injectable, Signal, inject, signal } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffContext } from '@hcworkspace/hcui/takeoff/core/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import * as CoreTakeoffAction from './core-takeoff.actions';
import * as TakeoffQuery from './core-takeoff.selectors';
import * as TakeoffMeasureAction from './takeoff-measure/takeoff-measure.actions';
import * as TakeoffMeasureQuery from './takeoff-measure/takeoff-measure.selectors';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import * as TakeoffPanelQuery from './takeoff-panel/takeoff-panel.selectors';
import * as TakeoffContextQuery from './takeoff-context/takeoff-context.selectors';

/**
 * Ngrx facade provides access to core takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class CoreTakeoffFacade {
  private store = inject(Store<any>);
  private actions$ = inject(Actions);

  // State //
  activeTakeoff$: Observable<ActiveTakeoff>;
  activeTakeoff: Signal<ActiveTakeoff> = this.store.selectSignal(TakeoffQuery.getTakeoff);
  isMeasureLinked$: Observable<boolean>;
  takeoffContext$: Observable<TakeoffContext> = this.store.select(TakeoffContextQuery.getTakeoffContext);
  takeoffContext: Signal<TakeoffContext> = this.store.selectSignal(TakeoffContextQuery.getTakeoffContext);

  /**
   * Emits when the takeoff requests a commit of the actively linked measure.
   * Note: Only emits for linked measures, when not linked no external commit is necessary.
   */
  linkedMeasureCommitRequested$: Observable<void>;

  contentLoadFailed$: Observable<boolean>;

  // Events //
  /**
   * Emits when the measure type is changed
   */
  measureTypeChanged$: Observable<{ measureType: ItemMeasureType }>;

  /**
   * Emits when the quantity (count or length) is cleared
   */
  takeoffQuantityCleared$: Observable<void>;

  /**
   * Emits when a takeoff has been started (creating or editing)
   */
  takeoffStarted$: Observable<ActiveTakeoff>;

  /**
   * Emits when a takeoff has finished (created, edited or cancelled).
   * Does not emit on error.
   */
  takeoffFinished$: Observable<void>;

  /**
   * Emits when a takeoff is successfully created
   */
  takeoffCreated$: Observable<void>;

  /**
   * Emits when there is an error during takeoff creation or edits
   */
  takeoffError$: Observable<void>;

  /**
   * Emits when a takeoff is successfully created or edited
   */
  takeoffSaved$: Observable<void>;

  constructor() {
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
      ofType(
        TakeoffPanelAction.panelCancelled,
        TakeoffPanelAction.panelClosed,
        CoreTakeoffAction.takeoffCommitSuccess,
        CoreTakeoffAction.takeoffEditSuccess
      )
    );

    this.takeoffSaved$ = this.actions$.pipe(
      ofType(CoreTakeoffAction.takeoffEditSuccess, CoreTakeoffAction.takeoffCommitSuccess)
    );

    this.linkedMeasureCommitRequested$ = this.actions$.pipe(ofType(TakeoffPanelAction.requestLinkedMeasureCommit));
    this.takeoffCreated$ = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitSuccess));
    this.isMeasureLinked$ = this.store.select(TakeoffMeasureQuery.getIsTakeoffMeasureLinked);
    this.takeoffError$ = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitFailure));
    this.contentLoadFailed$ = this.store.select(TakeoffPanelQuery.getContentLoadFailed);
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

  measureTypeChanged(measureType: ItemMeasureType, isLengthAndCount: boolean = false) {
    this.store.dispatch(CoreTakeoffAction.measureTypeChanged({ measureType, isLengthAndCount: isLengthAndCount }));
  }

  generateNewItemId() {
    this.store.dispatch(CoreTakeoffAction.generateNewItemId());
  }
}
