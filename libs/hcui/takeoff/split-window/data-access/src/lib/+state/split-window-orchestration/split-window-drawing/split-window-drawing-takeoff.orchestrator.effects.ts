import { Injectable } from '@angular/core';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { selectDrawing } from 'libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.actions';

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
      ofType(SplitWindowBroadcastActions.broadcastSetCurrentAnnotationGroup),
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
      ofType(SplitWindowBroadcastActions.broadcastCommitTakeoffFromSplitDrawing),
      map((action) => {
        return CoreTakeoffAction.commitTakeoff({ annotationGroups: action.payload });
      })
    )
  );

  /* This effect is used to dispatch cancelTakeoff action from core takeoff module when broadcastCancelTakeoffFromSplitDrawing action is dispatched
   * broadcastCancelTakeoffFromSplitDrawing action is dispatched from split window drawing module only in separate window scenario when user clicks on cancel takeoff on canvas context menu
   */
  broadcastCancelTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastCancelTakeoffFromSplitDrawing),
      map(() => {
        return CoreTakeoffAction.cancelTakeoff();
      })
    )
  );

  broadcastTakeoffCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastTakeoffCreated),
      map((action) => {
        return AnnotationCommands.syncSavedAnnotationGroups(action.annotationGroups);
      })
    )
  );

  broadcastSelectDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastSelectDrawing),
      map((action) => {
        return selectDrawing({ drawingId: action.payload.drawingId });
      })
    )
  );
}
