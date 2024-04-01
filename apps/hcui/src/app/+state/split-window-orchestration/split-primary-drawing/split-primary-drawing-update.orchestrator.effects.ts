import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';

/* This effects are used dispatch actions when broadcast actions are dispatched from split primary drawing module in separate window scenario
 * in order to keep the state in sync between main application and split primary drawing module
 */
@Injectable()
export class SplitPrimaryDrawingUpdateOrchestratorEffects {
  constructor(private actions$: Actions) {}

  /* This effect is used to dispatch updateLineItemByChangingAnnotationGroup action from graphical takeoff module when broadcastUpdateLineItemByChangingAnnotationGroup action is dispatched
   * broadcastUpdateLineItemByChangingAnnotationGroup action is dispatched from split primary drawing module only in separate window scenario
   */
  broadcastUpdateLineItemByChangingAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup),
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
}
