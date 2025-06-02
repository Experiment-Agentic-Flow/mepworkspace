import { Injectable } from '@angular/core';
import { DrawingsCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import { scaleChangeFailed } from '../drawings.actions';

@Injectable()
export class ConsumeDrawingsCommandsEffect {
  constructor(private actions$: Actions) {}

  scaleChangeFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsCommands.updateTakeoffByScaleChangeFailed),
      map((action) => {
        return scaleChangeFailed();
      })
    )
  );
}