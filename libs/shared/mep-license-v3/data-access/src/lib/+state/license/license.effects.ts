import { Inject, Injectable } from '@angular/core';
import { License } from '@hcworkspace/shared/mep-license-v3/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map } from 'rxjs/operators';
import { MepLicenseConfig } from '../../config/mep-license.config';
import { LicenseService } from './../../services/license.service';
import * as LicenseActions from './license.actions';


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
  ) { }
}
