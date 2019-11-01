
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
  TrialRequestError,
  RequestFeatureFlags,
  FeatureFlagSuccess,
  FeatureFlagError,
} from './license.actions';
import { map, switchMap, catchError, mergeMap } from 'rxjs/operators';
import { RestLicenseService } from '../../license/services/rest-license.service';
import { RestConfigureService } from '../../config/services/rest-configure.service';
import { of } from 'rxjs';
import { RemoveCustomerClaim } from './customer.actions';
import { FeatureToggleData } from '../../license/models/featureToggle-model';

@Injectable()
export class LicenseEffects {
  @Effect()
  loadLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LoadSingleLicense, {
    run: (single: LoadSingleLicense, state: LicenseState) => {
      return this.restlicenseService.getLicense(single.customerId, single.sku).pipe(map(data => {
        return new LicenseSingleLoaded(data)
      }));
    },
    onError: (action: LoadSingleLicense, error) => {
      console.error('Error', error);
      return new LicenseLoadError(error);
    }
  });

  @Effect()
  loadedLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LicenseCheckedOut, {
    run: (action: LicenseCheckedOut, state: LicenseState) => {
      return this.restConfigureService.saveConfigureMaterialsandItemsSeed().pipe(map(data => {
        return new MaterialsAndItemsSeededTenant;
      }));
    },
    onError: (action: LicenseCheckedOut, error) => {
      console.error('Error', error);
      return new LicenseLoadError(error);
    }
  });

  @Effect()
  checkoutLicense$ = this.actions$.pipe(
    ofType(LicenseActionTypes.CheckoutLicense),
    map((action: CheckoutLicense) => action),
    switchMap((action) => this.restlicenseService.checkoutLicense(action.payload).pipe(
      map(data => {
        return new LicenseCheckedOut(data);
      }
      ),
      catchError(() => of(new LicenseLoadError('')))
    ))
  );

  @Effect()
  validateLicense$ = this.actions$.pipe(
    ofType(LicenseActionTypes.ValidateLicense),
    map((action: ValidateLicense) => action),
    switchMap((action) => this.restlicenseService.validateLicense().pipe(
      map(result => {
        if (result.name === "ValidationError") {
          return new ValidationError();

        }
        else {
          return new LicenseValid();
        }
      }
      ),
      catchError(() => of(new LicenseLoadError('')))
    ))
  );

  @Effect()
  requestTrial$ = this.actions$.pipe(
    ofType(LicenseActionTypes.RequestTrial),
    map((action: RequestTrial) => action),
    switchMap((action) => this.restlicenseService.requestTrial().pipe(
      mergeMap( _ => [
        new RemoveCustomerClaim(),
        new TrialRequestSuccess()
      ]),
      catchError((error) => of(new TrialRequestError(error)))
    ))
  );

  @Effect()
  requestFeaturFlags$ = this.actions$.pipe(
    ofType(LicenseActionTypes.RequestFeatureFlags),
    map( (action: RequestFeatureFlags) => action  ),
    switchMap( (action) => this.restlicenseService.requestFeatureFlags().pipe(
      map( data => {
        const featureData = new FeatureToggleData();
        data.forEach( function(item) {
          featureData[item] = true;
        } );
        return new FeatureFlagSuccess(featureData);
      }),
      catchError(  () => of (new FeatureFlagError()))
    ) )
  )



  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>,
    private restlicenseService: RestLicenseService,
    private restConfigureService: RestConfigureService
  ) { }
}
