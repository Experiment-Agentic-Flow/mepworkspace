import { Injectable } from '@angular/core';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowActions } from '../../split-window-drawing.actions';

@Injectable()
export class SplitWindowDrawingLinkUnlinkOrchestratorEffects {
  constructor(private actions$: Actions) {}

  //the broadcasted action of syncLinkedAnnotationGroup from annotations command actions is mapped with an event action
  //that will be intercepted in window drawing and mapped with linkLineItemAnnotationCompleted from SplitPrimaryActions
  annotationGroupLinked$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationEvents.annotationGroupLinked),
      map(() => {
        return SplitWindowActions.linkLineItemAnnotationCompleted();
      })
    )
  );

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
      map((action) => {
        return AnnotationCommands.syncLinkedAnnotationGroup(
          action.estimateLineItemId,
          action.measurementId,
          action.itemDescription
        );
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
}
