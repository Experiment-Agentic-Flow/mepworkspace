import { Injectable, signal, Signal } from '@angular/core';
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
        return GraphicalTakeoffActions.updateLineItemsByChangingAnnotationGroups({
          updateLineItemsBatch: action.payload.batchToSend,
        });
      })
    )
  );

  /* This effect is used to dispatch updateTakeoff action from graphical takeoff module when broadcastUpdateTakeoffWithSaga action is dispatched
   * broadcastUpdateTakeoffWithSaga action is dispatched from split window drawing module only in separate window scenario
   */
  broadcastUpdateTakeoffWithSaga$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastUpdateTakeoffWithSaga),
      map((action) => {
        return GraphicalTakeoffActions.updateTakeoff({
          updateTakeoffInformation: action.payload.updateTakeoffInformation,
          actionType: action.payload.actionType,
        });
      })
    )
  );
}
