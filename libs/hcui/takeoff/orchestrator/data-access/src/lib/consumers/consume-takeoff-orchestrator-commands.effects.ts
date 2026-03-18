import { Injectable, inject } from '@angular/core';
import {
  TakeoffOrchestratorCommands,
  TakeoffOrchestratorCommandsUnion,
} from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import * as TakeoffOrchestratorActions from '../+state/takeoff-orchestrator.actions';

@Injectable()
export class ConsumeTakeoffOrchestratorCommandsEffects {
  private actions$ = inject(Actions) as Actions<TakeoffOrchestratorCommandsUnion>;

  updateTakeoff$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(TakeoffOrchestratorCommands.updateTakeoff),
      map((action) => {
        return TakeoffOrchestratorActions.updateTakeoff({
          updateTakeoffInformation: action.updateTakeoffInformation,
        });
      })
    );
  });

  editTypical$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(TakeoffOrchestratorCommands.editTypical),
      map((action) => {
        return TakeoffOrchestratorActions.editTypical({
          editTypicalRequest: action.editTypicalRequest,
        });
      })
    );
  });
}
