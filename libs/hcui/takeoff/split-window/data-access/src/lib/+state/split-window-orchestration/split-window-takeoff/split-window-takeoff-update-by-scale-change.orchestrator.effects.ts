import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { filter, map, switchMap, withLatestFrom } from 'rxjs';
import { Injectable } from '@angular/core';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';
import * as EstimateTakeoffBroadcastActions from '@hcworkspace/takeoff/estimate/data-access';

@Injectable()
export class SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {}

  broadcastUpdateTakeoffByScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastUpdateTakeoffByScaleChange),
      map((action) => {
        return TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId: action.estimateId,
            newScale: action.scale,
            drawingId: action.drawingId,
            scaleMultiplierRatio: action.scaleMultiplier,
          },
        });
      })
    )
  );

 updateTakeoffByScaleChangeSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowBroadcastActions.broadcastUpdateTakeoffByScaleChangeSuccess({
              drawingId: action.drawingId,
              newScale: action.newScale,
            })
          );
        })
      ),
    { dispatch: false }
  );

  updateTakeoffByScaleChangeFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(SplitWindowBroadcastActions.broadcastUpdateTakeoffByScaleChangeFailed({ drawingId: action.drawingId }));
        })
      ),
    { dispatch: false }
  );

  // TO DO:
  // After TruEst_DEV_ScaleChange is deleted, the broadcastRefreshAuditTrailGrid$ effect needs to be removed.
  broadcastRefreshAuditTrailGrid$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateScaleSuccess),
        switchMap((action) => [
          this.broadcastService.publish(EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid()),
          this.broadcastService.publish(
            EstimateTakeoffBroadcastActions.broadcastRefreshDetailedAuditTrailGrid({ drawingId: action.drawingId })
          ),
        ])
      ),
    { dispatch: false }
  );
}
