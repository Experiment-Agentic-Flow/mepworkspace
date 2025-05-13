import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { scaleChangeRequested } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import * as DrawingsTakeoffOrchestratorSignalRActions from '@hcworkspace/shared/estimating/drawings/data-access';

@Injectable()
export class HcuiAppDrawingsEffects {
  constructor(
    private actions$: Actions,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi
  ) {}

  hcuiHandleScaleChangeRequested_OrchestratorLogic$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(scaleChangeRequested),
        map((action) => {
          this.takeoffOrchestratorApi.updateTakeoffByScaleChange(
            action.newScale,
            action.drawing.id,
            action.scaleMultiplier
          );
        })
      ),
    { dispatch: false }
  );

  createTakeoffHubConnection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(DrawingsTakeoffOrchestratorSignalRActions.createTakeoffHubConnection),
        map((action) => {
          this.takeoffOrchestratorApi.createTakeoffHubConnection(
            action.estimateId,
            action.userId,
            action.transactionId
          );
        })
      ),
    { dispatch: false }
  );

  disconnectTakeoffHub$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(DrawingsTakeoffOrchestratorSignalRActions.disconnectTakeoffHub),
        map((action) => {
          this.takeoffOrchestratorApi.disconnectTakeoffHub(action.estimateId, action.userId, action.transactionId);
        })
      ),
    { dispatch: false }
  );
}
