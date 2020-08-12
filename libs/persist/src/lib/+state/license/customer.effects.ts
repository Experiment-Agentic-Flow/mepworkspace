import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map, switchMap, catchError } from 'rxjs/operators';
import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  CustomerSelected,
  NoCustomerAvailable
} from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { CustomerClaimAdded } from './license.actions';
import { CustomerState } from '@hcworkspace/data-models/estimate-models';
import { of } from 'rxjs';

@Injectable()
export class CustomerEffects {
  @Effect()
  loadCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer) => {
      return this.restlicenseService.getCustomers().pipe(
        map(data => {
          if (data == null || data.length === 0) {
            return new NoCustomerAvailable();
          }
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
        map(() => {
          return new CustomerClaimAdded(payload.sku);
        }),
        catchError(error => of(new CustomerLoadError(error)) )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService
  ) {}
}
