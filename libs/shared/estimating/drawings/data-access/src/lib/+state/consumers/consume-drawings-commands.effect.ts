import { Injectable } from '@angular/core';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import { selectDrawing } from '../drawings.actions';

@Injectable()
export class ConsumeDrawingsCommandsEffect {
  constructor(private actions$: Actions) {}

  selectDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingCommands.selectDrawing),
      map((action) => {
        return selectDrawing({ drawingId: action.drawingId });
      })
    )
  );
}
