import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ErpRegistrationService } from '../../services/erp-registration.service';
import {
  ErpRegistrationActionTypes,
  LoadDistributorErpRegistration,
  LoadDistributorErpRegistrationFailure,
  LoadDistributorErpRegistrationNotFound,
  LoadDistributorErpRegistrationSuccess,
} from './erp-registration.actions';
import { catchError, map, of, switchMap } from 'rxjs';

@Injectable()
export class ErpRegistrationEffects {
  constructor(
    private actions$: Actions,
    private erpRegistrationService: ErpRegistrationService
  ) {}

  loadDistributorErpRegistration$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ErpRegistrationActionTypes.LoadDistributorErpRegistration),
      switchMap((action: LoadDistributorErpRegistration) => {
        return this.erpRegistrationService.getDistributorErpRegistration(action.distributorId).pipe(
          map((distributorErpRegistration) => {
            if (distributorErpRegistration) {
              return new LoadDistributorErpRegistrationSuccess(distributorErpRegistration);
            } else {
              return new LoadDistributorErpRegistrationFailure('No distributor ERP registration found.');
            }
          }),
          catchError((error) => {
            if (error.status === 404) {
              console.warn('Distributor ERP Registration was not found:', error);
              return of(new LoadDistributorErpRegistrationNotFound(error));
            } else {
              console.error('Load Distributor ERP Registration Error:', error);
              return of(new LoadDistributorErpRegistrationFailure(error));
            }
          })
        );
      })
    )
  );
}
