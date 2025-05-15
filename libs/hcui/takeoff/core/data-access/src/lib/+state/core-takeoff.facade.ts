import { Injectable, Signal } from '@angular/core';
import { DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, map } from 'rxjs';
import { filter, switchMap, take, withLatestFrom } from 'rxjs/operators';
import * as CoreTakeoffAction from './core-takeoff.actions';
import * as TakeoffQuery from './core-takeoff.selectors';
import * as TakeoffMeasureAction from './takeoff-measure/takeoff-measure.actions';
import * as TakeoffMeasureQuery from './takeoff-measure/takeoff-measure.selectors';
import * as TakeoffPanelQuery from './takeoff-panel/takeoff-panel.selectors';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';

/**
 * Ngrx facade provides access to core takeoff feature state
 * @remarks For use within the various takeoff feature libraries
 */
@Injectable({ providedIn: 'root' })
export class CoreTakeoffFacade {
  activeTakeoff$: Observable<ActiveTakeoff>;
  measureTypeChanged$: Observable<{ measureType: ItemMeasureType }>;
  isMeasureLinked$: Observable<boolean>;
  takeoffQuantityCleared$: Observable<void>;
  takeoffStarted$: Observable<ActiveTakeoff>;
  takeoffFinished$: Observable<void>;
  takeoffSuccess$: Observable<void>;
  takeoffError$: Observable<void>;
  contentLoadFailed$: Observable<boolean>;
  
  // Added properties for the tabbed container
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  showEstimateAssembliesTakeoff$: Observable<boolean>;
  showRecommendedTakeoff$: Observable<boolean>;
  isAutoFittingsEnabled$: Observable<boolean>;
  designationsEnabled: Signal<boolean>;

  constructor(
    private store: Store<any>, 
    private actions$: Actions,
    private featureFlagsApi: FeatureFlagsApi
  ) {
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

    this.isMeasureLinked$ = this.store.select(TakeoffMeasureQuery.getIsTakeoffMeasureLinked);

    this.takeoffError$ = this.actions$.pipe(ofType(CoreTakeoffAction.takeoffCommitFailure));

    this.contentLoadFailed$ = this.store.select(TakeoffPanelQuery.getContentLoadFailed);
    
    // Initialize additional properties
    this.designationsEnabled = this.featureFlagsApi.getFlagStatus('TruEst_Designations');
    
    // Initialize the properties with some mock implementations
    // In a real implementation, these would be connected to actual store selectors
    this.showHvacTakeoff$ = this.store.select(TakeoffQuery.getSelectedEstimate).pipe(
      map(selectedEstimate => selectedEstimate?.industry === DiscriminatorIndustry.HVAC)
    );
    
    this.showAssembliesTakeoff$ = this.store.select(TakeoffQuery.getSelectedEstimate).pipe(
      map(selectedEstimate => selectedEstimate?.industry !== DiscriminatorIndustry.HVAC)
    );
    
    this.showEstimateAssembliesTakeoff$ = this.store.select(TakeoffQuery.getSelectedEstimate).pipe(
      filter(selectedEstimate => Boolean(selectedEstimate)),
      map(selectedEstimate => Boolean(selectedEstimate))
    );
    
    this.showRecommendedTakeoff$ = this.store.select(TakeoffQuery.getSelectedEstimate).pipe(
      filter(selectedEstimate => Boolean(selectedEstimate)),
      map(selectedEstimate => selectedEstimate?.industry === DiscriminatorIndustry.Electrical)
    );
    
    const isDrawingSelected$ = this.store.select(TakeoffQuery.getSelectedDrawing).pipe(
      withLatestFrom(this.store.select(TakeoffQuery.getSelectedEstimateId)),
      map(([drawing, estimateId]) => {
        return drawing?.id !== estimateId;
      })
    );
    
    this.isAutoFittingsEnabled$ = combineLatest([
      isDrawingSelected$,
      this.activeTakeoff$.pipe(map(takeoff => takeoff?.measureType === ItemMeasureType.Length)),
    ]).pipe(
      map(([isDrawingSelected, isLengthMeasure]) => {
        return isDrawingSelected && isLengthMeasure;
      })
    );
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
