import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromDistributorManagement from './distributor-management.reducer';
import * as DistributorManagementActions from './distributor-management.actions';

@Injectable()
export class DistributorManagementEffects {
  loadDistributorManagement$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorManagementActions.loadDistributorManagement),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return DistributorManagementActions.loadDistributorManagementSuccess({ distributorManagement: [] });
        },

        onError: (action, error) => {
          console.error('Error', error);
          return DistributorManagementActions.loadDistributorManagementFailure({ error });
        },
      })
    )
  );

  constructor(private actions$: Actions) {}
}
