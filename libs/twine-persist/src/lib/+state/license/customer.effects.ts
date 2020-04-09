import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map, switchMap } from 'rxjs/operators';

import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  AddCustomerClaim
} from './customer.actions';
import { TeklaLicenseService, CustomerState } from '@hcworkspace/teklalicense';
import { CustomerClaimAdded } from './license.actions';

@Injectable()
export class CustomerEffects {
  @Effect()
  loadCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer, state: CustomerState) => {
      return this.teklaLicenseService.getCustomers().pipe(
        map(data => {
          return new CustomerLoaded(data);
        })
      );
    },

    onError: (action: LoadCustomer, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  @Effect()
  addCustomerClaim$ = this.actions$.pipe(
    ofType(CustomerActionTypes.AddCustomerClaim),
    map((action: AddCustomerClaim) => action.payload),
    switchMap(payload =>
      this.teklaLicenseService.addCustomerClaim().pipe(
        map(data => {
          return new CustomerClaimAdded();
        })
      )
    )
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private teklaLicenseService: TeklaLicenseService
  ) { }
}
