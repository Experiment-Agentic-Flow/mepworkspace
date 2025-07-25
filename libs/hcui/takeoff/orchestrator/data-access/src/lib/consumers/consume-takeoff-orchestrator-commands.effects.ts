import { Injectable } from '@angular/core';
import {
  TakeoffOrchestratorCommands,
  TakeoffOrchestratorCommandsUnion,
} from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import * as TakeoffOrchestratorActions from '../+state/takeoff-orchestrator.actions';

@Injectable()
export class ConsumeTakeoffOrchestratorCommandsEffects {
  constructor(private actions$: Actions<TakeoffOrchestratorCommandsUnion>) {}

  updateTakeoff$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(TakeoffOrchestratorCommands.updateTakeoff),
      map((action) => {
        return TakeoffOrchestratorActions.updateTakeoff({
          updateTakeoffInformation: action.updateTakeoffInformation,
          actionType: action.actionType,
        });
      })
    );
  });

  updateTakeoffByScaleChange$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(TakeoffOrchestratorCommands.updateTakeoffByScaleChange),
      map((action) => {
        return TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId: action.estimateId,
            newScale: action.newScale,
            drawingId: action.drawingId,
            scaleMultiplierRatio: action.scaleMultiplierRatio,
          },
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
