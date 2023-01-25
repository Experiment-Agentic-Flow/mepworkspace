import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as ManageContractorsActions from './manage-contractors.actions';
import * as ManageContractorsFeature from './manage-contractors.reducer';

@Injectable()
export class ManageContractorsEffects {
  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManageContractorsActions.initManageContractors),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return ManageContractorsActions.loadManageContractorsSuccess({ manageContractors: [] });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return ManageContractorsActions.loadManageContractorsFailure({ error });
        },
      })
    )
  );

  constructor(private readonly actions$: Actions) {}
}
