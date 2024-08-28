import { Injectable } from '@angular/core';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action } from '@ngrx/store/src/models';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { LicenseService } from './../../services/license.service';
import * as CustomerActions from './customer.actions';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
@Injectable()
export class CustomerEffects {
  constructor(
    private actions$: Actions, 
    private licenseService: LicenseService, 
    private featureFlagsApi: FeatureFlagsApi 
  ) {}

  loadCustomers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.LoadCustomers),
      withLatestFrom(this.featureFlagsApi.isEmsV4$),
      switchMap(([_, isEmsV4]) =>
        this.licenseService.getCustomers(isEmsV4).pipe(
          switchMap((customers) => {
            const actions: Action[] = [CustomerActions.LoadCustomersSuccess({ customers })];
            if (customers == null || customers.length === 0) {
              actions.push(CustomerActions.NoCustomerAvailable());
            }
            return actions;
          }),
          catchError((error) => {
            return of(CustomerActions.LoadCustomersFailure({ error }));
          })
        )
      )
    )
  );

  loadCustomersToSelect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.LoadCustomersToSelect),
      withLatestFrom(this.featureFlagsApi.isEmsV4$),
      switchMap(([_, isEmsV4]) =>
        this.licenseService.getCustomers(isEmsV4).pipe(
          map((customers) => {
            return CustomerActions.LoadCustomersToSelectSuccess({ customers });
          }),
          catchError((error) => {
            return of(CustomerActions.LoadCustomersToSelectFailure({ error }));
          })
        )
      )
    )
  );

  selectCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.LoadCustomersToSelectSuccess),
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
}
