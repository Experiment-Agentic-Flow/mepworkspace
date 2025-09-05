import { Injectable, Signal, computed, inject, signal } from '@angular/core';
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
import * as TakeoffPanelQuery from './takeoff-panel/takeoff-panel.selectors';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
/**
 * Ngrx facade provides access to core takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class CoreTakeoffFacade {
  private store = inject(Store<any>);
  private actions$ = inject(Actions);

  activeTakeoff$: Observable<ActiveTakeoff>;
  activeTakeoff: Signal<ActiveTakeoff> = this.store.selectSignal(TakeoffQuery.getTakeoff);
  measureTypeChanged$: Observable<{ measureType: ItemMeasureType }>;
  isMeasureLinked$: Observable<boolean>;
  takeoffQuantityCleared$: Observable<void>;
  takeoffStarted$: Observable<ActiveTakeoff>;
  takeoffFinished$: Observable<void>;
  panelCommitted$: Observable<void>;
  takeoffSuccess$: Observable<void>;
  takeoffError$: Observable<void>;
  contentLoadFailed$: Observable<boolean>;
  graphicalTakeoff = signal(false);
  takeoffSaveSuccess$: Observable<void>;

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

    this.takeoffSaveSuccess$ = this.actions$
      .pipe(ofType(CoreTakeoffAction.takeoffEditSuccess, CoreTakeoffAction.takeoffCommitSuccess));

    this.panelCommitted$ = this.actions$.pipe(ofType(TakeoffPanelAction.panelCommitted));

    this.takeoffSuccess$ = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitSuccess));

    this.isMeasureLinked$ = this.store.select(TakeoffMeasureQuery.getIsTakeoffMeasureLinked);

    this.takeoffError$ = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitFailure));

    this.contentLoadFailed$ = this.store.select(TakeoffPanelQuery.getContentLoadFailed);
  }

  cancelTakeoff() {
    this.store.dispatch(CoreTakeoffAction.cancelTakeoff());
  }

  commitTakeoff(annotationGroups?: AnnotationGroup[]) {
    this.store.dispatch(CoreTakeoffAction.commitTakeoff({ annotationGroups: annotationGroups }));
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

  setGraphicalTakeoff(value: boolean) {
    this.graphicalTakeoff.set(value);
  }
}
