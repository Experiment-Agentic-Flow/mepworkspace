import { inject, Injectable } from '@angular/core';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';

/* This effects are used dispatch actions when broadcast actions are dispatched from split window drawing module in separate window scenario
 * in order to keep the state in sync between main application and split window drawing module
 */
@Injectable()
export class SplitWindowDrawingUpdateOrchestratorEffects {
  private readonly actions$ = inject(Actions);

  /* This effect is used to dispatch updateTakeoff action from graphical takeoff module when broadcastUpdateTakeoffWithSaga action is dispatched
   * broadcastUpdateTakeoffWithSaga action is dispatched from split window drawing module only in separate window scenario
   */
  broadcastUpdateTakeoffWithSaga$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastUpdateTakeoffWithSaga),
      map((action) => {
        return GraphicalTakeoffActions.updateTakeoff({
          updateTakeoffInformation: action.payload.updateTakeoffInformation,
        });
      })
    )
  );
}
