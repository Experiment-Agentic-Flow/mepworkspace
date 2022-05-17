import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Logout, LogoutStart, LogoutSuccess, MepAuthenticateActionTypes, MepAuthenticateFacade, MepCredentialService } from '@hcworkspace/shared/mep-authenticate/data-access';
import * as LicenseActionTypes from '@hcworkspace/shared/mep-license-v3/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { filter, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class LogoutEffects {

  //   loadLicense$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
  //     withLatestFrom(this.customerFacade.customer$),
  //     map(([_, customer]) =>
  //       LicenseActionTypes.loadLicense({ customerId: customer.id, licenseType: customer.licenseType });
  //     )
  //   )
  // );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        LicenseActionTypes.renewLicenseFailureCausedByInactivity,
        LicenseActionTypes.renewLicenseFailure
      ),
      switchMap(() => of(new LogoutStart())))
  );

  navigateToLogout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.LogoutStart),
      tap(() => {
        this.router.navigate(['logout']);
      }),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      mergeMap(([_, sessionToken]) => of(new Logout(sessionToken.uuid)))
    ));

  loggedOut$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
        withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
        filter(([_, authenticated]) => !authenticated),
        tap(([action, _]) => {
          this.router.navigate([
            'externalRedirect',
            {
              externalUrl:
                this.mepCredentialService.logoutUrl +
                '?id_token_hint=' +
                (action as LogoutSuccess).payload.idToken +
                '&post_logout_redirect_uri=' +
                this.mepCredentialService.redirectUrl,
            },
          ]);
        })
      ),
    { dispatch: false }
  );

  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepCredentialService: MepCredentialService) {
  }
}
