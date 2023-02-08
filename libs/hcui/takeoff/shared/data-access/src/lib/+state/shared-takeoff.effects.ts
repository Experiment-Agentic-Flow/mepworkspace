import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { cancelTakeoff, takeoffPanelCancelClicked } from './shared-takeoff.actions';

@Injectable()
export class SharedTakeoffEffects {
  constructor(private actions$: Actions) {}

  cancelTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(cancelTakeoff),
      map((_) => takeoffPanelCancelClicked())
    )
  );
}
