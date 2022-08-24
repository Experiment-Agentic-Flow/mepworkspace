import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { catchError, map, switchMap } from 'rxjs/operators';

import {
    AutoSelectCustomer, CustomerActionTypes, CustomerLoaded,
    CustomerLoadError, CustomerSelected, LoadCustomer, NoCustomerAvailable, ShowCustomerSelection
} from './customer.actions';

import { Customer } from '@hcworkspace/shared/mep-license-v3/model';
import { of } from 'rxjs';
import { RestLicenseService } from '../services/rest-license.service';
import { CustomerState } from './customer.reducer';
import { CustomerClaimAdded } from './license.actions';

@Injectable()
export class CustomerEffects {
  loadCustomer$ = createEffect(() =>
    this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
      run: (action: LoadCustomer) => {
        return this.restlicenseService.getCustomers().pipe(
          map((data) => {
            return new CustomerLoaded(data);
          })
        );
      },
      onError: (action: LoadCustomer, error) => {
        return new CustomerLoadError(error);
      },
    })
  );

  customerSelected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActionTypes.CustomerSelected),
      map((action: CustomerSelected) => action.payload),
      switchMap((payload) =>
        this.restlicenseService.addCustomerClaim(payload.accountId, payload.featureOrSku).pipe(
          map(() => {
            return new CustomerClaimAdded(payload.featureOrSku);
          }),
          catchError((error) => of(new CustomerLoadError(error)))
        )
      )
    )
  );

  selectCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActionTypes.CustomerLoaded),
      map((action: CustomerLoaded) => {
        const customerList: Customer[] = action.payload;
        if (customerList == null || customerList.length === 0) {
          return new NoCustomerAvailable();
        } else if (customerList.length === 1) {
          return new AutoSelectCustomer(customerList[0]);
        }
        return new ShowCustomerSelection();
      })
    )
  );

  autoSelectCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActionTypes.AutoSelectCustomer),
      map((action: AutoSelectCustomer) => {
        return new CustomerSelected(action.payload);
      })
    )
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService
  ) {}
}
