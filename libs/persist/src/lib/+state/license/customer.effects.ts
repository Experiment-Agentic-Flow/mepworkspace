import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { map, switchMap, tap } from 'rxjs/operators';

import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  CustomerSelected,
  SelectCurrentCustomer
} from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { CustomerClaimAdded } from './license.actions';
import { CustomerState } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsStateService } from '@hcworkspace/application-settings';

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
    tap(payload => {
      //clear settings when customer is changed
      this.appSettingsStateService.clearCompanySettings(payload.accountId);
      return payload;
    }),
    switchMap(payload =>
      this.restlicenseService.addCustomerClaim(payload.accountId, payload.sku).pipe(
        map(_ => {
          return new CustomerClaimAdded();
        })
      )
    )
  );

  @Effect()
  customerClaim$ = this.actions$.pipe(
    ofType(CustomerActionTypes.SelectCurrentCustomer),
    map((action: SelectCurrentCustomer) => action.payload),
    tap(payload => {
      //clear settings when customer is changed
      this.appSettingsStateService.clearCompanySettings(payload.accountId);
      return payload;
    }),
    switchMap(payload =>
      this.restlicenseService.addCustomerClaim(payload.accountId, payload.sku).pipe(
        map(_ => {
          return new CustomerClaimAdded();
        })
      )
    )
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService,
    private appSettingsStateService: AppSettingsStateService
  ) {}
}
