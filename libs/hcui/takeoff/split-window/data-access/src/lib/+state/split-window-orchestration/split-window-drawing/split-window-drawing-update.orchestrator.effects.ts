import { Injectable, Signal } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../../split-window-flags';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';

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

  /* This effect is used to dispatch updateLineItemByChangingAnnotationGroup action from graphical takeoff module when broadcastUpdateLineItemsByChangingAnnotationGroups action is dispatched
   * broadcastUpdateLineItemsByChangingAnnotationGroups action is dispatched from split window drawing module only in separate window scenario
   */
  broadcastUpdateLineItemsByChangingAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroups),
      map((action) => {
        if (this.isUpdateFaultToleranceEnabled()) {
          const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
            estimateId: action.payload.batchToSend[0].annotationDetails.annotationGroup.estimateId,
            ...action.payload.batchToSend.reduce(
              (result, item) => {
                result.estimateLineItemQuantityUpdates.push({
                  estimateLineItemId: item.annotationDetails.annotationGroup.estimateLineItemId,
                  length: item.annotationDetails.countedLength,
                  count: item.annotationDetails.countedCount,
                });
                result.annotationGroups.push(item.annotationDetails.annotationGroup);
                return result;
              },
              { estimateLineItemQuantityUpdates: [], annotationGroups: [] }
            ),
          };
          return GraphicalTakeoffActions.updateTakeoff({
            updateTakeoffInformation: updateTakeoffInformation,
            actionType: action.payload.batchToSend[0].actionType,
          });
        } else {
          return GraphicalTakeoffActions.updateLineItemsByChangingAnnotationGroups({
            updateLineItemsBatch: action.payload.batchToSend,
          });
        }
      })
    )
  );

  broadcastSaveAnnotationGroupsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastSaveAnnotationGroupsSuccess),
      map((action) => {
        return AnnotationCommands.syncSaveAnnotationGroupsSuccess(action.annotationGroups);
      })
    )
  );
}
