import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { CustomerState } from './customer.reducer';
import { map, switchMap, take, catchError } from 'rxjs/operators';

import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  CustomerSelected,
  SelectCurrentCustomer,
  SaveCustomerSettings,
  LoadCustomerSettings,
  AddCustomerSettings
} from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { CustomerClaimAdded } from './license.actions';
import { CompanySettingsService } from '../../license/services/company-settings.service';
import { CompanySettings } from '../../license/models/CompanySettings';
import { of } from 'rxjs';

@Injectable()
export class CustomerEffects {
  @Effect()
  loadCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer, state: CustomerState) => {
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
        map(data => {
          return new CustomerClaimAdded();
        })
      )
    )
  );

  @Effect()
  customerClaim$ = this.actions$.pipe(
    ofType(CustomerActionTypes.SelectCurrentCustomer),
    map((action: SelectCurrentCustomer) => action.payload),
    switchMap(payload =>
      this.restlicenseService.addCustomerClaim(payload.accountId, payload.sku).pipe(
        map(data => {
          return new CustomerClaimAdded();
        })
      )
    )
  );

  @Effect()
  loadCustomerSettings$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomerSettings, {
    run: (action: LoadCustomerSettings, state: CustomerState) => {
      return this.companySettingsService.getCompanySettings(action.payload).pipe(
        map((settings: CompanySettings) => {
          return new SaveCustomerSettings(settings);
        })
      );
    },
    onError: (action: LoadCustomerSettings, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  @Effect()
  saveCustomerSettings$ = this.dataPersistence.fetch(CustomerActionTypes.AddCustomerSettings, {
    run: (action: AddCustomerSettings, state: CustomerState) => {
      return this.companySettingsService.addCompanySettings(action.payload).pipe(
        map((settings: CompanySettings) => {
          return new SaveCustomerSettings(settings);
        })
      );
    },
    onError: (action: AddCustomerSettings, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService,
    private companySettingsService: CompanySettingsService
  ) {}
}
