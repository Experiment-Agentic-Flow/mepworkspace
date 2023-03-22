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
  addSupply$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.addSupply),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SupplyActions.addSupplySuccess({ supply: action.supply });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return SupplyActions.addSupplyFailure({ error });
        },
      })
    )
  );
  selectSupply$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SupplyActions.selectSupply),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SupplyActions.selectSupplySuccess({ supplyId: action.supplyId });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return SupplyActions.selectSupplyFailure({ error });
        },
      })
    )
  );

  constructor(private readonly actions$: Actions) {}
}
