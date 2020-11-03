import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromHangers from './hangers.reducer';
import * as HangersActions from './hangers.actions';

@Injectable()
export class HangersEffects {
  loadHangers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HangersActions.loadHangers),
      fetch({
        run: action => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return HangersActions.loadHangersSuccess({ hangers: [] });
        },

        onError: (action, error) => {
          console.error('Error', error);
          return HangersActions.loadHangersFailure({ error });
        }
      })
    )
  );

  constructor(private actions$: Actions) {}
}
