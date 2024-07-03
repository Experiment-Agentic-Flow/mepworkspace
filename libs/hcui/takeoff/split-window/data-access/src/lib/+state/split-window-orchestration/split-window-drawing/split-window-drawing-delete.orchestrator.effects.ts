import { Injectable } from '@angular/core';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import { SplitWindowActions } from '../../split-window-drawing.actions';
import { SplitWindowDrawingBroadcastActions } from '../../split-window-drawing-broadcast.actions';

@Injectable()
export class SplitWindowDrawingDeleteOrchestratorEffects {
  constructor(private actions$: Actions) {}

  annotationGroupDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationEvents.annotationGroupDeleted),
      map(() => {
        return SplitWindowActions.deleteTakeoffCompleted();
      })
    )
  );

  broadcastDeleteTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastDeleteTakeoffSuccess),
      map((action) => {
        return AnnotationCommands.syncDeletedAnnotationGroup(action.annotationGroupId);
      })
    )
  );
}
