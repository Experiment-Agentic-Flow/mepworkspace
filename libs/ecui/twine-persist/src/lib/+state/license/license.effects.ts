import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { LicenseState } from './license.reducer';
import { LicenseActivated } from './license.actions';
import { map, switchMap, catchError } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import { LicenseService } from '@hcworkspace/ecui/meplicense';
import { CustomerActionTypes, CustomerLoaded } from './customer.actions';

@Injectable()
export class LicenseEffects {
  activateLicense$ = createEffect(() => this.actions$.pipe(
    ofType(CustomerActionTypes.CustomerLoaded),
    map((customer: CustomerLoaded) => customer.payload[0]),
    switchMap(action => {
      return this.licenseService.activateLicense(action.id, action.licenseType).pipe(
        map(result => {
          return new LicenseActivated();
        }),
        catchError(error => this.handleError('Activate License', error))
      )
    })
  ));

  private handleError(operation, error): Observable<any> {
    return throwError(error);
  }

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>,
    private licenseService: LicenseService
  ) {}
}
