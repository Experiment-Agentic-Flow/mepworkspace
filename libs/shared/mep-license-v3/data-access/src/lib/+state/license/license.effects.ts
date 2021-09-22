import { LicenseService } from './../../services/license.service';
import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as LicenseActions from './license.actions';
import { License } from './license.model';
import { catchError, concatMap, map } from 'rxjs/operators';
import { LicenseType } from './license-type.enum';
import { of } from 'rxjs';

@Injectable()
export class LicenseEffects {
  checkoutLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.CheckoutLicense),
      concatMap((action) => {
        const license: License = {
          licenseType: LicenseType.EmsNamed,
          deviceId: '0',
          accountId: action.customerId,
          coreFeature: 'FEA-MEP-CORE'
        }
        return this.licenseService.checkoutLicense(license).pipe(
          map((license) => {
            return LicenseActions.CheckoutLicenseSuccess({ license });
          }),
          catchError((error) => {
            return of(LicenseActions.CheckoutLicenseFailure(error));
          })
        )
      })
    )
  );


  constructor(private actions$: Actions, private licenseService: LicenseService) { }
}
