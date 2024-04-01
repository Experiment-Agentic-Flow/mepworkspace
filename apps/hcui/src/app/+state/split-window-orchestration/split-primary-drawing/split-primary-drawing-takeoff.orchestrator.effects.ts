import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as AnnotationsBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';

/* This effects are used dispatch actions when broadcast actions are dispatched from split primary drawing module in separate window scenario
 * in order to keep the state in sync between main application and split primary drawing module
 */
@Injectable()
export class SplitPrimaryDrawingTakeoffOrchestratorEffects {
  constructor(private actions$: Actions) {}

  /* This effect is used to dispatch setCurrentAnnotationGroup action from annotations module when broadcastSetCurrentAnnotationGroup action is dispatched
   * BroadcastSetCurrentAnnotationGroup action is dispatched from split primary drawing module only in separate window scenario
   */
  broadcastSetCurrentAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup),
      map((action) => {
        return AnnotationsActions.setCurrentAnnotationGroup(action.payload.currentAnnotation);
      })
    )
  );

  /* This effect is used to dispatch commitTakeoff action from core takeoff module when broadcastCommitTakeoffFromSplitDrawing action is dispatched
   * BroadcastCommitTakeoffFromSplitDrawing action is dispatched from split primary drawing module only in separate window scenario when user clicks on commit takeoff on canvas context menu
   */
  broadcastCommitTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing),
      map(() => {
        return CoreTakeoffAction.commitTakeoff();
      })
    )
  );

  /* This effect is used to dispatch cancelTakeoff action from core takeoff module when broadcastCancelTakeoffFromSplitDrawing action is dispatched
   * broadcastCancelTakeoffFromSplitDrawing action is dispatched from split primary drawing module only in separate window scenario when user clicks on cancel takeoff on canvas context menu
   */
  broadcastCancelTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing),
      map(() => {
        return CoreTakeoffAction.cancelTakeoff();
      })
    )
  );

  /* This effect is used to dispatch saveAnnotationGroupBySagaSuccess from Annotations module when broadcastSaveAnnotationGroupBySagaSuccess action is dispatched
   * broadcastSaveAnnotationGroupBySagaSuccess action is broadcasted in SplitWindowTakeOffOrchestratorEffects on AnnotationsActions.saveAnnotationGroupBySagaSuccess action
   * this is done because split primary drawing state must be synchronized with main application state so that drawing legend displays the correct annotations
   */
  broadcastSaveAnnotationGroupBySagaSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsBroadcastActions.broadcastSaveAnnotationGroupBySagaSuccess),
      map((action) => {
        return AnnotationsActions.saveAnnotationGroupBySagaSuccess(action.payload);
      })
    )
  );
}
