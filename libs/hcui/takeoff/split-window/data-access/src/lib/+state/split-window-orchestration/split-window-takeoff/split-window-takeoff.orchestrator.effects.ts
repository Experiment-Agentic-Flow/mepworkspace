import { inject, Injectable } from '@angular/core';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffMeasureActions from '@hcworkspace/hcui/takeoff/core/data-access';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';

@Injectable()
export class SplitWindowTakeOffOrchestratorEffects {
  private coreTakeoffApi = inject(CoreTakeoffApi);

  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {}

  setActiveTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffActions.CoreTakeoffAction.detailsLoaded),
        withLatestFrom(
          this.splitWindowDrawingFacade.isWindowDrawingDetached$,
          this.coreTakeoffApi.takeoffStarted$,
          this.coreTakeoffApi.takeoffContext$
        ),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _, takeoffStarted, takeoffContext]) => {
          this.broadcastService.publish(
            SplitWindowBroadcastActions.broadcastSetActiveTakeoff({
              itemDescription: action.details.description,
              estimateLineItemId: takeoffStarted.id,
              measureType: action.details.measureType,
              isAssembly: action.details.isAssembly,
              mode: takeoffStarted.mode,
              isTwoStageCommit: takeoffContext.isTwoStageCommit ?? false,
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
          this.broadcastService.publish(SplitWindowBroadcastActions.broadcastFinishTakeoffFromSplitTakeoff());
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
            SplitWindowBroadcastActions.broadcastChangeMeasureType({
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
          this.broadcastService.publish(SplitWindowBroadcastActions.broadcastLengthCleared());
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
          this.broadcastService.publish(SplitWindowBroadcastActions.broadcastCountCleared());
        })
      ),
    { dispatch: false }
  );

  broadcastToggleTakeoffOnDrawingCompare$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastToggleTakeoffOnDrawingCompare),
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
          const description =
            action.type === EstimateTakeoffActions.createLineItemSuccess.type
              ? action.item.itemDescription
              : action.assemblyView.header.itemDescription;
          this.broadcastService.publish(SplitWindowBroadcastActions.broadcastTakeoffSuccess({ description }));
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
            SplitWindowBroadcastActions.broadcastTakeoffThroughSagaSuccess({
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
            SplitWindowBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess({
              itemDescription: action.itemDescription,
              numberOfFittings: action.numberOfFittings,
            })
          );
        })
      ),
    { dispatch: false }
  );

  takeoffCreated$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.takeoffCreated),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowBroadcastActions.broadcastTakeoffCreated({
              annotationGroups: action.takeoffInformation.annotationGroups,
            })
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
          this.broadcastService.publish(SplitWindowBroadcastActions.broadcastTakeoffFailure());
        })
      ),
    { dispatch: false }
  );
}
