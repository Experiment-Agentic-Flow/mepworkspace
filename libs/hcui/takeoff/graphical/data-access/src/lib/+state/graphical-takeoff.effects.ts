import { inject, Injectable } from '@angular/core';
import { TakeoffOrchestratorCommands } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';

@Injectable()
export class GraphicalTakeoffEffects {
  private readonly actions$ = inject(Actions);

  updateTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateTakeoff),
      map((action) => {
        return TakeoffOrchestratorCommands.updateTakeoff({
          updateTakeoffInformation: action.updateTakeoffInformation,
        });
      })
    )
  );
}
