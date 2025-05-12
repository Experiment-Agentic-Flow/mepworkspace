import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { scaleChangeRequested } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';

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
}
