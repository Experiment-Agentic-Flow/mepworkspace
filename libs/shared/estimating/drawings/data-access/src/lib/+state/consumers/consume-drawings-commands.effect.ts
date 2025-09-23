import { Injectable } from '@angular/core';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import { scaleChangeFailed, scaleChangeSuccess, selectDrawing  } from '../drawings.actions';

@Injectable()
export class ConsumeDrawingsCommandsEffect {
  constructor(private actions$: Actions) {}

  scaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingCommands.updateTakeoffByScaleChangeSuccess),
      map((action) => {
        return scaleChangeSuccess({ drawingId: action.drawingId, newScale: action.newScale });
      })
    )
  );

  scaleChangeFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingCommands.updateTakeoffByScaleChangeFailed),
      map((action) => {
        return scaleChangeFailed({ drawingId: action.drawingId });
      })
    )
  );

  selectDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingCommands.selectDrawing),
      map((action) => {
        return selectDrawing({ drawingId: action.drawingId });
      })
    )
  );
}
