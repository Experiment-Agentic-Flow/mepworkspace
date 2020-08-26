import { RestEstimateService } from '@hcworkspace/hcui/estimates/data-access';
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
  InitialFeatureFlagSuccess,
  RequestInitialFeatureFlags,
  LoadFeatureFlagsByGroup,
  FeatureFlagSuccess,
  FeatureFlagError
} from './license.actions';
import { map, switchMap, catchError, tap } from 'rxjs/operators';
import { of } from 'rxjs';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/data-models/estimate-models';
import { AuthFacade } from '../authenticate/auth.facade';

@Injectable()
export class LicenseEffects {
  @Effect()
  loadLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LoadSingleLicense, {
    run: (single: LoadSingleLicense, state: LicenseState) => {
      return this.restlicenseService.getLicense(single.customerId, single.sku).pipe(
        map(data => {
          return new LicenseSingleLoaded(data);
        })
      );
    },
    onError: (action: LoadSingleLicense, error) => {
      console.error('Error', error);
      return new LicenseLoadError(error);
    }
  });

  @Effect()
  loadedLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LicenseCheckedOut, {
    run: (action: LicenseCheckedOut, state: LicenseState) => {
      return this.restestimateService.saveConfigureMaterialsandItemsSeed().pipe(
        map(data => {
          return new MaterialsAndItemsSeededTenant();
        })
      );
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
    switchMap(action =>
      this.restlicenseService.checkoutLicense(action.payload).pipe(
        map(data => {
          return new LicenseCheckedOut(data);
        }),
        catchError(error => of(new LicenseLoadError(error)))
      )
    )
  );

  @Effect()
  validateLicense$ = this.actions$.pipe(
    ofType(LicenseActionTypes.ValidateLicense),
    map((action: ValidateLicense) => action),
    switchMap(action => {
      return this.restlicenseService.validateLicense().pipe(
        map(result => {
          if (result.name === 'ValidationError') {
            return new ValidationError();
          } else {
            return new LicenseValid();
          }
        }),
        catchError(() => {
          return of(new LicenseLoadError(''));
        })
      );
    })
  );

  @Effect()
  requestTrial$ = this.actions$.pipe(
    ofType(LicenseActionTypes.RequestTrial),
    map((action: RequestTrial) => action),
    switchMap(() =>
      this.restlicenseService.requestTrial().pipe(
        map(() => new TrialRequestSuccess()),
        catchError(error => of(new TrialRequestError(error)))
      )
    )
  );

  @Effect()
  requestFlagsWithoutGroup$ = this.actions$.pipe(
    ofType(LicenseActionTypes.RequestInitialFeatureFlags),
    map((action: RequestInitialFeatureFlags) => action),
    switchMap(() =>
      this.mepFeatureService.requestFeatureFlags().pipe(
        map(data => {
          const featureData: FeatureToggleData = initialFeatureData;
          if (data != null) {
            data.forEach(function(item) {
              featureData[item] = true;
            });
          }
          return new InitialFeatureFlagSuccess(featureData);
        }),
        catchError(() => of(new FeatureFlagError()))
      )
    )
  );

  @Effect()
  loadFeatureFlagsByGroup$ = this.actions$.pipe(
    ofType(LicenseActionTypes.LoadFeatureFlagsByGroup),
    map((action: LoadFeatureFlagsByGroup) => action),
    switchMap(action =>
      this.mepFeatureService.getFeatureFlagsByGroup(action.payload).pipe(
        map(data => {
          const featureData: FeatureToggleData = initialFeatureData;
          if (data != null) {
            data.forEach(function(item) {
              featureData[item] = true;
            });
          }
          return new FeatureFlagSuccess(featureData);
        }),
        catchError(() => of(new FeatureFlagError()))
      )
    )
  );

  @Effect({ dispatch: false })
  featureFlagError$ = this.actions$.pipe(
    ofType(LicenseActionTypes.FeatureFlagError),
    tap(() => {
      this.authFacade.logout();
    })
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>,
    private restlicenseService: RestLicenseService,
    private restestimateService: RestEstimateService,
    private mepFeatureService: MepFeatureService,
    private authFacade: AuthFacade
  ) {}
}
