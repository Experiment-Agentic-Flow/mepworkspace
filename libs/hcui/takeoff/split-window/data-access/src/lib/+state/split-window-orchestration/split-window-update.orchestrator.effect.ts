import { Injectable } from '@angular/core';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import * as SplitWindowDrawingBroadcastActions from '../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';

@Injectable()
export class SplitWindowUpdateOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {}

  updateAnnotationGroupsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GraphicalTakeoffActions.updateAnnotationGroupsSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateAnnotationGroupsSuccess({
              annotationGroups: action.annotationGroups,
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

  updateLineItemsByChangingAnnotationGroupsFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          EstimateTakeoffActions.estimateTakeoffError,
          GraphicalTakeoffActions.updateAnnotationGroupsFailure,
          GraphicalTakeoffActions.updateTakeoffFailed
        ),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroupsFailure()
          );
        })
      ),
    { dispatch: false }
  );

  updateTakeoffByScaleChangeSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChangeSuccess({
              drawingId: action.drawingId,
            })
          );
        })
      ),
    { dispatch: false }
  );
}
