import { inject, Injectable, Signal } from '@angular/core';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffContext } from '@hcworkspace/hcui/takeoff/core/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import * as CoreTakeoffAction from '../+state/core-takeoff.actions';
import * as TakeoffQuery from '../+state/core-takeoff.selectors';
import * as TakeoffMeasureAction from '../+state/takeoff-measure/takeoff-measure.actions';
import * as TakeoffMeasureQuery from '../+state/takeoff-measure/takeoff-measure.selectors';
import * as TakeoffPanelAction from '../+state/takeoff-panel/takeoff-panel.actions';
import * as TakeoffPanelQuery from '../+state/takeoff-panel/takeoff-panel.selectors';
import * as TakeoffContextQuery from '../+state/takeoff-context/takeoff-context.selectors';

/**
 * `CoreTakeoffApiService`
 * Implements the CoreTakeoffApi abstract class that provides access to core takeoff state and operations.
 * @remarks Accesses NgRx store and actions directly. Provided as CoreTakeoffApi in HcuiTakeoffCoreDataAccessModule.
 */
@Injectable({
  providedIn: 'root',
})
export class CoreTakeoffApiService implements CoreTakeoffApi {
  private readonly store = inject(Store<any>);
  private readonly actions$ = inject(Actions);

  activeTakeoff$: Observable<ActiveTakeoff> = this.store.select(TakeoffQuery.getTakeoff);
  activeTakeoff: Signal<ActiveTakeoff> = this.store.selectSignal(TakeoffQuery.getTakeoff);
  isMeasureLinked$: Observable<boolean> = this.store.select(TakeoffMeasureQuery.getIsTakeoffMeasureLinked);
  takeoffContext$: Observable<TakeoffContext> = this.store.select(TakeoffContextQuery.getTakeoffContext);
  contentLoadFailed$: Observable<boolean> = this.store.select(TakeoffPanelQuery.getContentLoadFailed);
  linkedMeasureCommitRequested$: Observable<void> = this.actions$.pipe(
    ofType(TakeoffPanelAction.requestLinkedMeasureCommit)
  );
  measureTypeChanged$: Observable<{ measureType: ItemMeasureType }> = this.actions$.pipe(
    ofType(TakeoffMeasureAction.measureTypeSelected, CoreTakeoffAction.measureTypeChanged)
  );
  takeoffQuantityCleared$: Observable<void> = this.actions$.pipe(
    ofType(TakeoffMeasureAction.countCleared, TakeoffMeasureAction.lengthCleared)
  );
  takeoffStarted$: Observable<ActiveTakeoff> = this.actions$.pipe(
    ofType(CoreTakeoffAction.detailsLoaded),
    switchMap(() => this.store.select(TakeoffQuery.getTakeoff).pipe(take(1)))
  );
  takeoffFinished$: Observable<void> = this.actions$.pipe(
    ofType(
      TakeoffPanelAction.panelCancelled,
      TakeoffPanelAction.panelClosed,
      CoreTakeoffAction.takeoffCommitSuccess,
      CoreTakeoffAction.takeoffEditSuccess
    )
  );
  takeoffCreated$: Observable<void> = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitSuccess));
  takeoffError$: Observable<void> = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitFailure));
  takeoffSaved$: Observable<void> = this.actions$.pipe(
    ofType(CoreTakeoffAction.takeoffEditSuccess, CoreTakeoffAction.takeoffCommitSuccess)
  );

  cancelTakeoff(): void {
    this.store.dispatch(CoreTakeoffAction.cancelTakeoff());
  }

  commitTakeoff(): void {
    this.store.dispatch(CoreTakeoffAction.commitTakeoff());
  }

  updateTakeoffCount(quantity: number): void {
    this.store.dispatch(CoreTakeoffAction.updateTakeoffCount({ quantity }));
  }

  updateTakeoffLength(quantity: number): void {
    this.store.dispatch(CoreTakeoffAction.updateTakeoffLength({ quantity }));
  }

  descriptionUpdated(description: string): void {
    this.store.dispatch(CoreTakeoffAction.descriptionUpdated({ description }));
  }

  catalogNumberUpdated(catalogNumber: string): void {
    this.store.dispatch(CoreTakeoffAction.catalogNumberUpdated({ catalogNumber }));
  }

  itemTypeUpdated(itemType: string): void {
    this.store.dispatch(CoreTakeoffAction.itemTypeUpdated({ itemType }));
  }

  manufacturerUpdated(manufacturer: string): void {
    this.store.dispatch(CoreTakeoffAction.manufacturerUpdated({ manufacturer }));
  }

  measureTypeChanged(measureType: ItemMeasureType, isLengthAndCount: boolean = false): void {
    this.store.dispatch(CoreTakeoffAction.measureTypeChanged({ measureType, isLengthAndCount }));
  }

  generateNewItemId(): void {
    this.store.dispatch(CoreTakeoffAction.generateNewItemId());
  }
}
