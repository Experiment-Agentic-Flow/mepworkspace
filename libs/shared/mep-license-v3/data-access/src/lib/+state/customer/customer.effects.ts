import { catchError, concatMap, map } from 'rxjs/operators';
import { LicenseService } from './../../services/license.service';
import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as CustomerActions from './customer.actions';
import { of } from 'rxjs';

@Injectable()
export class CustomerEffects {
  constructor(
    private actions$: Actions,
    private licenseService: LicenseService
  ) { }

  loadCustomers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.LoadCustomer),
      concatMap((action) =>
        this.licenseService.getCustomers(action.coreFeature, action.licenseType).pipe(
          map((customers) => {
            return CustomerActions.LoadCustomerSuccess({ customers });
          }),
          catchError(error => {
            return of(CustomerActions.LoadCustomerFailure({ error }));
          })
        )
      )
    )
  );
}
