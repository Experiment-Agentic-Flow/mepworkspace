import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { SplitWindowActions } from '../split-window-drawing.actions';
import { SplitWindowDrawingCommands } from '@hcworkspace/hcui/takeoff/split-window/api';

@Injectable()
export class SplitWindowDrawingCommandsEffects {
  constructor(private actions$: Actions) {}

  updateTakeoffByScaleChange$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(SplitWindowDrawingCommands.updateTakeoffByScaleChange),
      map((action) => {
        return SplitWindowActions.updateTakeoffByScaleChange({
          estimateId: action.estimateId,
          scale: action.scale,
          drawingId: action.drawingId,
          scaleMultiplier: action.scaleMultiplier,
        });
      })
    );
  });
}
