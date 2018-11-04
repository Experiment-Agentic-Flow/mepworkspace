import { ToastService } from '@hcworkspace/toast';
import { RestLicenseService } from './../services/rest-license.service';
import { Injectable, Pipe } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { CustomerState } from './customer.reducer';
import { map, switchMap } from 'rxjs/operators'


import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  UserCustomerCreated,
  CreateUserCustomer,
  CreateUserCustomerError,
  SaveCustomer,
  SaveCustomerError,
  CustomerSaved,
  CustomerSelected,

} from './customer.actions';


@Injectable()
export class CustomerEffects {
  // selectedCustomer$: any;
  // custid = ''; 
  @Effect()
  loadCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer, state: CustomerState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.restlicenseService.getCustomers().pipe(map(data => {
        return new CustomerLoaded(data);
      }));
    },

    onError: (action: LoadCustomer, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });


  @Effect()
  saveCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.SaveCustomer, {
    run: (action: SaveCustomer, state: CustomerState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      // devnote: https://medium.com/@amcdnl/dispatching-multiple-actions-from-ngrx-effects-c1447ceb6b22
      return this.restlicenseService.saveCustomer(action.payload).pipe(
        switchMap(res =>
          [
            new CustomerSaved(),
            new CustomerSelected(res.id)
          ]));
    },
    onError: (action: SaveCustomer, error) => {
      console.error('Error', error);
      return new SaveCustomerError(error);
    }
  });

  @Effect()
  createUserCustomer$ = this.dataPersistence.fetch(
    CustomerActionTypes.CreateUserCustomer,
    {
      run: (action: CreateUserCustomer, state: CustomerState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restlicenseService.addUser(action.payload).pipe(map(data => {

          return new UserCustomerCreated();
        }));
      },

      onError: (action: CreateUserCustomer, error) => {
        console.error('Error', error);
        return new CreateUserCustomerError(error);
      }
    }
  );

  // @Effect()
  // customerClaim$ = this.actions$
  //   .ofType(CustomerActionTypes.CustomerSelected)
  //   .pipe(map((action: CustomerSelected) => action.customerId),
  //     switchMap(customerId => this.restlicenseService.addCustomerClaim(customerId).pipe(map(data => {
  //       return new UserCustomerCreated();
  //   })))
  // );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService
  ) { }
}
