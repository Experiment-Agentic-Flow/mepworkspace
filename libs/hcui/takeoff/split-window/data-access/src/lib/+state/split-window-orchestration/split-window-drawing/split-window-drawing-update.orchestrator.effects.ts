import { Injectable, Signal } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { FeatureFlags } from '../../../../../../split-window-flags';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/takeoff/orchestrator/data-access';

/* This effects are used dispatch actions when broadcast actions are dispatched from split window drawing module in separate window scenario
 * in order to keep the state in sync between main application and split window drawing module
 */
@Injectable()
export class SplitWindowDrawingUpdateOrchestratorEffects {
  isUpdateFaultToleranceEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_FaultToleranceUpdate
  );
  
  constructor(
    private actions$: Actions,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  /* This effect is used to dispatch updateLineItemByChangingAnnotationGroup action from graphical takeoff module when broadcastUpdateLineItemByChangingAnnotationGroup action is dispatched
   * broadcastUpdateLineItemByChangingAnnotationGroup action is dispatched from split window drawing module only in separate window scenario
   */
  broadcastUpdateLineItemByChangingAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup),
      map((action) => {
        if (this.isUpdateFaultToleranceEnabled()) {
          const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
            estimateId: action.payload.annotationDetails.annotationGroup.estimateId,
            estimateLineItemQuantityUpdates: [
              {
                estimateLineItemId: action.payload.annotationDetails.annotationGroup.estimateLineItemId,
                length: action.payload.annotationDetails.countedLength,
                count: action.payload.annotationDetails.countedCount,
              },
            ],
            annotationGroups: [action.payload.annotationDetails.annotationGroup],
          };
          return GraphicalTakeoffActions.updateTakeoff({
            updateTakeoffInformation: updateTakeoffInformation,
            actionType: action.payload.actionType,
          });
        } else {
          const itemIds = action.payload.itemIds;
          const annotationDetails = action.payload.annotationDetails;
          return GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
            itemIds: itemIds,
            annotationDetails: annotationDetails,
          });
        }
      })
    )
  );

  broadcastSaveAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastSaveAnnotationGroups),
      map((action) => {
        return AnnotationCommands.saveAnnotationGroups(action.payload);
      })
    )
  );
}
