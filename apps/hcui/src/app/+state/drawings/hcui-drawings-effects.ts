import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { hcuiScaleChangeRequested } from './hcui-drawings-actions';

@Injectable()
export class HcuiAppDrawingsEffects {
  constructor(
    private actions$: Actions,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi
  ) {}

  hcuiHandleScaleChangeRequested$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(hcuiScaleChangeRequested),
        map((action) => {
          this.takeoffOrchestratorApi.updateTakeoffByScaleChange(
            action.newScale,
            action.drawingId,
            action.scaleMultiplier
          );
        })
      ),
    { dispatch: false }
  );
}
