import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromCustomer from './customer.reducer';
import * as CustomerActions from './customer.actions';

@Injectable()
export class CustomerEffects {
  loadCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.LoadCustomer),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return CustomerActions.loadCustomerSuccess({ customer: [] });
        },

        onError: (action, error) => {
          console.error('Error', error);
          return CustomerActions.loadCustomerFailure({ error });
        },
      })
    )
  );

  constructor(private actions$: Actions) {}
}
