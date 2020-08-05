import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map, switchMap } from 'rxjs/operators';
import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  CustomerSelected
} from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { CustomerClaimAdded } from './license.actions';
import { CustomerState } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class CustomerEffects {
  @Effect()
  loadCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer) => {
      return this.restlicenseService.getCustomers().pipe(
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
  customerSelected$ = this.actions$.pipe(
    ofType(CustomerActionTypes.CustomerSelected),
    map((action: CustomerSelected) => action.payload),
    switchMap(payload =>
      this.restlicenseService.addCustomerClaim(payload.accountId, payload.sku).pipe(
        map(_ => {
          return new CustomerClaimAdded(payload.sku);
        })
      )
    )
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService
  ) {}
}
