import { LicenseService } from './../../services/license.service';
import { Inject, Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as LicenseActions from './license.actions';
import { catchError, concatMap, map } from 'rxjs/operators';
import { License } from '@hcworkspace/shared/mep-license-v3/model';
import { of } from 'rxjs';
import { MepLicenseConfig } from '../../config/mep-license.config';

@Injectable()
export class LicenseEffects {
  checkoutLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.CheckoutLicense),
      concatMap((action) => {
        const license: License = {
          licenseType: this.config.licenseType,
          deviceId: '0',
          accountId: action.customerId,
          coreFeature: this.config.coreFeature,
        };
        return this.licenseService.checkoutLicense(license).pipe(
          map((license) => {
            return LicenseActions.CheckoutLicenseSuccess({ license });
          }),
          catchError((error) => {
            return of(LicenseActions.CheckoutLicenseFailure(error));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private licenseService: LicenseService,
    @Inject(MepLicenseConfig) private config: MepLicenseConfig
  ) {}
}
