import {
  AuthActionTypes,
  Logout,
  ClearToken,
  LogoutSuccess,
  GetSession,
  GetSessionError,
  SessionAcquired,
  AuthenticateMcaaToken,
  SaveMcaaDetails,
  FailedMcaaAuthentication,
  ExpireMcaaToken,
  SendGainsightInfo,
  LoginViaTpass,
  NavigateToCustomer,
  NavigateToEstimate,
  LoginIsValid,
  SetToken
} from '../actions/actions';
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { switchMap, mergeMap, filter, map, catchError, take, switchMapTo, tap, withLatestFrom } from 'rxjs/operators';
import { DataPersistence } from '@nrwl/angular';
import { LICENSE_FEATURE_KEY, LicenseState } from '../../license/license.reducer';
import { MepCredentialService } from '@hcworkspace/mepauthenticate';
import { of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { LicenseActionTypes } from '../../license/license.actions';
import { LicenseFacade } from '../../license/license.facade';
import { GainsightUser, GainsightAccount, AptrinsicService } from '@hcworkspace/gainsight';
import {
  CUSTOMER_FEATURE_KEY,
  AUTH_FEATURE_KEY,
  AuthState,
  McaaAuthDetails,
  CustomerState
} from '@hcworkspace/data-models/estimate-models';
import { McaaAuthService } from 'libs/authenticate/src/lib/services/mcaa-auth.service';
import { APPLICATION_SETTINGS_FEATURE_KEY, ApplicationSettingsState } from '@hcworkspace/application-settings';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { AuthFacade } from '../auth.facade';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthEffects {
  @Effect()
  authLogout$ = this.actions$.pipe(
    ofType(AuthActionTypes.LOG_OUT),
    switchMap((action: Logout) => this.credentialService.logout(action.payload)),
    filter(success => success === true),
    mergeMap(() => [new ClearToken(), new LogoutSuccess()])
  );

  @Effect()
  getSession$ = this.dataPersistence.pessimisticUpdate(AuthActionTypes.GetSession, {
    run: (action: GetSession, state: any) => {
      const authState = { ...state[AUTH_FEATURE_KEY] };
      return this.credentialService.isSessionValid().pipe(
        map(data => {
          return new SessionAcquired();
        })
      );
    },
    onError: (action: GetSession, error) => {
      console.error('Error', error);
      return new GetSessionError(error);
    }
  });

  @Effect()
  gainSight$ = this.dataPersistence.fetch(AuthActionTypes.SendGainsightInfo, {
    run: (action: SendGainsightInfo, state: any) => {
      const authState: AuthState = { ...state[AUTH_FEATURE_KEY] };
      const licenseState: LicenseState = { ...state[LICENSE_FEATURE_KEY] };
      const customerState: CustomerState = { ...state[CUSTOMER_FEATURE_KEY] };
      const applicationSettingsState: ApplicationSettingsState = { ...state[APPLICATION_SETTINGS_FEATURE_KEY] };

      const userFields = new GainsightUser();
      userFields.id = authState.token.uuid;
      userFields.email = authState.token.email;
      userFields.lastName = authState.token.name;
      // don't have sign up date
      // userFields.plan = licenseState.license.productSku;
      userFields.subscriptionId = licenseState.license.productSku;
      userFields.RegionNameCustom = applicationSettingsState.companySettings.region;
      userFields.IndustrySettingCustom = applicationSettingsState.companySettings.industry;
      userFields.BrowserLanguage = this._getBrowserCultureLang();

      const accountFields = new GainsightAccount();
      accountFields.id = customerState.customer.accountId;
      accountFields.name = customerState.customer.accountName;
      accountFields.Program = customerState.customer.sku;

      this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
    },
    onError: (action: SendGainsightInfo, error) => {
      return new GetSessionError('gainsight error');
    }
  });

  @Effect()
  featureFlagsSet$ = this.actions$.pipe(
    ofType(LicenseActionTypes.FeatureFlagSuccess),
    switchMapTo(this.licenseFacade.featureMCAALabor$),
    filter(flag => flag === true),
    take(1),
    switchMap(() => {
      const mcaaAuthDetailsAsCookieString = this.cookieService.get('MEPMcaa');

      if (mcaaAuthDetailsAsCookieString) {
        const mcaaAuthDetails = JSON.parse(mcaaAuthDetailsAsCookieString);

        if (mcaaAuthDetails && this.isCookieMcaaAuthCookie(mcaaAuthDetails)) {
          //Existing Auth details will be undefined otherwise would be passing the same value twice
          return this.isTokenValid$(mcaaAuthDetails, undefined, true);
        }
      }

      return of();
    })
  );

  @Effect()
  authenticateMcaaToken$ = this.actions$.pipe(
    ofType(AuthActionTypes.AuthenticateMcaaToken),
    switchMap((action: AuthenticateMcaaToken) => {
      return this.isTokenValid$(action.mcaaAuthDetails, action.existingMcaaAuthDetails, action.isAtLogonCheck);
    })
  );

  @Effect({ dispatch: false })
  navigateToCustomer$ = this.actions$.pipe(
    ofType(AuthActionTypes.NavigateToCustomer),
    tap(() => this.router.navigate(['customers']))
  );

  @Effect()
  loginViaTpass$ = this.actions$.pipe(
    ofType(AuthActionTypes.LoginViaTpass),
    map((action: LoginViaTpass) => [action.code, action.productId]),
    withLatestFrom(this.authFacade.validAuthentication$),
    switchMap(([[code, productId], isValid]) => {
      if (isValid) {
        return of(new LoginIsValid());
      }
      return this.credentialService.loginAuthViaTpass(code, productId).pipe(
        map(sessionToken => {
          return new SetToken(sessionToken);
        })
      );
    })
  );

  @Effect()
  setToken$ = this.actions$.pipe(
    ofType(AuthActionTypes.SetToken),
    map(() => new NavigateToCustomer())
  );

  @Effect({ dispatch: false })
  navigateToEstimate$ = this.actions$.pipe(
    ofType(AuthActionTypes.NavigateToEstimate),
    tap(() => this.router.navigate(['estimates']))
  );

  @Effect()
  loginIsValid$ = this.actions$.pipe(
    ofType(AuthActionTypes.LoginIsValid),
    map(() => new NavigateToEstimate())
  );

  isTokenValid$ = (mcaaAuthDetails, existingMcaaAuthDetails, isAtLogonCheck) => {
    return this.mcaaAuthService.isTokenValid(mcaaAuthDetails.mcaaToken).pipe(
      map(tokenValid => {
        const mcaaAuthDetailsToSave = {
          mcaaToken: mcaaAuthDetails.mcaaToken,
          mcaaLinkDate: mcaaAuthDetails.mcaaLinkDate ? mcaaAuthDetails.mcaaLinkDate : new Date(),
          mcaaTokenExpired: false
        };

        if (tokenValid === true) {
          this.setMcaaAuthCookie(mcaaAuthDetailsToSave);
          return new SaveMcaaDetails(mcaaAuthDetailsToSave);
        }

        if (isAtLogonCheck) {
          // Can assume the token has expired
          mcaaAuthDetailsToSave.mcaaTokenExpired = true;
          this.setMcaaAuthCookie(mcaaAuthDetailsToSave);
          return new ExpireMcaaToken(mcaaAuthDetailsToSave);
        }

        if (existingMcaaAuthDetails && existingMcaaAuthDetails.mcaaToken) {
          mcaaAuthDetailsToSave.mcaaTokenExpired = true;
          this.setMcaaAuthCookie(mcaaAuthDetailsToSave);
          return new ExpireMcaaToken(mcaaAuthDetailsToSave);
        }

        return new FailedMcaaAuthentication();
      }),
      catchError(_ => {
        // this.toastService.error('An error has occurred during MCAA authentication.');
        // return of(new FailedMcaaAuthentication(action.existingMcaaAuthDetails));
        // HON-2040 MW 01/10/19 : [MCAA] Backstop for WebLem service unavailability
        //                        The commented lines above can be reinstated once MCAA services are stabilised.

        const mcaaAuthDetailsToSave = {
          mcaaToken: mcaaAuthDetails.mcaaToken,
          mcaaLinkDate: mcaaAuthDetails.mcaaLinkDate ? mcaaAuthDetails.mcaaLinkDate : new Date(),
          mcaaTokenExpired: false
        };

        this.setMcaaAuthCookie(mcaaAuthDetailsToSave);
        return of(new SaveMcaaDetails(mcaaAuthDetailsToSave));
      })
    );
  };

  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test

  setMcaaAuthCookie(mcaaAuthDetailsToSave) {
    this.cookieService.set('MEPMcaa', JSON.stringify(mcaaAuthDetailsToSave), 90);
  }

  private isCookieMcaaAuthCookie(cookie): cookie is McaaAuthDetails {
    const mcaa = cookie as McaaAuthDetails;
    return mcaa.mcaaTokenExpired != null && mcaa.mcaaLinkDate != null && mcaa.mcaaToken != null;
  }

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<AuthState>,
    private credentialService: MepCredentialService,
    private mcaaAuthService: McaaAuthService,
    private cookieService: CookieService,
    private licenseFacade: LicenseFacade,
    private aptrinsicService: AptrinsicService,
    private router: Router,
    private authFacade: AuthFacade
  ) {}
}
