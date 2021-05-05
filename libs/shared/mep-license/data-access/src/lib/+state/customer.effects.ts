import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { map, switchMap, catchError } from 'rxjs/operators';

import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  CustomerSelected,
  NoCustomerAvailable,
  AutoSelectCustomer,
  ShowCustomerSelection
} from './customer.actions';

import { CustomerClaimAdded } from './license.actions';
import { of } from 'rxjs';
import { RestLicenseService } from '../services/rest-license.service';
import { CustomerState } from './customer.reducer';
import { Customer } from '../models/customer.model';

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
        map(() => {
          return new CustomerClaimAdded(payload.sku);
        }),
        catchError(error => of(new CustomerLoadError(error)))
      )
    )
  );

  @Effect()
  selectCustomer$ = this.actions$.pipe(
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
  );

  @Effect()
  autoSelectCustomer$ = this.actions$.pipe(
    ofType(CustomerActionTypes.AutoSelectCustomer),
    map((action: AutoSelectCustomer) => {
      return new CustomerSelected(action.payload);
    })
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService
  ) {}
}
