import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromSymbolPoints from './symbol-points.reducer';
import * as SymbolPointsActions from './symbol-points.actions';

@Injectable()
export class SymbolPointsEffects {
  loadSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadSymbolPoints),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SymbolPointsActions.loadSymbolPointsSuccess({ symbolPoints: [] });
        },

        onError: (action, error) => {
          console.error('Error', error);
          return SymbolPointsActions.loadSymbolPointsFailure({ error });
        },
      })
    )
  );

  constructor(private actions$: Actions) {}
}
