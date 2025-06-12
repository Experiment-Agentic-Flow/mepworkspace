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

  updateAnnotationGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GraphicalTakeoffActions.updateAnnotationGroupSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateAnnotationGroupSuccess({
              annotationGroup: action.annotationGroup,
            })
          );
        })
      ),
    { dispatch: false }
  );

  updateTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GraphicalTakeoffActions.updateTakeoffSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess(action.annotationGroupSaveObjects)
          );
        })
      ),
    { dispatch: false }
  );

  deleteLineItemsByAnnotationsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess()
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

  updateTakeoffByScaleChangeSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChangeSuccess({ drawingId: action.drawingId })
          );
        })
      ),
    { dispatch: false }
  );
}
