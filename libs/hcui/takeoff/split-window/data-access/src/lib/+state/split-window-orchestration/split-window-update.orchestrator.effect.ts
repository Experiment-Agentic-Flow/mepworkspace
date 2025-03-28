import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as SplitWindowDrawingBroadcastActions from '../split-window-drawing-broadcast.actions';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { filter, map, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class SplitWindowUpdateOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {}

  updateLineItemByChangingAnnotationGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess,
          GraphicalTakeoffActions.updateAnnotationGroupSuccess,
          GraphicalTakeoffActions.updateTakeoffSuccess
        ),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess()
          );
        })
      ),
    { dispatch: false }
  );

  updateLineItemByChangingAnnotationGroupFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          EstimateTakeoffActions.estimateTakeoffError,
          GraphicalTakeoffActions.updateAnnotationGroupFailure,
          GraphicalTakeoffActions.updateTakeoffFailed
        ),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure()
          );
        })
      ),
    { dispatch: false }
  );

  broadcastUpdateScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateScale),
      map((action) => {
        return TakeoffOrchestratorActions.updateScale({
          drawingId: action.payload.drawingId,
          scaleMultiplierRatio: action.payload.scaleMultiplier,
        });
      })
    )
  );
}
