import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { TakeoffOrchestratorApi, TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { handleScaleChangeRequested } from './drawings.actions';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';

@Injectable()
export class DrawingsEffects {
  constructor(
    private actions$: Actions,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi
  ) {}

  handleScaleChangeRequested$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(handleScaleChangeRequested),
        map((action) => {
          this.takeoffOrchestratorApi.updateTakeoffByScaleChange(
            action.estimateId,
            action.newScale,
            action.drawingId,
            action.scaleMultiplier
          );
        })
      ),
    { dispatch: false }
  );

  scaleChangeSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess),
        map((action) => DrawingCommands.scaleChangeSuccess({ drawingId: action.drawingId, newScale: action.newScale }))
      ),
    { dispatch: false }
  );
}
