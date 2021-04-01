import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromDirectCosts from './direct-costs.reducer';
import * as DirectCostsActions from './direct-costs.actions';

@Injectable()
export class DirectCostsEffects {
  loadDirectCosts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DirectCostsActions.loadDirectCosts),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return DirectCostsActions.loadDirectCostsSuccess({ directCosts: [] });
        },

        onError: (action, error) => {
          console.error('Error', error);
          return DirectCostsActions.loadDirectCostsFailure({ error });
        },
      })
    )
  );

  constructor(private actions$: Actions) {}
}
