import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffMeasureActions from '@hcworkspace/hcui/takeoff/core/data-access';
import { CoreTakeoffAction, CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as AnnotationsBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class SplitWindowTakeOffOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {}

  setActiveTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffActions.CoreTakeoffAction.detailsLoaded),
        withLatestFrom(
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$,
          this.coreTakeoffFacade.takeoffStarted$
        ),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _, takeoffStarted]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff({
              itemDescription: action.details.description,
              estimateLineItemId: takeoffStarted.id,
              measureType: action.details.measureType,
              isAssembly: action.details.isAssembly,
              mode: takeoffStarted.mode
            })
          );
        })
      ),
    { dispatch: false }
  );

  finishTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffActions.panelCancelled, TakeoffActions.panelClosed, CoreTakeoffAction.takeoffCommitSuccess),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([_, __]) => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastFinishTakeoffFromSplitTakeoff());
        })
      ),
    { dispatch: false }
  );

  //toDo find a better place for this; it's not related to takeoff
  selectAnnotationByEstimateLineItemId$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.selectAnnotationByEstimateLineItemId),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId({
              selectedLineItemId: action.selectedLineItemId,
            })
          );
        })
      ),
    { dispatch: false }
  );

  measureTypeChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TakeoffActions.MeasureTakeoffAction.measureTypeSelected,
          TakeoffActions.CoreTakeoffAction.measureTypeChanged
        ),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
              measureType: action.measureType,
            })
          );
        })
      ),
    { dispatch: false }
  );

  lengthCleared$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastLengthCleared());
        })
      ),
    { dispatch: false }
  );

  countCleared$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffMeasureActions.MeasureTakeoffAction.countCleared),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCountCleared());
        })
      ),
    { dispatch: false }
  );

  broadcastToggleTakeoffOnDrawingCompare$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare),
      map((action) => {
        return EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: action.payload.toggleTakeoff });
      })
    )
  );

  /* This effect is used to dispatch broadcastTakeoffSuccess action from split-primary-drawing module when createLineItemSuccess or createAssemblySuccess is dispatched
   * This is needed only in separate window mode. broadcastTakeoffSuccess action is handled in split-primary-drawing module in order to show toast message in split-primary-drawing window
   */
  takeoffLineItemSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.createLineItemSuccess, EstimateTakeoffActions.createAssemblySuccess),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          const description = action.item.itemDescription;
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastTakeoffSuccess({ description }));
        })
      ),
    { dispatch: false }
  );

  /* This effect is used to dispatch broadcastTakeoffThroughSagaSuccess action from split-primary-drawing module when takeoffThroughSagaSuccess is dispatched
   * This is needed only in separate window mode.
   * broadcastTakeoffThroughSagaSuccess action is handled in split-primary-drawing module in order to show toast message in split-primary-drawing window
   */
  takeoffThroughSagaSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.takeoffThroughSagaSuccess),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess({
              itemDescription: action.itemDescription,
            })
          );
        })
      ),
    { dispatch: false }
  );

  /* This effect is used to dispatch broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess action from split-primary-drawing module when takeoffThroughSagaWithAutomaticFittingsSuccess is dispatched
   * This is needed only in separate window mode.
   * broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess action is handled in split-primary-drawing module in order to show toast message in split-primary-drawing window for automatic fittings
   */
  takeoffThroughSagaWithAutomaticFittingsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.takeoffThroughSagaWithAutomaticFittingsSuccess),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess({
              itemDescription: action.itemDescription,
              numberOfFittings: action.numberOfFittings,
            })
          );
        })
      ),
    { dispatch: false }
  );

  //toDo find a better place for this; it's not related to takeoff
  saveAnnotationGroupBySagaSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.saveAnnotationGroupBySagaSuccess),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            AnnotationsBroadcastActions.broadcastSaveAnnotationGroupBySagaSuccess(action.payload)
          );
        })
      ),
    { dispatch: false }
  );

  /** This effect is used to dispatch broadcastTakeoffFailure action from split-primary-drawing module when takeoffCommitFailure is dispatched
   * This is needed only in separate window mode.
   * broadcastTakeoffFailure action is handled in split-primary-drawing module in order to show toast message in split-primary-drawing window when takeoff failed
   */
  takeoffFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CoreTakeoffAction.takeoffCommitFailure),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastTakeoffFailure());
        })
      ),
    { dispatch: false }
  );

  isPrimaryDrawingLoaded$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingLoaded),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          return EstimateTakeoffActions.setIsPrimaryDrawingLoaded({ isPrimaryDrawingLoaded: action.isPrimaryDrawingLoaded })
        })
      ),
  );
}
