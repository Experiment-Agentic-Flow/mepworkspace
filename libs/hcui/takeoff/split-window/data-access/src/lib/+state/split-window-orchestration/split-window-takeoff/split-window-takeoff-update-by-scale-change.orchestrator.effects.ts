import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { map } from 'rxjs';
import { Injectable } from '@angular/core';

@Injectable()
export class SplitWindowTakeoffUpdateByScaleChangeOrchestratorEffects {
  constructor(private actions$: Actions) {}

  broadcastUpdateTakeoffByScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastUpdateTakeoffByScaleChange),
      map((action) => {
        return TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId: action.estimateId,
            newScale: action.scale,
            drawingId: action.drawingId,
            scaleMultiplierRatio: action.scaleMultiplier,
          },
        });
      })
    )
  );
}
