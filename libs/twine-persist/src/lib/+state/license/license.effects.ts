// import { RestEstimateService } from './../estimates/estimatesservices/rest-estimate.service';
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { LicenseState } from './license.reducer';

import {
  LoadSingleLicense,
  LicenseLoadError,
  LicenseActionTypes,
  LicenseSingleLoaded,
  MaterialsAndItemsSeededTenant,
  CheckoutLicense,
  LicenseCheckedOut,
  ValidateLicense,
  LicenseValid,
  ValidationError,
  RequestTrial,
  TrialRequestSuccess,
  TrialRequestError
} from './license.actions';
import { map, switchMap, catchError, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { RemoveCustomerClaim } from './customer.actions';
import { TeklaLicenseService } from '@hcworkspace/teklalicense';

@Injectable()
export class LicenseEffects {
  // @Effect()
  // loadLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LoadSingleLicense, {
  //   run: (single: LoadSingleLicense, state: LicenseState) => {
  //     return this.teklalicenseService.getLicense(single.customerId, single.sku).pipe(map(data => {
  //       return new LicenseSingleLoaded(data)
  //     }));
  //   },
  //   onError: (action: LoadSingleLicense, error) => {
  //     console.error('Error', error);
  //     return new LicenseLoadError(error);
  //   }
  // });

  // @Effect()
  // loadedLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LicenseCheckedOut, {
  //   run: (action: LicenseCheckedOut, state: LicenseState) => {
  //     return this.restestimateService.saveConfigureMaterialsandItemsSeed().pipe(map(data => {
  //       return new MaterialsAndItemsSeededTenant;
  //     }));
  //   },
  //   onError: (action: LicenseCheckedOut, error) => {
  //     console.error('Error', error);
  //     return new LicenseLoadError(error);
  //   }
  // });

  // @Effect()
  // checkoutLicense$ = this.actions$.pipe(
  //   ofType(LicenseActionTypes.CheckoutLicense),
  //   map((action: CheckoutLicense) => action),
  //   switchMap((action) => this.teklalicenseService.checkoutLicense(action.payload).pipe(
  //     map(data => {
  //       return new LicenseCheckedOut(data);
  //     }
  //     ),
  //     catchError(() => of(new LicenseLoadError('')))
  //   ))
  // );

  @Effect()
  validateLicense$ = this.actions$.pipe(
    ofType(LicenseActionTypes.ValidateLicense),
    map((action: ValidateLicense) => action),
    switchMap((action) => {
      return this.teklalicenseService.validateLicense().pipe(
      map(result => {
        if (result.name === "ValidationError") {
          return new ValidationError();
        }
        else {
          return new LicenseValid();
        }
      }),
      catchError(() => {
        return of(new LicenseLoadError(''))
      })
    )
  })
  );

  // @Effect()
  // requestTrial$ = this.actions$.pipe(
  //   ofType(LicenseActionTypes.RequestTrial),
  //   map((action: RequestTrial) => action),
  //   switchMap((action) => this.teklalicenseService.requestTrial().pipe(
  //     mergeMap( _ => [
  //       new RemoveCustomerClaim(),
  //       new TrialRequestSuccess()
  //     ]),
  //     catchError((error) => of(new TrialRequestError(error)))
  //   ))
  // );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>,
    private teklalicenseService: TeklaLicenseService,
    // private restestimateService: RestEstimateService,
  ) { }
}
