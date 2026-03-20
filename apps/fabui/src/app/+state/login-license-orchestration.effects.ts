import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CustomerActions, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class FabuiLoginLicenseOrchestrationEffects {
  private readonly actions$ = inject(Actions);
  private readonly router = inject(Router);

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  loadLicenseForSelectedCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      map(({ customer }) =>
        LicenseActions.loadLicense({
          customerId: customer.accountId,
          licenseType: customer.licenseType ?? LicenseType.EmsNamed,
        })
      )
    )
  );

  loginLicenseFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          CustomerActions.LoadCustomersToSelectFailure,
          CustomerActions.NoCustomerAvailable,
          LicenseActions.loadLicenseFailure
        ),
        tap(() => {
          this.router.navigate(['apiError']);
        })
      ),
    { dispatch: false }
  );
}
