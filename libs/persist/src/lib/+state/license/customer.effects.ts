import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { CustomerState } from './customer.reducer';
import { map, switchMap, mapTo } from 'rxjs/operators'


import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  SaveCustomer,
  SaveCustomerError,
  CustomerSaved,
  CustomerSelected,
  CustomerSelectedError,
  SelectCurrentCustomer,
  RemoveCustomerClaim,

} from './customer.actions';
import { RestLicenseService } from '../../license/services/rest-license.service';
import { SetToken, AuthActionTypes } from '../authenticate/actions/actions';
import { CustomerClaimAdded } from './license.actions';


@Injectable()
export class CustomerEffects {
  @Effect()
  loadCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer, state: CustomerState) => {
      return this.restlicenseService.getCustomers().pipe(map(data => {
        //empty is an error
        if (!data) {
          return new CustomerLoadError('no customers for user');
        }
        if (data.length === 0) {
          return new CustomerLoadError('no customers for user');
        }
        return new CustomerLoaded(data);
      }));
    },

    onError: (action: LoadCustomer, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  @Effect()
  customerSelected$ = this.actions$
    .pipe ( ofType(CustomerActionTypes.CustomerSelected), map((action: CustomerSelected) => action.payload),
      switchMap(payload => this.restlicenseService.addCustomerClaim(payload.accountId, payload.sku).pipe(map(data => {
        return new CustomerClaimAdded();
    })))
  );

  @Effect()
  customerClaim$ = this.actions$.pipe( 
    ofType(CustomerActionTypes.SelectCurrentCustomer), 
    map((action: SelectCurrentCustomer) => action.payload),
    switchMap(payload => this.restlicenseService.addCustomerClaim(payload.accountId, payload.sku).pipe(
      map(data => {
        return new CustomerClaimAdded();
      })
    ))
  );



  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService
  ) { }
}
