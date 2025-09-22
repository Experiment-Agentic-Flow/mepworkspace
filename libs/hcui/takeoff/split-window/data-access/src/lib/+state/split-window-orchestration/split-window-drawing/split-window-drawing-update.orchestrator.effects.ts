import { Injectable, Signal } from '@angular/core';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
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
          const uniqueItemsMap = action.payload.batchToSend.reduce(
            (accumulator, item) => {
              const itemId = item.annotationDetails.annotationGroup.estimateLineItemId;
              const currentCount = item.annotationDetails.countedCount;
              const currentLength = item.annotationDetails.countedLength;

              // Invariant: For any given itemId, the last duplicate (there are elements from the array
              // that could have the same itemId) has the highest count/length.
              // Therefore, we simply overwrite on each occurrence so the last one wins.
              accumulator[itemId] = {
                itemId,
                count: currentCount,
                length: currentLength,
              };
              return accumulator;
            },
            {} as { [itemId: string]: { itemId: string; count: number; length: number } }
          );

          const distinctLineItemUpdates = Object.values(uniqueItemsMap).map((item) => ({
            estimateLineItemId: item.itemId,
            length: item.length,
            count: item.count,
          }));

          const allAnnotationGroups = action.payload.batchToSend.map((item) => item.annotationDetails.annotationGroup);

          const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
            estimateId: action.payload.batchToSend[0].annotationDetails.annotationGroup.estimateId,
            annotationIdsToDelete: action.payload.batchToSend[0].annotationIdsToDelete,
            estimateLineItemQuantityUpdates: distinctLineItemUpdates,
            annotationGroups: allAnnotationGroups,
          };

          return GraphicalTakeoffActions.updateTakeoff({
            updateTakeoffInformation,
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
}
