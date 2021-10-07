import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Router } from '@angular/router';
import { map, tap, withLatestFrom } from 'rxjs/operators';
import { Actions, createEffect, Effect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as LicenseActionTypes from '@hcworkspace/shared/mep-license-v3/data-access';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(private actions$: Actions, private router: Router, private customerFacade: CustomerFacade) {}

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActionTypes.SameCustomerSelection, LicenseActionTypes.CheckoutLicenseSuccess),
        tap(() => this.router.navigate(['welcome']))
      ),
    { dispatch: false }
  );

  customerSelection$ = createEffect(() =>
  this.actions$.pipe(
    ofType(LicenseActionTypes.NewCustomerSelection),
    map((action) => LicenseActionTypes.CustomerSelected({ customer: action.customer }))
  )
);

  checkoutLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => {
        return LicenseActionTypes.CheckoutLicense({ customerId: customer.id });
      })
    )
  );
}
