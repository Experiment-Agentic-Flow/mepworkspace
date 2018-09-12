import { RestLicenseService } from './../services/rest-license.service';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { CustomerState } from './customer.reducer';
import { HttpClient } from '@angular/common/http';
import { map, switchMap } from 'rxjs/operators'
import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes
} from './customer.actions';


@Injectable()
export class CustomerEffects {
  @Effect()
  loadCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer, state: CustomerState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.restlicenseService.getCustomers().pipe(map (data => {
        return new CustomerLoaded(data);
      }));
    },

    onError: (action: LoadCustomer, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private http: HttpClient,
    private restlicenseService: RestLicenseService
  ) {}
}
