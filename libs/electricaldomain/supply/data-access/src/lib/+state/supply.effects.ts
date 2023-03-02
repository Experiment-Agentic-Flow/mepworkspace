import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as SupplyActions from './supply.actions';
import {SupplyEntity} from './supply.models';
import * as SupplyFeature from './supply.reducer';

@Injectable()
export class SupplyEffects {
  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.initSupply),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SupplyActions.loadSupplySuccess({ supply: [] });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return SupplyActions.loadSupplyFailure({ error });
        },
      })
    )
  );

  constructor(private readonly actions$: Actions) {}
}
