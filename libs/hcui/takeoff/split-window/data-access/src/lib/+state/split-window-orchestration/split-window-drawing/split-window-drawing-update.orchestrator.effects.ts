import { Injectable } from '@angular/core';
import * as SplitWindowDrawingBroadcastActions from '../../split-window-drawing-broadcast.actions';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as AnnotationCommands from '@hcworkspace/shared/estimating/annotations/api';

/* This effects are used dispatch actions when broadcast actions are dispatched from split window drawing module in separate window scenario
 * in order to keep the state in sync between main application and split window drawing module
 */
@Injectable()
export class SplitWindowDrawingUpdateOrchestratorEffects {
  constructor(private actions$: Actions) {}

  /* This effect is used to dispatch updateLineItemByChangingAnnotationGroup action from graphical takeoff module when broadcastUpdateLineItemByChangingAnnotationGroup action is dispatched
   * broadcastUpdateLineItemByChangingAnnotationGroup action is dispatched from split window drawing module only in separate window scenario
   */
  broadcastUpdateLineItemByChangingAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup),
      map((action) => {
        const itemIds = action.payload.itemIds;
        const annotationDetails = action.payload.annotationDetails;
        return GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
          itemIds: itemIds,
          annotationDetails: annotationDetails,
        });
      })
    )
  );

  broadcastSaveAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastSaveAnnotationGroups),
      map((action) => {
        return AnnotationCommands.saveAnnotationGroups(action.payload);
      })
    )
  );
}
