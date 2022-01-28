import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map } from 'rxjs/operators';

import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { License } from '@hcworkspace/shared/mep-license-v3/model';

import { MepLicenseConfig } from '../../config/mep-license.config';
import { LicenseService } from './../../services/license.service';
import * as LicenseActions from './license.actions';

@Injectable()
export class LicenseEffects {
  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicense),
      concatMap((action) => {
        const license: License = {
          licenseType: this.config.licenseType,
          deviceId: '0',
          accountId: action.customerId,
          coreFeature: this.config.coreFeature,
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

  renewLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.renewLicense),
      concatMap((action) => {
        return this.licenseService.renewLicense(action.licenseId).pipe(
          map((license) => {
            return LicenseActions.renewLicenseSuccess({ license });
          }),
          catchError((error) => {
            return of(LicenseActions.renewLicenseFailure(error));
          })
        );
      })
    )
  );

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
  ) {}
}
