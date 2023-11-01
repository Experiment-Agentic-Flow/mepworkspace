import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { forkJoin, of, throwError } from 'rxjs';
import {
  catchError,
  concatMap,
  delay,
  filter,
  map,
  mergeMap,
  retryWhen,
  switchMap,
  withLatestFrom,
} from 'rxjs/operators';

import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import { MepLicenseConfig } from '../../config/mep-license.config';
import { CustomerFacade } from '../customer/customer.facade';
import { LicenseService } from './../../services/license.service';
import * as LicenseActions from './license.actions';
import { LicenseFacade } from './license.facade';

@Injectable()
export class LicenseEffects {
  maxPooledLicenseRenewalLimit = 0;

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicense),
      withLatestFrom(this.customerFacade.customer$, this.licenseFacade.isEmsV4$),
      concatMap(([action, customer, isEmsV4]) => {
        const selectedCustomerCoreFeature = customer.feature;
        const type = LicenseType[action.licenseType as unknown as keyof LicenseType];
        const license: any = {
          licenseType: type,
          deviceId: '0',
          accountId: action.customerId,
          coreFeature: selectedCustomerCoreFeature,
        };
        return this.licenseService.checkoutLicense(license, isEmsV4).pipe(
          map((license) => {
            return LicenseActions.loadLicenseSuccess({ license: license });
          }),
          catchError((error) => of(LicenseActions.loadLicenseFailure(error)))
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
            const featureFlags = { ...featureFlagsData };
            data.forEach((item) => {
              featureFlags[item] = true;
            });
            return LicenseActions.loadInitialFeatureFlagsSuccess({ flags: featureFlags });
          }),
          catchError((error) => of(LicenseActions.loadFeatureFlagsFailure(error)))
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
            const featureFlags = { ...featureFlagsData };
            data.forEach((item) => {
              featureFlags[item] = true;
            });
            return LicenseActions.loadFeatureFlagsByGroupSuccess({ flags: featureFlags });
          }),
          catchError((error) => of(LicenseActions.loadFeatureFlagsFailure(error)))
        )
      )
    )
  );

  loadFeatureFlagsByGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadFeatureFlagsByGroups),
      concatMap((action) => {
        const results = action.groups.map((group) => this.featureFlagsService.getFeatureFlagsByGroup(group));
        const joinedResults = forkJoin(results);
        return joinedResults.pipe(
          map((flagsArrays) => {
            const featureFlagsData: FeatureFlagsData.FeatureToggleData = FeatureFlagsData.initialFeatureData;
            const featureFlags = { ...featureFlagsData };
            flagsArrays.forEach((flags) => {
              flags.forEach((flag) => {
                featureFlags[flag] = true;
              });
            });
            return LicenseActions.loadFeatureFlagsByGroupSuccess({ flags: featureFlags });
          })
        );
      })
    )
  );

  automaticPoolLicenseRefresh$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess, LicenseActions.renewLicenseSuccess),
      map((action) => action.license),
      filter((license) => {
        const now = new Date();
        return license.expires && license.expires > now;
      }),
      switchMap((license) => {
        // Schedule a token refresh to occur 5 minutes before the token would expire
        // or immediately if there are fewer than 5 minutes remaining at this point
        const expiryThresholdMins = 5;
        const expiryThresholdMs = expiryThresholdMins * 60 * 1000;
        const tokenExpiryTimeMs = new Date(license.expires).getTime() - new Date().getTime();
        const refreshLicenseDelayMs = Math.max(0, tokenExpiryTimeMs - expiryThresholdMs);
        return of(license.id).pipe(delay(refreshLicenseDelayMs));
      }),
      withLatestFrom(this.licenseFacade.isEmsV4$),
      switchMap(([licenseId, isEmsV4]) => {
        if (this.maxPooledLicenseRenewalLimit > this.config.maxPooledLicenseRenewalLimit) {
          return of(LicenseActions.renewLicenseFailureCausedByInactivity());
        }

        return this.licenseService.renewLicense(licenseId, isEmsV4).pipe(
          map((license) => {
            this.maxPooledLicenseRenewalLimit++;
            return LicenseActions.renewLicenseSuccess({ license });
          }),
          retryWhen((errors) =>
            // Retry for a maximum of 5 times with a minute delay between each attempt.
            errors.pipe(
              mergeMap((error, index) => (index < 4 ? of(error) : throwError(error))),
              delay(60 * 1000)
            )
          ),
          catchError((error) => of(LicenseActions.renewLicenseFailure(error)))
        );
      })
    )
  );

  deleteLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.deleteLicense),
      withLatestFrom(this.licenseFacade.isEmsV4$),
      concatMap(([action, isEmsV4]) =>
        this.licenseService.deleteLicense(action.licenseId, isEmsV4).pipe(
          map(() => LicenseActions.deleteLicenseSuccess()),
          catchError((error) => of(LicenseActions.deleteLicenseFailure(error)))
        )
      )
    )
  );

  constructor(
    @Inject(MepLicenseConfig) private config: MepLicenseConfig,
    private actions$: Actions,
    private licenseService: LicenseService,
    private featureFlagsService: MepFeatureService,
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade
  ) {}
}
