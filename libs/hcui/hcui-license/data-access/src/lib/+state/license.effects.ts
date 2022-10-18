import { EstimateService } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { LicenseState } from './license.reducer';

import {
  LicenseLoadError,
  LicenseActionTypes,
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
  FeatureFlagsByGroupSuccess,
  FeatureFlagError,
} from './license.actions';
import { map, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/shared/feature-flags/model';
import { RestLicenseService } from '../services/rest-license.service';

@Injectable()
export class LicenseEffects {
  loadedLicense$ = createEffect(() =>
    this.dataPersistence.fetch(LicenseActionTypes.LicenseCheckedOut, {
      run: (action: LicenseCheckedOut, state: LicenseState) => {
        return this.estimateService.saveConfigureMaterialsandItemsSeed().pipe(
          map((data) => {
            return new MaterialsAndItemsSeededTenant();
          })
        );
      },
      onError: (action: LicenseCheckedOut, error) => {
        console.error('Error', error);
        return new LicenseLoadError(error);
      },
    })
  );

  checkoutLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.CheckoutLicense),
      map((action: CheckoutLicense) => action),
      switchMap((action) =>
        this.restLicenseService.checkoutLicense(action.payload).pipe(
          map((data) => {
            return new LicenseCheckedOut(data);
          }),
          catchError((error) => of(new LicenseLoadError(error)))
        )
      )
    )
  );

  validateLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.ValidateLicense),
      map((action: ValidateLicense) => action),
      switchMap((action) => {
        return this.restLicenseService.validateLicense().pipe(
          map((result) => {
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
    )
  );

  requestTrial$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.RequestTrial),
      map((action: RequestTrial) => action),
      switchMap(() =>
        this.restLicenseService.requestTrial().pipe(
          map(() => new TrialRequestSuccess()),
          catchError((error) => of(new TrialRequestError(error)))
        )
      )
    )
  );

  requestFlagsWithoutGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.RequestInitialFeatureFlags),
      map((action: RequestInitialFeatureFlags) => action),
      switchMap(() =>
        this.mepFeatureService.requestFeatureFlags().pipe(
          map((data) => {
            const featureData: FeatureToggleData = initialFeatureData;
            data.forEach(function (item) {
              featureData[item] = true;
            });
            return new InitialFeatureFlagSuccess(featureData);
          }),
          catchError(() => of(new FeatureFlagError()))
        )
      )
    )
  );

  loadFeatureFlagsByGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.LoadFeatureFlagsByGroup),
      map((action: LoadFeatureFlagsByGroup) => action),
      switchMap((action) =>
        this.mepFeatureService.getFeatureFlagsByGroup(action.payload).pipe(
          map((data) => {
            const featureData: FeatureToggleData = initialFeatureData;
            data.forEach(function (item) {
              featureData[item] = true;
            });
            return new FeatureFlagsByGroupSuccess(featureData);
          }),
          catchError(() => of(new FeatureFlagError()))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>,
    private restLicenseService: RestLicenseService,
    private estimateService: EstimateService,
    private mepFeatureService: MepFeatureService
  ) {}
}
