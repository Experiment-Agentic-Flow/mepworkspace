import { Injectable } from '@angular/core';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as TakeoffOrchestratorAction from '../takeoff-orchestrator.actions';

@Injectable()
export class DeleteLineItemOrchestratorEffect {
  constructor(private actions$: Actions) {}

  deleteEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorAction.deleteLineItem),
      map((action) => GraphicalTakeoffActions.deleteTakeoff(action))
    )
  );
}
