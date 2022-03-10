import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of, throwError } from 'rxjs';
import { catchError, concatMap, delay, filter, map, mergeMap, retryWhen, switchMap } from 'rxjs/operators';

import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { License, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

import { MepLicenseConfig } from '../../config/mep-license.config';
import { LicenseService } from './../../services/license.service';
import * as LicenseActions from './license.actions';

@Injectable()
export class LicenseEffects {
  maxPooledLicenseRenewalLimit = 0;

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicense),
      concatMap((action) => {
        const  licenseType = LicenseType[action.licenseType as unknown as keyof LicenseType]
        const featureData = this.config.features.find(x => x .licenseType == licenseType);
        const license: License = {
          licenseType:  licenseType,
          deviceId: '0',
          accountId: action.customerId,
          coreFeature: featureData.coreFeature
        };
        return this.licenseService.checkoutLicense(license).pipe(
          map((license) => {
            return LicenseActions.loadLicenseSuccess({ license });
          }),
          catchError((error) => {
            return of(LicenseActions.loadLicenseFailure(error));
          })
        );
      })
    )
  );

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadInitialFeatureFlags),
      concatMap(() =>
        this.featureFlagsService.requestFeatureFlags().pipe(
          map((data) => {
            const featureFlagsData: FeatureFlagsData.FeatureToggleData = FeatureFlagsData.initialFeatureData;
            data.forEach(function (item) {
              featureFlagsData[item] = true;
            });
            return LicenseActions.loadInitialFeatureFlagsSuccess({ flags: featureFlagsData });
          }),
          catchError((error) => {
            return of(LicenseActions.loadFeatureFlagsFailure(error));
          })
        )
      )
    )
  );

  loadFeatureFlagsByGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadFeatureFlagsByGroup),
      concatMap((action) =>
        this.featureFlagsService.getFeatureFlagsByGroup(action.region).pipe(
          map((data) => {
            const featureFlagsData: FeatureFlagsData.FeatureToggleData = FeatureFlagsData.initialFeatureData;
            data.forEach(function (item) {
              featureFlagsData[item] = true;
            });
            return LicenseActions.loadFeatureFlagsByGroupSuccess({ flags: featureFlagsData });
          }),
          catchError((error) => {
            return of(LicenseActions.loadFeatureFlagsFailure(error));
          })
        )
      )
    )
  );

  automaticPoolLicenseRefresh$ = createEffect(() => this.actions$.pipe(
    ofType(
      LicenseActions.loadLicenseSuccess,
      LicenseActions.renewLicenseSuccess
    ),
    map(action => action.license),
    filter(license => {
      const now = new Date();
      return license.mepLicenseExpiry && license.mepLicenseExpiry > now;
    }),
    switchMap((license) => {
      // Schedule a token refresh to occur 5 minutes before the token would expire
      // or immediately if there are fewer than 5 minutes remaining at this point
      const expiryThresholdMins = 5;
      const expiryThresholdMs = expiryThresholdMins * 60 * 1000;
      const tokenExpiryTimeMs = new Date(license.mepLicenseExpiry).getTime() - new Date().getTime();
      const refreshLicenseDelayMs = Math.max(0, tokenExpiryTimeMs - expiryThresholdMs);
      return of(license.id).pipe(delay(refreshLicenseDelayMs));
    }),
    switchMap((licenseId) => {
      if (this.maxPooledLicenseRenewalLimit > this.config.maxPooledLicenseRenewalLimit) {
        return of(LicenseActions.renewLicenseFailureCausedByInactivity());
      }

      return this.licenseService.renewLicense(licenseId).pipe(
        map((license) => {
          this.maxPooledLicenseRenewalLimit++;
          return LicenseActions.renewLicenseSuccess({ license });
        }),
        retryWhen((errors) => {
          // Retry for a maximum of 5 times with a minute delay between each attempt.
          return errors.pipe(
            mergeMap((error, index) => (index < 4 ? of(error) : throwError(error))),
            delay(60 * 1000)
          );
        }),
        catchError((error) => {
          return of(LicenseActions.renewLicenseFailure(error));
        })
      );
    })
  ));

  deleteLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.deleteLicense),
      concatMap((action) => {
        return this.licenseService.deleteLicense(action.licenseId).pipe(
          map(() => {
            return LicenseActions.deleteLicenseSuccess();
          }),
          catchError((error) => {
            return of(LicenseActions.deleteLicenseFailure(error));
          })
        );
      })
    )
  );

  constructor(
    @Inject(MepLicenseConfig) private config: MepLicenseConfig,
    private actions$: Actions,
    private licenseService: LicenseService,
    private featureFlagsService: MepFeatureService
  ) { }
}
