import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CustomerActions, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, take, tap } from 'rxjs/operators';
import { LayoutMenuFacade } from './layout-menu.facade';

@Injectable()
export class FabuiDesignLoginLicenseOrchestrationEffects {
  private readonly actions$ = inject(Actions);
  private readonly router = inject(Router);
  private readonly layoutMenuFacade = inject(LayoutMenuFacade);
  private readonly mepToastService = inject(MepToastService);

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  autoSelectCustomerRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomerActions.AutoSelectCustomer),
        switchMap(() =>
          this.actions$.pipe(
            ofType(LicenseActions.loadLicenseSuccess),
            take(1),
            tap(() => {
              this.layoutMenuFacade.setLayoutMenuVisibility(true);
            })
          )
        )
      ),
    { dispatch: false }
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
        tap((action) => {
          const msg =
            action.type === CustomerActions.NoCustomerAvailable.type
              ? 'No customer accounts available for this user.'
              : 'Failed to load customer or license information. Please try again.';
          this.mepToastService.error(msg, 'loginLicenseFailure', 10000);
          this.router.navigate(['login']);
        })
      ),
    { dispatch: false }
  );
}
