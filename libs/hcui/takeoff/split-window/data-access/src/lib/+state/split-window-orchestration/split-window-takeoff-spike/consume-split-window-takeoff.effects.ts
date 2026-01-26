import { Injectable } from '@angular/core';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../../split-window-drawing-broadcast.actions';

@Injectable()
export class ConsumeSplitWindowTakeoffEffects {
  constructor(private actions$: Actions) {}

  scaleChangeInProgress$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingBroadcastActions.broadcastScaleChangeInProgress),
        map((action) => {
          return DrawingCommands.scaleChangeInProgress({
            newScale: action.newScale,
            drawing: action.drawing,
            scaleMultiplier: action.scaleMultiplierRatio,
          });
        })
      ),
    { dispatch: false }
  );
}
