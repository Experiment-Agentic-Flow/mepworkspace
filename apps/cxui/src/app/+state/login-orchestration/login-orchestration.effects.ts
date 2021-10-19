import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Router } from '@angular/router';
import { map, tap, withLatestFrom } from 'rxjs/operators';
import { Actions, createEffect, Effect, ofType } from '@ngrx/effects';
import { Injectable, Type } from '@angular/core';
import * as LicenseActionTypes from '@hcworkspace/shared/mep-license-v3/data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { MepAuthenticateActionTypes, GetSession } from '@hcworkspace/shared/mep-authenticate/data-access';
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

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.CheckoutLicenseSuccess),
      map(() => ApplicationSettingsActionTypes.clearApplicationSettings())
    )
  );

  checkSessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActionTypes.clearApplicationSettings),
      map(() => new GetSession())
    )
  );

  // fetchFlags$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(MepAuthenticateActionTypes.SessionAcquired),
  //     map(() => LicenseActionTypes.RequestInitialFeatureFlags())
  //   )
  // );

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SessionAcquired),
      map(() => ApplicationSettingsActionTypes.loadApplicationSettings())
    )
  );

  selectRegion$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ApplicationSettingsActionTypes.selectRegionForApplicationSettings),
        tap(() => this.router.navigate(['region']))
      ),
    { dispatch: false }
  );

  fetchFlagsByRegion$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
          ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
        ),
        map(() => ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ payload: true }))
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
