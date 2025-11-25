import { Injectable } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowActions } from '../../split-window-drawing.actions';

@Injectable()
export class SplitWindowDrawingLinkUnlinkOrchestratorEffects {
  constructor(private actions$: Actions) {}

  unlinkLineItemAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastUnlinkLineItemAnnotationSuccess),
      map((action) => {
        return AnnotationCommands.syncUnlinkedAnnotationGroup([{ takeoffId: action.estimateLineItemId }]);
      })
    )
  );

  broadcastLinkLineItemAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastLinkLineItemAnnotationSuccess),
      map((_) => {
        return SplitWindowActions.linkLineItemAnnotationCompleted();
      })
    )
  );

  broadcastSyncSavedAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastSyncSavedAnnotationGroups),
      map((action) => {
        return AnnotationCommands.syncSavedAnnotationGroups(action.annotationGroups);
      })
    )
  );

  broadcastSyncLinkedAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastSyncLinkedAnnotationGroup),
      map((action) => {
        return AnnotationCommands.syncLinkedAnnotationGroup(
          action.estimateLineItemId,
          action.measurementId,
          action.itemDescription
        );
      })
    )
  );
}
