import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map, switchMap, mergeMap } from 'rxjs/operators';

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
import { LogsFacade } from '@hcworkspace/logger';
import { throwError, Observable } from 'rxjs';
import { CustomerState} from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/application-settings';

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
        mergeMap((data) => [
          new CustomerClaimAdded(),
          this.appsettingsStateService.clearCompanySettings(payload.accountId)
        ])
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

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService,
    private appsettingsStateService: StateService,
    private logsFacade: LogsFacade
  ) {}
}
