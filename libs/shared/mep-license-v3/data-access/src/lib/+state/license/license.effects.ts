import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Inject, Injectable } from '@angular/core';
import { catchError, concatMap, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import * as LicenseActions from './license.actions';
import { License } from '@hcworkspace/shared/mep-license-v3/model';
import { LicenseService } from './../../services/license.service';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { MepLicenseConfig } from '../../config/mep-license.config';

@Injectable()
export class LicenseEffects {
  checkoutLicense$ = createEffect(() =>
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
  constructor(
    @Inject(MepLicenseConfig) private config: MepLicenseConfig,
    private actions$: Actions,
    private licenseService: LicenseService,
    private featureFlagsService: MepFeatureService
  ) {}
}
