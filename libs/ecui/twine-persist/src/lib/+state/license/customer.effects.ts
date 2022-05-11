import { Injectable } from '@angular/core';
import { createEffect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { map } from 'rxjs/operators';
import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
} from './customer.actions';
import { LicenseService, CustomerState } from '@hcworkspace/ecui/meplicense';

@Injectable()
export class CustomerEffects {
  loadCustomer$ = createEffect(() => this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer, state: CustomerState) => {
      return this.licenseService.getCustomer().pipe(
        map(data => {
          return new CustomerLoaded(data);
        })
      );
    },

    onError: (action: LoadCustomer, error: any) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  }));

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private licenseService: LicenseService
  ) { }
}
