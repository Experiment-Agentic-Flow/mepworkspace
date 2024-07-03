import { Injectable } from '@angular/core';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as SplitWindowDrawingBroadcastActions from '../../split-window-drawing-broadcast.actions';

/* This effects are used dispatch actions when broadcast actions are dispatched from split window drawing module in separate window scenario
 * in order to keep the state in sync between main application and split window drawing module
 */
@Injectable()
export class SplitWindowDrawingTakeoffOrchestratorEffects {
  constructor(private actions$: Actions) {}

  /* This effect is used to dispatch setCurrentAnnotationGroup action from annotations module when broadcastSetCurrentAnnotationGroup action is dispatched
   * BroadcastSetCurrentAnnotationGroup action is dispatched from split window drawing module only in separate window scenario
   */
  broadcastSetCurrentAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup),
      map((action) => {
        return AnnotationCommands.setCurrentAnnotationGroup(action.payload.currentAnnotation);
      })
    )
  );

  /* This effect is used to dispatch commitTakeoff action from core takeoff module when broadcastCommitTakeoffFromSplitDrawing action is dispatched
   * BroadcastCommitTakeoffFromSplitDrawing action is dispatched from split window drawing module only in separate window scenario when user clicks on commit takeoff on canvas context menu
   */
  broadcastCommitTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing),
      map(() => {
        return CoreTakeoffAction.commitTakeoff();
      })
    )
  );

  /* This effect is used to dispatch cancelTakeoff action from core takeoff module when broadcastCancelTakeoffFromSplitDrawing action is dispatched
   * broadcastCancelTakeoffFromSplitDrawing action is dispatched from split window drawing module only in separate window scenario when user clicks on cancel takeoff on canvas context menu
   */
  broadcastCancelTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing),
      map(() => {
        return CoreTakeoffAction.cancelTakeoff();
      })
    )
  );

  broadcastTakeoffCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastTakeoffCreated),
      map((action) => {
        return AnnotationCommands.syncSavedAnnotationGroup(action.annotationGroup);
      })
    )
  );
}
