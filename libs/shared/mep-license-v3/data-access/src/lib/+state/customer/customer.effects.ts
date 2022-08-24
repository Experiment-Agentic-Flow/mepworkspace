import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { LicenseService } from './../../services/license.service';

import { Customer } from '@hcworkspace/shared/mep-license-v3/model';
import { of } from 'rxjs';
import * as CustomerActions from './customer.actions';

@Injectable()
export class CustomerEffects {
  constructor(private actions$: Actions, private licenseService: LicenseService) { }

  selectCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.LoadCustomerSuccess),
      map((action) => {
        const customerList: Customer[] = action.customers;
        if (customerList == null || customerList.length === 0) {
          return CustomerActions.NoCustomerAvailable();
        }
        if (customerList.length === 1) {
          return CustomerActions.AutoSelectCustomer({ customer: customerList[0] });
        }
        return CustomerActions.ShowCustomerSelection();
      })
    )
  );

  autoSelectCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.AutoSelectCustomer),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  loadCustomers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.LoadCustomer),
      switchMap(() =>
        this.licenseService.getCustomers().pipe(
          map((customers) => {
            return CustomerActions.LoadCustomerSuccess({ customers });
          }),
          catchError((error) => {
            return of(CustomerActions.LoadCustomerFailure({ error }));
          })
        )
      )
    )
  );
}
