import { Injectable } from '@angular/core';
import * as SplitWindowDrawingBroadcastActions from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';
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
    private splitWindowDrawingFacade: SplitWindowDrawingFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {}

  setActiveTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffActions.CoreTakeoffAction.detailsLoaded),
        withLatestFrom(
          this.splitWindowDrawingFacade.isWindowDrawingDetached$,
          this.coreTakeoffFacade.takeoffStarted$
        ),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _, takeoffStarted]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastSetActiveTakeoff({
              itemDescription: action.details.description,
              estimateLineItemId: takeoffStarted.id,
              measureType: action.details.measureType,
              isAssembly: action.details.isAssembly,
              mode: takeoffStarted.mode,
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
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([_, __]) => {
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastFinishTakeoffFromSplitTakeoff());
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
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastChangeMeasureType({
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
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastLengthCleared());
        })
      ),
    { dispatch: false }
  );

  countCleared$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffMeasureActions.MeasureTakeoffAction.countCleared),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastCountCleared());
        })
      ),
    { dispatch: false }
  );

  broadcastToggleTakeoffOnDrawingCompare$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare),
      map((action) => {
        return EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: action.payload.toggleTakeoff });
      })
    )
  );

  /* This effect is used to dispatch broadcastTakeoffSuccess action from split-window-drawing module when createLineItemSuccess or createAssemblySuccess is dispatched
   * This is needed only in separate window mode. broadcastTakeoffSuccess action is handled in split-window-drawing module in order to show toast message in split-window-drawing window
   */
  takeoffLineItemSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.createLineItemSuccess, EstimateTakeoffActions.createAssemblySuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          const description = action.item.itemDescription;
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastTakeoffSuccess({ description }));
        })
      ),
    { dispatch: false }
  );

  /* This effect is used to dispatch broadcastTakeoffThroughSagaSuccess action from split-window-drawing module when takeoffThroughSagaSuccess is dispatched
   * This is needed only in separate window mode.
   * broadcastTakeoffThroughSagaSuccess action is handled in split-window-drawing module in order to show toast message in split-window-drawing window
   */
  takeoffThroughSagaSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.takeoffThroughSagaSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess({
              itemDescription: action.itemDescription,
            })
          );
        })
      ),
    { dispatch: false }
  );

  /* This effect is used to dispatch broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess action from split-window-drawing module when takeoffThroughSagaWithAutomaticFittingsSuccess is dispatched
   * This is needed only in separate window mode.
   * broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess action is handled in split-window-drawing module in order to show toast message in split-window-drawing window for automatic fittings
   */
  takeoffThroughSagaWithAutomaticFittingsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.takeoffThroughSagaWithAutomaticFittingsSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess({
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
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            AnnotationsBroadcastActions.broadcastSaveAnnotationGroupBySagaSuccess(action.payload)
          );
        })
      ),
    { dispatch: false }
  );

  /** This effect is used to dispatch broadcastTakeoffFailure action from split-window-drawing module when takeoffCommitFailure is dispatched
   * This is needed only in separate window mode.
   * broadcastTakeoffFailure action is handled in split-window-drawing module in order to show toast message in split-window-drawing window when takeoff failed
   */
  takeoffFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CoreTakeoffAction.takeoffCommitFailure),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastTakeoffFailure());
        })
      ),
    { dispatch: false }
  );
}
