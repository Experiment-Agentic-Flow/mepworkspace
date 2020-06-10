import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map, switchMap, catchError } from 'rxjs/operators';

import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  AddCustomerClaim
} from './customer.actions';
import { TeklaLicenseService, CustomerState } from '@hcworkspace/teklalicense';
import { CustomerClaimAdded } from './license.actions';
import { Observable, throwError } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable()
export class CustomerEffects {
  @Effect()
  loadCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer, state: CustomerState) => {
      return this.teklaLicenseService.getCustomer().pipe(
        map(data => {
          return new CustomerLoaded(data);
        })
      );
    },

    onError: (action: LoadCustomer, error: HttpErrorResponse) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  @Effect()
  addCustomerClaim$ = this.actions$.pipe(
    ofType(CustomerActionTypes.AddCustomerClaim),
    map((action: AddCustomerClaim) => action.payload),
    switchMap(payload =>
      this.teklaLicenseService.addCustomerClaim().pipe(
        map(data => {
          return new CustomerClaimAdded();
        }),
        catchError(error => this.handleError('Add Customer Claim', error))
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
    private teklaLicenseService: TeklaLicenseService,
    private logsFacade: LogsFacade
  ) { }
}
