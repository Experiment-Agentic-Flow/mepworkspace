import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';

@Injectable()
export class SplitWindowUpdateScaleOrchestratorEffects {
  constructor(private actions$: Actions) {}

  broadcastUpdateScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale),
      map((action) => {
        return TakeoffOrchestratorActions.updateScale({
          drawingId: action.payload.drawingId,
          scaleMultiplierRatio: action.payload.scaleMultiplier,
        });
      })
    )
  );
}
